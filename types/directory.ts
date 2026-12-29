export type ProviderCategory =
  | "physicians"
  | "ayurveda"
  | "integrative"
  | "nutrition"
  | "mental-health"
  | "rehab"

export type CareApproach =
  | "conventional"
  | "integrative-functional"
  | "ayurvedic-traditional"
  | "allied-health"

export type CareFormat = "in-person" | "telehealth"

export type RadiusFilter = 5 | 10 | 25 | 50 | "telehealth"

export type SortOption = "distance" | "availability" | "specialty"

export type LocationStatus = "prompt" | "detecting" | "granted" | "manual" | "denied" | "fallback"

export interface UserLocation {
  lat: number
  lng: number
  label: string
  city: string
  state: string
  zip?: string
  source: "gps" | "manual" | "default"
}

export interface Provider {
  id: string
  name: string
  credentials: string
  category: ProviderCategory
  careApproach?: CareApproach
  modalities?: string[]
  specialty: string
  clinicName: string
  neighborhood: string
  address: string
  city: string
  state: string
  zip: string
  latitude: number
  longitude: number
  phone: string
  email?: string
  fax?: string
  npi?: string
  taxonomyCode?: string
  licenseState?: string
  source?: "nppes" | "supabase" | "seed" | "community"
  website?: string
  bookingUrl?: string
  careFormats: CareFormat[]
  telehealthStates: string[]
  acceptingNewPatients: boolean
  nextAvailableDays: number
  nextAvailableLabel: string
  insuranceAccepted: string[]
  slidingScale: boolean
  conditionsTreated: string[]
  bio: string
  languages: string[]
  verified?: boolean
  isCommunitySubmitted?: boolean
  createdAt?: string
}

export interface ProviderWithDistance extends Provider {
  distanceMiles: number
}

export interface ProviderSubmissionInput {
  name: string
  credentials: string
  category: ProviderCategory
  careApproach?: CareApproach
  modalities?: string[]
  specialty: string
  clinicName: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
  email?: string
  website?: string
  careFormats: CareFormat[]
  acceptingNewPatients: boolean
  slidingScale: boolean
  insuranceAccepted: string[]
  bio: string
}

export type OutdatedReportReason =
  | "wrong-phone"
  | "wrong-address"
  | "closed"
  | "wrong-specialty"
  | "other"

export interface ProviderOutdatedReport {
  id: string
  providerId: string
  providerName: string
  npi?: string
  reason: OutdatedReportReason
  correctedInfo?: string
  notes?: string
  createdAt: string
}

export const CARE_APPROACH_META: Record<
  CareApproach,
  { label: string; shortLabel: string; description: string }
> = {
  conventional: {
    label: "Conventional",
    shortLabel: "Conventional",
    description: "Board-certified MDs/DOs and medical specialists",
  },
  "integrative-functional": {
    label: "Integrative / Functional",
    shortLabel: "Integrative / Functional",
    description: "Functional MDs, Naturopaths, Acupuncturists, Somatic & Mind-Body care",
  },
  "ayurvedic-traditional": {
    label: "Ayurvedic & Traditional",
    shortLabel: "Ayurvedic & Traditional",
    description: "Ayurvedic practitioners (BAMS, AHC, AD), TCM clinicians & herbalists",
  },
  "allied-health": {
    label: "Allied Health",
    shortLabel: "Allied Health",
    description: "Registered Dietitians, Therapists, Physical & Occupational Therapists",
  },
}

export const CATEGORY_META: Record<
  ProviderCategory,
  {
    label: string
    shortLabel: string
    description: string
    examples: string
  }
> = {
  physicians: {
    label: "Physicians & Specialists",
    shortLabel: "Doctors",
    description:
      "Primary Care (MD/DO), Gastroenterologists, Rheumatologists, Dermatologists, Endocrinologists, Neurologists, Osteopathic Manipulative Medicine (OMM)",
    examples: "PCP, GI, Rheumatology, Dermatology, Endocrinology, Neurology, OMM",
  },
  ayurveda: {
    label: "Ayurveda & Traditional Medicine",
    shortLabel: "Ayurveda & Traditional",
    description:
      "Ayurvedic Practitioners (BAMS, AHC, AD), Traditional Chinese Medicine (TCM), Herbalists, Functional & Integrative Medicine Physicians",
    examples: "BAMS, AHC, AD, TCM, Herbalists, Functional & Integrative MDs",
  },
  integrative: {
    label: "Naturopathic & Complementary Care",
    shortLabel: "Naturopathic & Complementary",
    description:
      "Naturopathic Doctors, Acupuncturists, Chiropractors, Massage Therapists, Craniosacral & Somatic Therapists",
    examples: "ND, Acupuncturist, Chiropractor, Massage, Craniosacral & Somatic",
  },
  nutrition: {
    label: "Nutrition & Gut Health",
    shortLabel: "Dietitians",
    description:
      "Registered Dietitians (RD/RDN), Clinical Nutritionists, Ayurvedic Nutrition Specialists, Gut-Health Coaches",
    examples: "RD / RDN, Clinical Nutrition, Ayurvedic Nutrition, Gut-Health Coaches",
  },
  "mental-health": {
    label: "Mental, Mind-Body & Behavioral Health",
    shortLabel: "Mind-Body & Therapy",
    description:
      "Therapists (LCSW, LMFT, LPC), Psychologists, Pain Psychologists, Yoga & Breathwork Therapists, Mindfulness Coaches",
    examples: "LCSW, LMFT, LPC, Pain Psychologists, Yoga & Breathwork, Mindfulness",
  },
  rehab: {
    label: "Physical & Rehabilitative Care",
    shortLabel: "Physical Therapy",
    description:
      "Physical Therapists (PT), Occupational Therapists (OT), Pelvic Floor Specialists",
    examples: "Physical Therapy (PT), Occupational Therapy (OT), Pelvic Floor",
  },
}
