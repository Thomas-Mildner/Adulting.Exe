import { NextResponse } from "next/server"

import { buildOpenApiDocument, requireApiEnabled } from "@/lib/external-api"

export const dynamic = "force-dynamic"

// Readable without a token so Swagger tools can import it; it contains no household data.
export async function GET() {
  return (await requireApiEnabled()) ?? NextResponse.json(buildOpenApiDocument())
}
