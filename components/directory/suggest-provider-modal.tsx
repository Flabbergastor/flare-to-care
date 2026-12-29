"use client"

import { useState } from "react"
import { CheckCircle2, PlusCircle } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { submitCommunityProvider } from "@/lib/directory-storage"
import {
  CARE_APPROACH_META,
  CATEGORY_META,
  type CareApproach,
  type CareFormat,
  type Provider,
  type ProviderCategory,
} from "@/types/directory"

interface SuggestProviderModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onProviderAdded: (provider: Provider) => void
}

export function SuggestProviderModal({
  open,
  onOpenChange,
  onProviderAdded,
}: SuggestProviderModalProps) {
  const [name, setName] = useState("")
  const [credentials, setCredentials] = useState("")
  const [category, setCategory] = useState<ProviderCategory>("ayurveda")
  const [careApproach, setCareApproach] = useState<CareApproach>("ayurvedic-traditional")
  const [modalitiesRaw, setModalitiesRaw] = useState("")
  const [specialty, setSpecialty] = useState("")
  const [clinicName, setClinicName] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [stateCode, setStateCode] = useState("GA")
  const [zip, setZip] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [website, setWebsite] = useState("")
  const [inPerson, setInPerson] = useState(true)
  const [telehealth, setTelehealth] = useState(false)
  const [acceptingNewPatients, setAcceptingNewPatients] = useState(true)
  const [slidingScale, setSlidingScale] = useState(false)
  const [insuranceRaw, setInsuranceRaw] = useState("")
  const [bio, setBio] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedName, setSubmittedName] = useState<string | null>(null)

  const resetForm = () => {
    setName("")
    setCredentials("")
    setCategory("ayurveda")
    setCareApproach("ayurvedic-traditional")
    setModalitiesRaw("")
    setSpecialty("")
    setClinicName("")
    setAddress("")
    setCity("")
    setStateCode("GA")
    setZip("")
    setPhone("")
    setEmail("")
    setWebsite("")
    setInPerson(true)
    setTelehealth(false)
    setAcceptingNewPatients(true)
    setSlidingScale(false)
    setInsuranceRaw("")
    setBio("")
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim() || !specialty.trim() || !clinicName.trim() || !city.trim() || !zip.trim()) {
      setError("Please fill in Provider Name, Specialty, Clinic Name, City, and ZIP Code.")
      return
    }

    const careFormats: CareFormat[] = []
    if (inPerson) careFormats.push("in-person")
    if (telehealth) careFormats.push("telehealth")
    if (careFormats.length === 0) careFormats.push("in-person")

    setSubmitting(true)
    try {
      const created = await submitCommunityProvider({
        name,
        credentials,
        category,
        careApproach,
        modalities: modalitiesRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        specialty,
        clinicName,
        address: address || `${city}, ${stateCode}`,
        city,
        state: stateCode || "GA",
        zip,
        phone: phone.trim(),
        email: email.trim(),
        website,
        careFormats,
        acceptingNewPatients,
        slidingScale,
        insuranceAccepted: insuranceRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        bio,
      })

      setSubmittedName(created.name)
      onProviderAdded(created)
      resetForm()
    } catch {
      setError("Unable to save provider right now. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setSubmittedName(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl">
            Add / Suggest a Care Practitioner
          </DialogTitle>
          <DialogDescription>
            Help grow the directory, especially for Ayurvedic practitioners (BAMS, AHC, AD), herbalists, TCM clinicians, health coaches, and local holistic clinics not listed in federal NPI records.
          </DialogDescription>
        </DialogHeader>

        {submittedName ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#15803d] dark:text-emerald-300 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-foreground">
                {submittedName} Added to Directory
              </h3>
              <p className="text-xs text-muted-foreground">
                They are now ranked by distance alongside all local care providers.
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubmittedName(null)}
                className="rounded-xl font-bold text-xs"
              >
                Add Another
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setSubmittedName(null)
                  onOpenChange(false)
                }}
                className="rounded-xl font-bold text-xs"
              >
                Back to Directory
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="sp-name" className="text-xs font-bold">
                  Provider Name *
                </Label>
                <Input
                  id="sp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-creds" className="text-xs font-bold">
                  Credentials
                </Label>
                <Input
                  id="sp-creds"
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                  placeholder="MD, BAMS, AHC, RDN, LAc"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sp-category" className="text-xs font-bold">Care Category *</Label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as ProviderCategory)}
                >
                  <SelectTrigger id="sp-category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CATEGORY_META) as ProviderCategory[]).map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {CATEGORY_META[cat].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-approach" className="text-xs font-bold">Care Approach</Label>
                <Select
                  value={careApproach}
                  onValueChange={(v) => setCareApproach(v as CareApproach)}
                >
                  <SelectTrigger id="sp-approach" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CARE_APPROACH_META) as CareApproach[]).map((app) => (
                      <SelectItem key={app} value={app}>
                        {CARE_APPROACH_META[app].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sp-specialty" className="text-xs font-bold">
                  Specialty *
                </Label>
                <Input
                  id="sp-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="e.g., Ayurvedic Practitioner, Acupuncturist"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-modalities" className="text-xs font-bold">
                  Modalities (comma-separated)
                </Label>
                <Input
                  id="sp-modalities"
                  value={modalitiesRaw}
                  onChange={(e) => setModalitiesRaw(e.target.value)}
                  placeholder="Ayurveda, Herbalism, Panchakarma"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sp-clinic" className="text-xs font-bold">
                  Clinic / Practice Name *
                </Label>
                <Input
                  id="sp-clinic"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="Clinic or practice name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-address" className="text-xs font-bold">
                  Street Address
                </Label>
                <Input
                  id="sp-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="sp-city" className="text-xs font-bold">
                  City *
                </Label>
                <Input
                  id="sp-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Cumming"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-state" className="text-xs font-bold">
                  State *
                </Label>
                <Input
                  id="sp-state"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  placeholder="GA"
                  maxLength={2}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-zip" className="text-xs font-bold">
                  ZIP *
                </Label>
                <Input
                  id="sp-zip"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="30040"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sp-phone" className="text-xs font-bold">
                  Phone
                </Label>
                <Input
                  id="sp-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-email" className="text-xs font-bold">
                  Email
                </Label>
                <Input
                  id="sp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sp-website" className="text-xs font-bold">
                  Website
                </Label>
                <Input
                  id="sp-website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-insurance" className="text-xs font-bold">
                Accepted Insurance (comma-separated)
              </Label>
              <Input
                id="sp-insurance"
                value={insuranceRaw}
                onChange={(e) => setInsuranceRaw(e.target.value)}
                placeholder="Aetna, BlueCross BlueShield, Cigna"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inPerson}
                  onChange={(e) => setInPerson(e.target.checked)}
                  className="rounded border-border"
                />
                In-Person Visits
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={telehealth}
                  onChange={(e) => setTelehealth(e.target.checked)}
                  className="rounded border-border"
                />
                Telehealth Available
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptingNewPatients}
                  onChange={(e) => setAcceptingNewPatients(e.target.checked)}
                  className="rounded border-border"
                />
                Accepting New Patients
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={slidingScale}
                  onChange={(e) => setSlidingScale(e.target.checked)}
                  className="rounded border-border"
                />
                Sliding Scale
              </label>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-bio" className="text-xs font-bold">
                Notes / Why You Recommend Them
              </Label>
              <Textarea
                id="sp-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Great listener, familiar with Crohn's and low-FODMAP transitions..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl font-bold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl font-extrabold"
              >
                <PlusCircle className="h-4 w-4 mr-1.5" />
                {submitting ? "Adding..." : "Add to Directory"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
