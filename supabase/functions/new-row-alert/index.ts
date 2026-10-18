// supabase/functions/new-row-alert/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE" | "SELECT"
  table: string
  schema: string
  record: Record<string, any> | null
  old_record: Record<string, any> | null
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    })
  }

  try {
    if (!RESEND_API_KEY) {
      throw new Error("Missing RESEND_API_KEY environment variable")
    }

    const payload: WebhookPayload = await req.json()
    console.log(`Received webhook payload for table: ${payload.table}, event type: ${payload.type}`)

    // 1. Validate payload type
    if (payload.type !== "INSERT") {
      return new Response(JSON.stringify({ message: "Skipped: Not an INSERT event" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }

    const newRecord = payload.record
    if (!newRecord) {
      throw new Error("No record data found in webhook payload")
    }

    // 2. Format database row records into a clean HTML email body
    const formattedData = Object.entries(newRecord)
      .map(([key, value]) => `• <strong>${key}</strong>: ${JSON.stringify(value)}`)
      .join("<br/>")

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #6b21a8; margin-top: 0;">New Row Inserted!</h2>
        <p style="color: #4a5568; font-size: 14px;">A new row has been added to the table <strong>${payload.table}</strong> (schema: <em>${payload.schema}</em>).</p>
        <div style="background-color: #f7fafc; padding: 15px; border-radius: 6px; border-left: 4px solid #6b21a8; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 14px; color: #4a5568;">Inserted Row Details:</h3>
          <p style="font-size: 13px; line-height: 1.6; color: #2d3748; margin-bottom: 0;">
            ${formattedData}
          </p>
        </div>
        <p style="font-size: 11px; color: #a0aec0; margin-top: 20px; border-top: 1px solid #edf2f7; padding-top: 10px;">
          This is an automated alert sent from your Supabase Project Database Webhook.
        </p>
      </div>
    `

    // 3. Send email via Resend API
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Supabase Alerts <onboarding@resend.dev>", // Note: onboarding@resend.dev only sends to verified account owner email addresses (perfect for hitanmaykirani@gmail.com)
        to: ["hitanmaykirani@gmail.com"],
        subject: `🔔 [Supabase Alert] New Row in ${payload.table}`,
        html: emailHtml,
      }),
    })

    if (!res.ok) {
      const errorText = await res.text()
      throw new Error(`Resend API error: ${res.status} - ${errorText}`)
    }

    const data = await res.json()
    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error: any) {
    console.error("Webhook processing error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }
})
