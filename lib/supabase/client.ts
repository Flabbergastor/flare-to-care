const getSessionDb = () => {
  if (typeof window === "undefined") return {}
  try {
    const sessionData = sessionStorage.getItem("flare_to_care_db")
    if (sessionData) return JSON.parse(sessionData)
    const localData = localStorage.getItem("flare_to_care_db")
    if (localData) {
      sessionStorage.setItem("flare_to_care_db", localData)
      return JSON.parse(localData)
    }
    return {}
  } catch {
    return {}
  }
}

const setSessionDb = (db: any) => {
  if (typeof window === "undefined") return
  try {
    const serialized = JSON.stringify(db)
    sessionStorage.setItem("flare_to_care_db", serialized)
    localStorage.setItem("flare_to_care_db", serialized)

    // Check if user has entered any records and mark flag
    const hasRecords = Object.keys(db).some((key) => {
      if (key === "profiles") return false
      return Array.isArray(db[key]) && db[key].length > 0
    })
    if (hasRecords) {
      localStorage.setItem("ftc_has_user_data", "true")
    }
  } catch (e) {
    console.error("Failed to write to storage", e)
  }
}

class MockClientQueryBuilder {
  private table: string
  private filters: Array<(item: any) => boolean> = []
  private orderCol: string | null = null
  private orderAscending = true
  private limitVal: number | null = null
  private selectCols: string | null = null

  constructor(table: string) {
    this.table = table
  }

  eq(column: string, value: any) {
    this.filters.push((item) => item[column] === value)
    return this
  }

  in(column: string, values: any[]) {
    this.filters.push((item) => values.includes(item[column]))
    return this
  }

  gte(column: string, value: any) {
    this.filters.push((item) => {
      if (!item[column]) return false
      return new Date(item[column]) >= new Date(value)
    })
    return this
  }

  lte(column: string, value: any) {
    this.filters.push((item) => {
      if (!item[column]) return false
      return new Date(item[column]) <= new Date(value)
    })
    return this
  }

  order(column: string, { ascending = true } = {}) {
    this.orderCol = column
    this.orderAscending = ascending
    return this
  }

  limit(val: number) {
    this.limitVal = val
    return this
  }

  select(cols: string = "*") {
    this.selectCols = cols
    return this
  }

  async executeQuery() {
    if (typeof window === "undefined") {
      return { data: [], error: null }
    }
    
    const db = getSessionDb()
    let data = db[this.table] || []

    // Seed empty profiles list with a mock profile if table is profiles
    if (this.table === "profiles" && data.length === 0) {
      data = [
        {
          id: "demo-user-id",
          email: "user@example.com",
          full_name: "User",
          diagnosis_type: null,
          diagnosis_date: null
        }
      ]
      db.profiles = data
      setSessionDb(db)
    }

    // Apply filters
    for (const filter of this.filters) {
      data = data.filter(filter)
    }

    // Apply profiles join if select contains profiles
    if (this.selectCols && this.selectCols.includes("profiles")) {
      const profiles = db.profiles || []
      data = data.map((item: any) => {
        const profile = profiles.find((p: any) => p.id === item.user_id)
        return {
          ...item,
          profiles: profile ? { full_name: profile.full_name } : null
        }
      })
    }

    // Apply sorting
    if (this.orderCol) {
      data.sort((a: any, b: any) => {
        const valA = a[this.orderCol!]
        const valB = b[this.orderCol!]
        
        if (valA === undefined || valA === null) return 1
        if (valB === undefined || valB === null) return -1
        
        if (typeof valA === "string" && typeof valB === "string") {
          return this.orderAscending ? valA.localeCompare(valB) : valB.localeCompare(valA)
        }
        
        const timeA = Date.parse(valA)
        const timeB = Date.parse(valB)
        if (!isNaN(timeA) && !isNaN(timeB)) {
          return this.orderAscending ? timeA - timeB : timeB - timeA
        }
        
        return this.orderAscending ? valA - valB : valB - valA
      })
    }

    // Apply limit
    if (this.limitVal !== null) {
      data = data.slice(0, this.limitVal)
    }

    return { data, error: null }
  }

  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return this.executeQuery().then(onfulfilled, onrejected)
  }

  async single() {
    const { data } = await this.executeQuery()
    return { data: data && data.length > 0 ? data[0] : null, error: data && data.length > 0 ? null : new Error("Not found") }
  }

  insert(record: any) {
    if (typeof window === "undefined") {
      const promise = Promise.resolve({ data: [], error: null })
      return {
        select: () => ({
          single: () => Promise.resolve({ data: null, error: null }),
          then: (r: any) => r({ data: [] })
        }),
        then: (onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) => {
          return promise.then(onfulfilled, onrejected)
        }
      }
    }

    const newRecord = {
      id: record.id || Math.random().toString(36).substr(2, 9) + "-" + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      ...record,
    }

    const db = getSessionDb()
    if (!db[this.table]) db[this.table] = []
    db[this.table].push(newRecord)
    setSessionDb(db)

    const result = { data: newRecord, error: null }
    const promise = Promise.resolve(result)

    return {
      select() {
        return {
          single() {
            return Promise.resolve({ data: newRecord, error: null })
          },
          then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
            return Promise.resolve({ data: [newRecord], error: null }).then(onfulfilled, onrejected)
          }
        }
      },
      then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
        return promise.then(onfulfilled, onrejected)
      }
    }
  }

  update(updates: any) {
    if (typeof window === "undefined") {
      const promise = Promise.resolve({ data: [], error: null })
      return {
        then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
          return promise.then(onfulfilled, onrejected)
        }
      }
    }

    const db = getSessionDb()
    let items = db[this.table] || []
    let updatedItems: any[] = []
    items = items.map((item: any) => {
      let match = true
      for (const filter of this.filters) {
        if (!filter(item)) {
          match = false
          break
        }
      }
      if (match) {
        const updated = { ...item, ...updates, updated_at: new Date().toISOString() }
        updatedItems.push(updated)
        return updated
      }
      return item
    })
    db[this.table] = items
    setSessionDb(db)

    const result = { data: updatedItems, error: null }
    const promise = Promise.resolve(result)

    return {
      then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
        return promise.then(onfulfilled, onrejected)
      }
    }
  }

  delete() {
    if (typeof window === "undefined") {
      const promise = Promise.resolve({ data: [], error: null })
      return {
        then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
          return promise.then(onfulfilled, onrejected)
        }
      }
    }

    const db = getSessionDb()
    let items = db[this.table] || []
    let deletedItems: any[] = []
    const remainingItems = items.filter((item: any) => {
      let match = true
      for (const filter of this.filters) {
        if (!filter(item)) {
          match = false
          break
        }
      }
      if (match) {
        deletedItems.push(item)
        return false
      }
      return true
    })
    db[this.table] = remainingItems
    setSessionDb(db)

    const result = { data: deletedItems, error: null }
    const promise = Promise.resolve(result)

    return {
      then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
        return promise.then(onfulfilled, onrejected)
      }
    }
  }
}

export class MockSupabaseClient {
  public auth = {
    getUser: async () => {
      return {
        data: {
          user: {
            id: "demo-user-id",
            email: "user@example.com",
          },
        },
        error: null,
      }
    },
  }

  from(table: string) {
    return new MockClientQueryBuilder(table)
  }
}

let client: MockSupabaseClient | null = null

export function createClient() {
  if (client) return client
  client = new MockSupabaseClient()
  return client
}

export function createBrowserClient() {
  return createClient()
}
