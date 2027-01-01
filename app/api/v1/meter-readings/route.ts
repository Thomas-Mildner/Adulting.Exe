import { NextResponse } from "next/server"

import { importMeterReadings } from "@/lib/actions"
import { apiError, meterReadingInputSchema, requireApiToken } from "@/lib/external-api"
import { isoMonthToLabel } from "@/lib/months"

export async function POST(request: Request) {
  try {
    const denied = await requireApiToken(request)
    if (denied) return denied

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiError(400, "Request body is not valid JSON")
    }

    const parsed = meterReadingInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiError(400, "Invalid meter reading", {
        details: parsed.error.issues.map(({ path, message }) => ({ path: path.join("."), message })),
      })
    }

    const { month, ...values } = parsed.data
    const { readings } = await importMeterReadings([{ ...values, month: isoMonthToLabel(month) }])
    return NextResponse.json({ ...readings[0], month })
  } catch (error) {
    console.error("External API meter reading error:", error)
    return apiError(500, "Meter reading could not be stored")
  }
}
