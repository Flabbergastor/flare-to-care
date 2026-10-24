/**
 * Flare to Care - Local On-Device Blood Work Biomarker Parser
 * 
 * Extracts inflammatory markers and hematology values from OCR text.
 * Runs 100% locally on-device via WebAssembly for strict HIPAA/privacy compliance.
 */

export interface BiomarkerDefinition {
  key: "crp_level" | "fecal_calprotectin" | "hemoglobin" | "esr" | "albumin" | "white_blood_cell_count"
  name: string
  standardUnit: string
  normalRange: string
  normalMin?: number
  normalMax?: number
  higherIsBad: boolean
}

export const BIOMARKER_DEFINITIONS: Record<string, BiomarkerDefinition> = {
  crp_level: {
    key: "crp_level",
    name: "CRP Level",
    standardUnit: "mg/L",
    normalRange: "< 3.0 mg/L",
    normalMax: 3.0,
    higherIsBad: true,
  },
  fecal_calprotectin: {
    key: "fecal_calprotectin",
    name: "Fecal Calprotectin",
    standardUnit: "µg/g",
    normalRange: "< 50 µg/g",
    normalMax: 50,
    higherIsBad: true,
  },
  hemoglobin: {
    key: "hemoglobin",
    name: "Hemoglobin",
    standardUnit: "g/dL",
    normalRange: "12.0 - 17.0 g/dL",
    normalMin: 12.0,
    normalMax: 17.0,
    higherIsBad: false,
  },
  esr: {
    key: "esr",
    name: "ESR (Sed Rate)",
    standardUnit: "mm/hr",
    normalRange: "0 - 20 mm/hr",
    normalMax: 20,
    higherIsBad: true,
  },
  albumin: {
    key: "albumin",
    name: "Albumin",
    standardUnit: "g/dL",
    normalRange: "3.5 - 5.5 g/dL",
    normalMin: 3.5,
    normalMax: 5.5,
    higherIsBad: false,
  },
  white_blood_cell_count: {
    key: "white_blood_cell_count",
    name: "WBC Count",
    standardUnit: "×10³/µL",
    normalRange: "4.0 - 11.0 ×10³/µL",
    normalMin: 4.0,
    normalMax: 11.0,
    higherIsBad: true,
  },
}

export interface ExtractedBiomarker {
  key: BiomarkerDefinition["key"]
  name: string
  value: number
  unit: string
  rawMatch: string
  confidence: "high" | "medium" | "low"
  status: "normal" | "elevated" | "low"
  referenceRange: string
}

export interface ParsedBloodWorkResult {
  testDate: string
  biomarkers: Record<string, ExtractedBiomarker>
  labProvider?: string
  rawText: string
  detectedCount: number
}

// Clean OCR number string (handle commas, common OCR typo l/I -> 1, O -> 0)
function cleanOCRNumber(str: string): number | null {
  if (!str) return null
  const cleaned = str
    .replace(/[oO]/g, "0")
    .replace(/[lI|]/g, "1")
    .replace(/,/g, ".")
    .replace(/[^0-9.]/g, "")
  const val = parseFloat(cleaned)
  return isNaN(val) ? null : val
}

