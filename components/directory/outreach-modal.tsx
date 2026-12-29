"use client"

import { useState, useEffect } from "react"
import { Mail, Copy, Check, Phone, Send } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import type { ProviderWithDistance } from "@/types/directory"

interface OutreachModalProps {
  provider: ProviderWithDistance | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function buildDefaultMessage(
  provider: ProviderWithDistance,
  patientName: string,
  insurancePlan: string
): string {
  const greetingName = provider.name
  const senderLine = patientName.trim() ? patientName.trim() : "[Your Name]"
  const insuranceLine = insurancePlan.trim()
    ? insurancePlan.trim()
    : "[Your Insurance / Self-Pay]"

  const modalityNote =
    provider.modalities && provider.modalities.length > 0
      ? ` (${provider.modalities.slice(0, 2).join(", ")})`
      : ""

  return `Hello ${greetingName} & ${provider.clinicName} team,

I found your practice via Flare to Care and am reaching out to inquire about becoming a new patient for ${provider.specialty}${modalityNote}.

Could you please share:
1. Your earliest consultation availability (${provider.careFormats.includes("telehealth") ? "in-person or telehealth" : "in-person"})
2. Your approach to working alongside chronic digestive / autoimmune care plans
3. Accepted insurance (${insuranceLine}) or self-pay / sliding-scale pricing

Thank you,
${senderLine}`
}

export function OutreachModal({
  provider,
  open,
  onOpenChange,
}: OutreachModalProps) {
  const [patientName, setPatientName] = useState("")
  const [insurancePlan, setInsurancePlan] = useState("")
  const [message, setMessage] = useState("")
  const [copiedState, setCopiedState] = useState<"message" | "contact" | null>(null)

  useEffect(() => {
    if (provider) {
      setMessage(buildDefaultMessage(provider, patientName, insurancePlan))
      setCopiedState(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, open])

  const handlePersonalizeChange = (nextName: string, nextInsurance: string) => {
    setPatientName(nextName)
    setInsurancePlan(nextInsurance)
    if (provider) {
      setMessage(buildDefaultMessage(provider, nextName, nextInsurance))
    }
  }

  if (!provider) return null

  const subject = `New Patient Inquiry: ${provider.specialty} (${provider.name})`
  const mailtoHref = provider.email
    ? `mailto:${encodeURIComponent(provider.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
    : null

  const handleCopyMessage = async () => {
    await navigator.clipboard.writeText(message)
    setCopiedState("message")
    setTimeout(() => setCopiedState(null), 2000)
  }

  const handleCopyContact = async () => {
    const lines = [
      `${provider.name}${provider.credentials ? `, ${provider.credentials}` : ""} (${provider.clinicName})`,
      ...(provider.phone?.trim() ? [`Phone: ${provider.phone}`] : []),
      ...(provider.fax ? [`Fax: ${provider.fax}`] : []),
      ...(provider.email ? [`Email: ${provider.email}`] : []),
      ...(provider.npi ? [`NPI: ${provider.npi}`] : []),
      `Address: ${provider.address}, ${provider.city}, ${provider.state} ${provider.zip}`,
    ]
    await navigator.clipboard.writeText(lines.join("\n"))
    setCopiedState("contact")
    setTimeout(() => setCopiedState(null), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl">
            Reach Out to {provider.name}
          </DialogTitle>
          <DialogDescription>
            Send a pre-filled new-patient &amp; insurance inquiry directly to {provider.clinicName}. Nothing is stored on external servers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="outreach-name" className="text-xs font-bold">
                Your Name (optional)
              </Label>
              <Input
                id="outreach-name"
                value={patientName}
                onChange={(e) => handlePersonalizeChange(e.target.value, insurancePlan)}
                placeholder="Your name"
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="outreach-insurance" className="text-xs font-bold">
                Insurance Plan (optional)
              </Label>
              <Input
                id="outreach-insurance"
                value={insurancePlan}
                onChange={(e) => handlePersonalizeChange(patientName, e.target.value)}
                placeholder="e.g., BlueCross PPO"
                className="h-9 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="outreach-message" className="text-xs font-bold">
              Message Preview (editable)
            </Label>
            <Textarea
              id="outreach-message"
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="text-xs sm:text-sm leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyContact}
                className="rounded-xl text-xs font-bold"
              >
                {copiedState === "contact" ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5 text-[#15803d]" />
                    Contact Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Copy Contact Info
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyMessage}
                className="rounded-xl text-xs font-bold"
              >
                {copiedState === "message" ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5 text-[#15803d]" />
                    Message Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Copy Message
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {provider.phone?.trim() && (
                <Button asChild variant={mailtoHref ? "outline" : "default"} size="sm" className="rounded-xl font-extrabold">
                  <a href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}>
                    <Phone className="h-3.5 w-3.5 mr-1.5" />
                    Call Office
                  </a>
                </Button>
              )}
              {mailtoHref && (
                <Button asChild size="sm" className="rounded-xl font-extrabold">
                  <a href={mailtoHref}>
                    <Send className="h-3.5 w-3.5 mr-1.5" />
                    Open Email App
                  </a>
                </Button>
              )}
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Mail className="h-3 w-3 shrink-0" />
            {provider.email ? (
              <>
                Direct email: <strong className="text-foreground">{provider.email}</strong>
              </>
            ) : (
              <span>
                No public email listed in the CMS NPI Registry. Call the office directly or copy this pre-written inquiry for their patient portal.
              </span>
            )}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
