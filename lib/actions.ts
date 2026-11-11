import { createClient } from "@/lib/supabase/client"
import { z } from "zod"

// ============================================================
// Zod Validation Schemas
// ============================================================

const symptomLogSchema = z.object({
  pain_level: z.number().int().min(0, "Pain level must be between 0 and 10").max(10, "Pain level must be between 0 and 10"),
  fatigue_level: z.number().int().min(0, "Fatigue level must be between 0 and 10").max(10, "Fatigue level must be between 0 and 10"),
  bowel_movements: z.number().int().min(0, "Bowel movements must be 0 or greater").max(100, "Bowel movements must be 100 or less"),
  blood_present: z.boolean(),
  notes: z
    .string()
    .max(2000, "Notes must be 2000 characters or less")
    .nullable()
    .transform((v) => (v === "" ? null : v)),
})

const dietLogSchema = z.object({
  meal_type: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  food_items: z.string().min(1, "Food items are required").max(2000),
  diet_color: z.enum(["green", "yellow", "white"]),
  reaction: z
    .string()
    .max(1000)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  notes: z
    .string()
    .max(2000)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
})

const medicationSchema = z.object({
  medication_name: z.string().min(1, "Medication name is required").max(200),
  dosage: z
    .string()
    .max(200)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  frequency: z
    .string()
    .max(200)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  infusion_schedule_days: z.number().int().min(1, "Infusion schedule must be between 1 and 365 days").max(365, "Infusion schedule must be between 1 and 365 days").nullable(),
  last_infusion_date: z
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  notes: z
    .string()
    .max(2000)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
})

const labResultSchema = z.object({
  test_date: z.string().min(1, "Test date is required"),
  crp_level: z.number().min(0, "CRP Level must be 0 or greater").max(100000, "CRP Level must be 100000 or less").nullable(),
  fecal_calprotectin: z.number().min(0, "Fecal Calprotectin must be 0 or greater").max(100000, "Fecal Calprotectin must be 100000 or less").nullable(),
  hemoglobin: z.number().min(0, "Hemoglobin must be 0 or greater").max(30, "Hemoglobin must be 30 or less").nullable(),
  esr: z.number().min(0, "ESR must be 0 or greater").max(200, "ESR must be 200 or less").nullable(),
  albumin: z.number().min(0, "Albumin must be 0 or greater").max(100, "Albumin must be 100 or less").nullable(),
  white_blood_cell_count: z.number().min(0, "WBC Count must be 0 or greater").max(1000, "WBC Count must be 1000 or less").nullable(),
  notes: z
    .string()
    .max(2000, "Notes must be 2000 characters or less")
    .nullable()
    .transform((v) => (v === "" ? null : v)),
})

const foodToleranceSchema = z.object({
  food_name: z.string().min(1, "Food name is required").max(200),
  tolerance_level: z.enum(["safe", "caution", "avoid"]),
  notes: z
    .string()
    .max(2000)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
})

const deleteRecordSchema = z.object({
  id: z.string().min(1, "Record ID is required"),
})

// ============================================================
// Helper: get authenticated user or throw
// ============================================================

async function getAuthenticatedUser() {
  const supabase = createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error("You must be logged in to perform this action.")
  }

  return { supabase, user }
}

// ============================================================
// Symptom Logs
// ============================================================

export async function createSymptomLog(rawData: {
  pain_level: number
  fatigue_level: number
  bowel_movements: number
  blood_present: boolean
  notes: string | null
}) {
  const parsed = symptomLogSchema.safeParse(rawData)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { supabase, user } = await getAuthenticatedUser()

  const { error } = await supabase.from("symptom_logs").insert({
    user_id: user.id,
    pain_level: parsed.data.pain_level,
    fatigue_level: parsed.data.fatigue_level,
    bowel_movements: parsed.data.bowel_movements,
    blood_present: parsed.data.blood_present,
    notes: parsed.data.notes,
    log_date: new Date().toISOString(),
  })

  if (error) return { error: (error as any).message }

  return { success: true }
}

export async function fetchSymptomLogs() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from("symptom_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("log_date", { ascending: false })
    .limit(30)

  if (error) return { error: (error as any).message, data: [] }
  return { data: data || [] }
}

export async function deleteSymptomLog(rawData: { id: string }) {
  const parsed = deleteRecordSchema.safeParse(rawData)
  if (!parsed.success) return { error: "Invalid record ID" }

  const { supabase } = await getAuthenticatedUser()

  const { error } = await supabase.from("symptom_logs").delete().eq("id", parsed.data.id)

  if (error) return { error: (error as any).message }

  return { success: true }
}

// ============================================================
// Diet Logs
// ============================================================

export async function createDietLog(rawData: {
  meal_type: string
  food_items: string
  diet_color: string
  reaction: string | null
  notes: string | null
}) {
  const parsed = dietLogSchema.safeParse(rawData)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { supabase, user } = await getAuthenticatedUser()

  const { error } = await supabase.from("diet_logs").insert({
    user_id: user.id,
    meal_type: parsed.data.meal_type,
    food_items: parsed.data.food_items,
    diet_color: parsed.data.diet_color,
    reaction: parsed.data.reaction,
    notes: parsed.data.notes,
    log_date: new Date().toISOString(),
  })

  if (error) return { error: (error as any).message }

  return { success: true }
}