// Extract a collection date from OCR text
export function extractTestDate(text: string): string {
  const today = new Date().toISOString().split("T")[0]
  if (!text) return today

  // Pattern 1: YYYY-MM-DD
  const isoMatch = text.match(/\b(202[0-9])[-/](0[1-9]|1[0-2])[-/](0[1-9]|[12][0-9]|3[01])\b/)
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`
  }

  // Pattern 2: MM/DD/YYYY or M/D/YYYY
  const usMatch = text.match(/\b(0?[1-9]|1[0-2])\/(0?[1-9]|[12][0-9]|3[01])\/(202[0-9])\b/)
  if (usMatch) {
    const month = usMatch[1].padStart(2, "0")
    const day = usMatch[2].padStart(2, "0")
    const year = usMatch[3]
    return `${year}-${month}-${day}`
  }

  // Pattern 3: Month Name DD, YYYY (e.g., Oct 14, 2026 or October 14, 2026)
  const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
  const textDateMatch = text.match(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+([0-3]?[0-9]),?\s+(202[0-9])\b/i
  )
  if (textDateMatch) {
    const monthIndex = monthNames.findIndex((m) => textDateMatch[1].toLowerCase().startsWith(m)) + 1
    if (monthIndex > 0) {
      const monthStr = monthIndex.toString().padStart(2, "0")
      const dayStr = textDateMatch[2].padStart(2, "0")
      const yearStr = textDateMatch[3]
      return `${yearStr}-${monthStr}-${dayStr}`
    }
  }

  return today
}

/**
 * Parses full OCR text from a lab document and extracts blood work biomarkers.
 */
export function parseBloodWorkFromOCR(ocrText: string): ParsedBloodWorkResult {
  const result: ParsedBloodWorkResult = {
    testDate: extractTestDate(ocrText),
    biomarkers: {},
    rawText: ocrText,
    detectedCount: 0,
  }

  // Detect Lab Provider
  if (/quest\s+diagnostics/i.test(ocrText)) {
    result.labProvider = "Quest Diagnostics"
  } else if (/labcorp/i.test(ocrText)) {
    result.labProvider = "LabCorp"
  } else if (/mayo\s+clinic/i.test(ocrText)) {
    result.labProvider = "Mayo Clinic Laboratories"
  }

  const lines = ocrText.split(/\r?\n/)

  // 1. CRP (C-Reactive Protein)
  // Common terms: "C-Reactive Protein", "C - Reactive Protein", "hs-CRP", "CRP"
  for (const line of lines) {
    if (/(?:c[- ]?reactive\s+protein|hs[- ]?crp|\bcrp\b)/i.test(line)) {
      // Find numbers in line
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 0 && val < 500) {
          const status = val > 3.0 ? "elevated" : "normal"
          result.biomarkers.crp_level = {
            key: "crp_level",
            name: "CRP Level",
            value: val,
            unit: /mg\/dl/i.test(line) ? "mg/dL" : "mg/L",
            rawMatch: line.trim(),
            confidence: /(?:c[- ]?reactive|hs[- ]?crp)/i.test(line) ? "high" : "medium",
            status,
            referenceRange: "< 3.0 mg/L",
          }
          break
        }
      }
    }
  }

  // 2. Fecal Calprotectin
  for (const line of lines) {
    if (/(?:calprotectin|fecal\s+calprotectin|stool\s+calprotectin)/i.test(line)) {
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 0 && val < 5000) {
          const status = val > 50 ? "elevated" : "normal"
          result.biomarkers.fecal_calprotectin = {
            key: "fecal_calprotectin",
            name: "Fecal Calprotectin",
            value: val,
            unit: "µg/g",
            rawMatch: line.trim(),
            confidence: "high",
            status,
            referenceRange: "< 50 µg/g",
          }
          break
        }
      }
    }
  }

  // 3. Hemoglobin (Avoid HbA1c / Glycated)
  for (const line of lines) {
    if (/(?:hemoglobin|\bhgb\b|\bhb\b)/i.test(line) && !/(?:a1c|glycated|glycosylated)/i.test(line)) {
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 4 && val <= 25) {
          let status: "normal" | "elevated" | "low" = "normal"
          if (val < 12.0) status = "low"
          else if (val > 17.5) status = "elevated"

          result.biomarkers.hemoglobin = {
            key: "hemoglobin",
            name: "Hemoglobin",
            value: val,
            unit: "g/dL",
            rawMatch: line.trim(),
            confidence: /hemoglobin/i.test(line) ? "high" : "medium",
            status,
            referenceRange: "12.0 - 17.0 g/dL",
          }
          break
        }
      }
    }
  }

  // 4. ESR (Erythrocyte Sedimentation Rate / Sed Rate)
  for (const line of lines) {
    if (/(?:erythrocyte\s+sedimentation|sed(?:imentation)?\s+rate|\besr\b|westergren)/i.test(line)) {
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 0 && val <= 150) {
          const status = val > 20 ? "elevated" : "normal"
          result.biomarkers.esr = {
            key: "esr",
            name: "ESR (Sed Rate)",
            value: val,
            unit: "mm/hr",
            rawMatch: line.trim(),
            confidence: /sedimentation/i.test(line) ? "high" : "medium",
            status,
            referenceRange: "0 - 20 mm/hr",
          }
          break
        }
      }
    }
  }

  // 5. Albumin
  for (const line of lines) {
    if (/(?:albumin|\bserum\s+albumin\b)/i.test(line) && !/microalbumin|globulin|ratio/i.test(line)) {
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 1 && val <= 8) {
          let status: "normal" | "elevated" | "low" = "normal"
          if (val < 3.5) status = "low"
          else if (val > 5.5) status = "elevated"

          result.biomarkers.albumin = {
            key: "albumin",
            name: "Albumin",
            value: val,
            unit: "g/dL",
            rawMatch: line.trim(),
            confidence: "high",
            status,
            referenceRange: "3.5 - 5.5 g/dL",
          }
          break
        }
      }
    }
  }

  // 6. White Blood Cell Count (WBC)
  for (const line of lines) {
    if (/(?:white\s+blood\s+cell|\bwbc\b|leukocyte)/i.test(line) && !/differential|neutrophil/i.test(line)) {
      const match = line.match(/(?:(?:<|>|<=|>=)\s*)?([0-9]+[.,]?[0-9]*)/)
      if (match) {
        const val = cleanOCRNumber(match[1])
        if (val !== null && val >= 0.5 && val <= 50) {
          let status: "normal" | "elevated" | "low" = "normal"
          if (val < 4.0) status = "low"
          else if (val > 11.0) status = "elevated"

          result.biomarkers.white_blood_cell_count = {
            key: "white_blood_cell_count",
            name: "WBC Count",
            value: val,
            unit: "×10³/µL",
            rawMatch: line.trim(),
            confidence: /white\s+blood/i.test(line) ? "high" : "medium",
            status,
            referenceRange: "4.0 - 11.0 ×10³/µL",
          }
          break
        }
      }
    }
  }

  result.detectedCount = Object.keys(result.biomarkers).length
  return result
}
