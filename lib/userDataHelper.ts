/**
 * Flare to Care - User Data & Returning Visitor Helper
 * 
 * Determines whether a user has previously used the app and input health records
 * (symptoms, meals, medications, lab biomarkers, profile data).
 */

export function checkHasUserData(): boolean {
  if (typeof window === "undefined") return false

  try {
    // 1. Explicit user data flag
    if (localStorage.getItem("ftc_has_user_data") === "true") return true
    if (localStorage.getItem("ftc_local_passcode")) return true
    if (localStorage.getItem("ftc_local_display_name")) return true

    // 2. Direct localStorage collections
    const directKeys = ["symptomLogs", "meals", "infusions", "labResults"]
    for (const key of directKeys) {
      const raw = localStorage.getItem(key)
      if (raw) {
        try {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed) && parsed.length > 0) return true
        } catch {
          // Ignore parse errors
        }
      }
    }

    // 3. Local / Session database records
    const localDbRaw =
      localStorage.getItem("flare_to_care_db") ||
      sessionStorage.getItem("flare_to_care_db")

    if (localDbRaw) {
      const db = JSON.parse(localDbRaw)
      if (
        (Array.isArray(db.symptom_logs) && db.symptom_logs.length > 0) ||
        (Array.isArray(db.diet_logs) && db.diet_logs.length > 0) ||
        (Array.isArray(db.medications) && db.medications.length > 0) ||
        (Array.isArray(db.lab_results) && db.lab_results.length > 0)
      ) {
        return true
      }
    }

    return false
  } catch {
    return false
  }
}

/**
 * Marks that patient data has been recorded in the app.
 */
export function markUserDataEntered(): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem("ftc_has_user_data", "true")
  } catch {
    // Ignore storage write errors in private browsing
  }
}
