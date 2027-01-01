import { createHash, randomBytes } from "crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { prisma } from "@/lib/prisma"
import pkg from "@/package.json"

const TOKEN_PREFIX = "adx_"

// ─── Tokens ─────────────────────────────────────────────────────────────

// Tokens carry 256 bits of randomness, so a plain SHA-256 is sufficient here
// (no slow password hash needed) and allows an indexed lookup.
export function hashApiToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function generateApiToken() {
  const token = TOKEN_PREFIX + randomBytes(32).toString("base64url")
  return { token, tokenHash: hashApiToken(token), prefix: token.slice(0, 10) }
}

// ─── Request guards ─────────────────────────────────────────────────────

export function apiError(status: number, error: string, extra?: { details?: unknown; headers?: HeadersInit }) {
  return NextResponse.json(
    { error, ...(extra?.details !== undefined && { details: extra.details }) },
    { status, headers: extra?.headers },
  )
}

/** Returns an error response while the external API is switched off, otherwise null. */
export async function requireApiEnabled() {
  const config = await prisma.appConfig.findUnique({
    where: { id: "default" },
    select: { externalApiEnabled: true },
  })
  return config?.externalApiEnabled ? null : apiError(403, "External API is disabled")
}

/** Returns an error response unless the API is on and a valid bearer token was sent. */
export async function requireApiToken(request: Request) {
  const disabled = await requireApiEnabled()
  if (disabled) return disabled

  const token = request.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1]
  if (token) {
    const { count } = await prisma.apiToken.updateMany({
      where: { tokenHash: hashApiToken(token) },
      data: { lastUsedAt: new Date() },
    })
    if (count > 0) return null
  }
  return apiError(401, "Missing or invalid API token", { headers: { "WWW-Authenticate": "Bearer" } })
}

// ─── Schemas ────────────────────────────────────────────────────────────

const month = z
  .string()
  .regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, "Expected format YYYY-MM")
  .describe("Month the values belong to, format YYYY-MM")
const amount = z.number().min(0)

const meterReadingFields = {
  power: amount.describe("Electricity used in this month in kWh"),
  water: amount.describe("Water used in this month in m³"),
  heating: amount.describe("Heating energy used in this month, in the unit of the heating type configured in the settings (Gas m³, oil litres, pellets kg, otherwise kWh)"),
  powerCost: amount.describe("Electricity cost of this month in EUR"),
  waterCost: amount.describe("Water cost of this month in EUR"),
  heatingCost: amount.describe("Heating cost of this month in EUR"),
}

const meterReadingSchema = z.object({ month, ...meterReadingFields })

export const meterReadingInputSchema = z
  .strictObject({ month, ...z.object(meterReadingFields).partial().shape })
  .refine((reading) => Object.keys(reading).some((key) => key !== "month"), {
    message: "At least one value besides month is required",
  })

// ─── OpenAPI document ───────────────────────────────────────────────────

export function buildOpenApiDocument() {
  const toSchema = (schema: z.ZodType) => z.toJSONSchema(schema, { target: "openapi-3.0" })
  const errorResponse = (description: string) => ({
    description,
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  })

  return {
    openapi: "3.0.3",
    info: {
      title: "Adulting.exe External API",
      description: "Submit household data from external systems such as smart meters or Home Assistant.",
      version: pkg.version,
    },
    servers: [{ url: "/api/v1" }],
    security: [{ bearerAuth: [] }],
    paths: {
      "/meter-readings": {
        post: {
          operationId: "submitMeterReading",
          summary: "Create or update the meter values of a month",
          description:
            "Values are the consumption of the given month, not the absolute meter counter. " +
            "Sending the same month again overwrites the submitted fields; omitted fields keep their value (0 for a new month).",
          tags: ["Meter readings"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/MeterReadingInput" },
                example: { month: "2026-01", power: 245.5, water: 9.8, heating: 180 },
              },
            },
          },
          responses: {
            "200": {
              description: "The stored values of the month",
              content: { "application/json": { schema: { $ref: "#/components/schemas/MeterReading" } } },
            },
            "400": errorResponse("Invalid JSON or invalid values"),
            "401": errorResponse("Missing or invalid API token"),
            "403": errorResponse("The external API is disabled"),
            "500": errorResponse("Values could not be stored"),
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", description: "Token generated in Settings → System" },
      },
      schemas: {
        MeterReadingInput: { ...toSchema(meterReadingInputSchema), minProperties: 2 },
        MeterReading: toSchema(meterReadingSchema),
        Error: {
          type: "object",
          properties: {
            error: { type: "string" },
            details: {
              type: "array",
              items: {
                type: "object",
                properties: { path: { type: "string" }, message: { type: "string" } },
                required: ["path", "message"],
              },
            },
          },
          required: ["error"],
        },
      },
    },
  }
}
