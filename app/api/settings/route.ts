import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  const supabase = await createServerClient()
  const { data, error } = await supabase.from("settings").select("*")
  if (error) {
    // console.log("[v0] settings GET missing table or error:", error.message)
    return NextResponse.json({
      event_title: "Codeathon 2.0",
      event_description: "",
      event_video_url: "",
      payment_qr_url: "",
      payable_per_member: 60,
    })
  }
  const settings = (data || []).reduce((acc: any, row: any) => ({ ...acc, [row.key]: row.value }), {})
  return NextResponse.json({
    event_title: settings.event_title || "Codeathon 2.0",
    event_description: settings.event_description || "",
    event_video_url: settings.event_video_url || "",
    payment_qr_url: settings.payment_qr_url || "",
    payable_per_member: Number(settings.payable_per_member ?? 60),
  })
}

export async function PATCH(req: NextRequest) {
  const c = await cookies()
  if (c.get("admin_session")?.value !== "ok") return new NextResponse("Unauthorized", { status: 401 })
  const body = await req.json().catch(() => null)
  if (!body) return new NextResponse("Invalid JSON", { status: 400 })

  const supabase = createAdminClient()
  for (const [key, value] of Object.entries(body)) {
    await supabase.from("settings").upsert({ key, value }, { onConflict: "key" })
  }
  return NextResponse.json({ ok: true })
}
