import type { CareApproach, ProviderCategory } from "@/types/directory"

/**
 * NUCC Healthcare Provider Taxonomy Codes used when querying or classifying CMS NPPES records.
 */
export const NUCC_TAXONOMY_CODES = {
  GASTROENTEROLOGY: "207RG0100X",
  FAMILY_MEDICINE: "207Q00000X",
  INTERNAL_MEDICINE: "207R00000X",
  RHEUMATOLOGY: "207RR0500X",
  DERMATOLOGY: "207N00000X",
  ENDOCRINOLOGY: "207RE0101X",
  NEUROLOGY: "2084N0400X",
  OMM: "204D00000X",
  INTEGRATIVE_MEDICINE: "202D00000X",
  NATUROPATH: "175F00000X",
  ACUPUNCTURIST: "171100000X",
  CHIROPRACTOR: "111N00000X",
  MASSAGE_THERAPIST: "225700000X",
  DIETITIAN: "133V00000X",
  COUNSELOR: "101YM0800X",
  SOCIAL_WORKER: "1041C0700X",
  PSYCHOLOGIST: "103TC0700X",
  PHYSICAL_THERAPIST: "225100000X",
  OCCUPATIONAL_THERAPIST: "225X00000X",
} as const

export const CATEGORY_TAXONOMIES: Record<ProviderCategory, string[]> = {
  physicians: [
    "Gastroenterology",
    "Family Medicine",
    "Rheumatology",
    "Dermatology",
    "Endocrinology",
    "Neurology",
    "Neuromusculoskeletal",
  ],
  ayurveda: ["Integrative"],
  integrative: ["Naturopath", "Acupuncturist", "Chiropractor", "Massage Therapist"],
  nutrition: ["Dietitian", "Nutritionist"],
  "mental-health": ["Social Worker", "Counselor", "Psychologist"],
  rehab: ["Physical Therapist", "Occupational Therapist"],
}

export const ALL_CATEGORY_QUERIES: { taxonomy: string; category: ProviderCategory }[] = [
  { taxonomy: "Gastroenterology", category: "physicians" },
  { taxonomy: "Family Medicine", category: "physicians" },
  { taxonomy: "Rheumatology", category: "physicians" },
  { taxonomy: "Dermatology", category: "physicians" },
  { taxonomy: "Endocrinology", category: "physicians" },
  { taxonomy: "Neuromusculoskeletal", category: "physicians" },
  { taxonomy: "Integrative", category: "ayurveda" },
  { taxonomy: "Naturopath", category: "integrative" },
  { taxonomy: "Acupuncturist", category: "integrative" },
  { taxonomy: "Chiropractor", category: "integrative" },
  { taxonomy: "Massage Therapist", category: "integrative" },
  { taxonomy: "Dietitian", category: "nutrition" },
  { taxonomy: "Nutritionist", category: "nutrition" },
  { taxonomy: "Social Worker", category: "mental-health" },
  { taxonomy: "Counselor", category: "mental-health" },
  { taxonomy: "Psychologist", category: "mental-health" },
  { taxonomy: "Physical Therapist", category: "rehab" },
  { taxonomy: "Occupational Therapist", category: "rehab" },
]

export function classifyTaxonomyToCategory(
  code: string | undefined,
  desc: string,
  fallbackCategory: ProviderCategory
): ProviderCategory {
  const upperCode = (code ?? "").trim().toUpperCase()
  const lower = desc.toLowerCase()

  if (upperCode === NUCC_TAXONOMY_CODES.INTEGRATIVE_MEDICINE || lower.includes("integrative medicine")) {
    return "ayurveda"
  }
  if (lower.includes("ayurved") || lower.includes("herbal") || lower.includes("traditional chinese")) {
    return "ayurveda"
  }
  if (lower.includes("dietitian") || lower.includes("nutrition")) {
    return "nutrition"
  }
  if (
    lower.includes("social worker") ||
    lower.includes("counselor") ||
    lower.includes("psychologist") ||
    lower.includes("marriage") ||
    lower.includes("behavioral") ||
    lower.includes("yoga") ||
    lower.includes("mindfulness")
  ) {
    return "mental-health"
  }
  if (
    lower.includes("naturopath") ||
    lower.includes("acupunctur") ||
    lower.includes("chiropract") ||
    lower.includes("massage") ||
    lower.includes("craniosacral") ||
    lower.includes("somatic")
  ) {
    return "integrative"
  }
  if (lower.includes("physical therapist") || lower.includes("occupational therapist")) {
    return "rehab"
  }
  if (
    upperCode === NUCC_TAXONOMY_CODES.OMM ||
    lower.includes("gastroenterology") ||
    lower.includes("family") ||
    lower.includes("internal medicine") ||
    lower.includes("rheumatology") ||
    lower.includes("dermatology") ||
    lower.includes("endocrinology") ||
    lower.includes("neurology") ||
    lower.includes("neuromusculoskeletal")
  ) {
    return "physicians"
  }
  return fallbackCategory
}

export function inferCareApproach(
  category: ProviderCategory,
  specialty: string
): CareApproach {
  const lower = specialty.toLowerCase()
  if (
    lower.includes("ayurved") ||
    lower.includes("traditional chinese") ||
    lower.includes("herbal")
  ) {
    return "ayurvedic-traditional"
  }
  if (
    category === "ayurveda" ||
    category === "integrative" ||
    lower.includes("integrative") ||
    lower.includes("functional") ||
    lower.includes("naturopath") ||
    lower.includes("acupunctur") ||
    lower.includes("somatic") ||
    lower.includes("craniosacral") ||
    lower.includes("yoga") ||
    lower.includes("mindfulness") ||
    lower.includes("omm") ||
    lower.includes("neuromusculoskeletal")
  ) {
    return "integrative-functional"
  }
  if (category === "physicians") {
    return "conventional"
  }
  return "allied-health"
}

export function inferModalityTags(
  category: ProviderCategory,
  specialty: string
): string[] {
  const lower = specialty.toLowerCase()
  const tags: string[] = []

  if (lower.includes("gastroenterology")) tags.push("GI Care")
  if (lower.includes("family") || lower.includes("internal medicine")) tags.push("Primary Care")
  if (lower.includes("neuromusculoskeletal") || lower.includes("omm")) tags.push("OMM")
  if (lower.includes("integrative")) tags.push("Integrative Medicine", "Functional Care")
  if (lower.includes("ayurved")) tags.push("Ayurveda")
  if (lower.includes("naturopath")) tags.push("Naturopathic Medicine")
  if (lower.includes("acupunctur")) tags.push("Acupuncture")
  if (lower.includes("chiropract")) tags.push("Chiropractic")
  if (lower.includes("massage")) tags.push("Therapeutic Massage")
  if (lower.includes("dietitian") || lower.includes("nutrition")) tags.push("Medical Nutrition")
  if (lower.includes("psychologist") || lower.includes("counselor") || lower.includes("social worker")) {
    tags.push("Behavioral Health")
  }
  if (lower.includes("physical therapist")) tags.push("Physical Therapy")
  if (lower.includes("occupational therapist")) tags.push("Occupational Therapy")

  if (tags.length === 0) {
    tags.push(
      category === "physicians"
        ? "Medical Specialty"
        : category === "ayurveda"
          ? "Traditional & Functional"
          : category === "integrative"
            ? "Complementary Care"
            : category === "nutrition"
              ? "Gut Nutrition"
              : category === "mental-health"
                ? "Mind-Body Care"
                : "Rehabilitation"
    )
  }

  return tags
}