export async function fetchDietLogs() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from("diet_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("log_date", { ascending: false })
    .limit(30)

  if (error) return { error: (error as any).message, data: [] }
  return { data: data || [] }
}

export async function deleteDietLog(rawData: { id: string }) {
  const parsed = deleteRecordSchema.safeParse(rawData)
  if (!parsed.success) return { error: "Invalid record ID" }

  const { supabase } = await getAuthenticatedUser()

  const { error } = await supabase.from("diet_logs").delete().eq("id", parsed.data.id)

  if (error) return { error: (error as any).message }

  return { success: true }
}

// ============================================================
// Medications
// ============================================================

export async function createMedication(rawData: {
  medication_name: string
  dosage: string | null
  frequency: string | null
  infusion_schedule_days: number | null
  last_infusion_date: string | null
  notes: string | null
}) {
  const parsed = medicationSchema.safeParse(rawData)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { supabase, user } = await getAuthenticatedUser()

  let nextInfusionDate: string | null = null
  if (parsed.data.last_infusion_date && parsed.data.infusion_schedule_days) {
    const last = new Date(parsed.data.last_infusion_date)
    last.setDate(last.getDate() + parsed.data.infusion_schedule_days)
    nextInfusionDate = last.toISOString().split("T")[0]
  }

  const { error } = await supabase.from("medications").insert({
    user_id: user.id,
    medication_name: parsed.data.medication_name,
    dosage: parsed.data.dosage,
    frequency: parsed.data.frequency,
    infusion_schedule_days: parsed.data.infusion_schedule_days,
    last_infusion_date: parsed.data.last_infusion_date,
    next_infusion_date: nextInfusionDate,
    notes: parsed.data.notes,
    is_active: true,
  })

  if (error) return { error: (error as any).message }

  return { success: true }
}

export async function fetchMedications() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from("medications")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  if (error) return { error: (error as any).message, data: [] }
  return { data: data || [] }
}

export async function deactivateMedication(rawData: { id: string }) {
  const parsed = deleteRecordSchema.safeParse(rawData)
  if (!parsed.success) return { error: "Invalid record ID" }

  const { supabase } = await getAuthenticatedUser()

  const { error } = await supabase.from("medications").delete().eq("id", parsed.data.id)

  if (error) return { error: (error as any).message }

  return { success: true }
}

export const deleteMedication = deactivateMedication

// ============================================================
// Lab Results
// ============================================================

export async function createLabResult(rawData: {
  test_date: string
  crp_level: number | null
  fecal_calprotectin: number | null
  hemoglobin: number | null
  esr: number | null
  albumin: number | null
  white_blood_cell_count: number | null
  notes: string | null
}) {
  const parsed = labResultSchema.safeParse(rawData)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { supabase, user } = await getAuthenticatedUser()

  const { error } = await supabase.from("lab_results").insert({
    user_id: user.id,
    test_date: parsed.data.test_date,
    crp_level: parsed.data.crp_level,
    fecal_calprotectin: parsed.data.fecal_calprotectin,
    hemoglobin: parsed.data.hemoglobin,
    esr: parsed.data.esr,
    albumin: parsed.data.albumin,
    white_blood_cell_count: parsed.data.white_blood_cell_count,
    notes: parsed.data.notes,
  })

  if (error) return { error: (error as any).message }

  return { success: true }
}

export async function fetchLabResults() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from("lab_results")
    .select("*")
    .eq("user_id", user.id)
    .order("test_date", { ascending: false })

  if (error) return { error: (error as any).message, data: [] }
  return { data: data || [] }
}

export async function deleteLabResult(rawData: { id: string }) {
  const parsed = deleteRecordSchema.safeParse(rawData)
  if (!parsed.success) return { error: "Invalid record ID" }

  const { supabase } = await getAuthenticatedUser()

  const { error } = await supabase.from("lab_results").delete().eq("id", parsed.data.id)

  if (error) return { error: (error as any).message }

  return { success: true }
}

// ============================================================
// Food Tolerances
// ============================================================

export async function createFoodTolerance(rawData: {
  food_name: string
  tolerance_level: string
  notes: string | null
}) {
  const parsed = foodToleranceSchema.safeParse(rawData)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { supabase, user } = await getAuthenticatedUser()

  const { error } = await supabase.from("food_tolerances").insert({
    user_id: user.id,
    food_name: parsed.data.food_name,
    tolerance_level: parsed.data.tolerance_level,
    notes: parsed.data.notes,
  })

  if (error) return { error: (error as any).message }

  return { success: true }
}

export async function fetchFoodTolerances() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from("food_tolerances")
    .select("*")
    .eq("user_id", user.id)
    .order("food_name", { ascending: true })

  if (error) return { error: (error as any).message, data: [] }
  return { data: data || [] }
}

export async function deleteFoodTolerance(rawData: { id: string }) {
  const parsed = deleteRecordSchema.safeParse(rawData)
  if (!parsed.success) return { error: "Invalid record ID" }

  const { supabase } = await getAuthenticatedUser()

  const { error } = await supabase.from("food_tolerances").delete().eq("id", parsed.data.id)

  if (error) return { error: (error as any).message }

  return { success: true }
}
