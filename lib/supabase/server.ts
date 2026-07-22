class MockServerQueryBuilder {
  private table: string

  constructor(table: string) {
    this.table = table
  }

  eq() { return this }
  in() { return this }
  gte() { return this }
  lte() { return this }
  order() { return this }
  limit() { return this }
  select() { return this }

  async executeQuery() {
    if (this.table === "profiles") {
      return {
        data: [
          {
            id: "demo-user-id",
            email: "user@example.com",
            full_name: "User",
            diagnosis_type: "crohns",
            diagnosis_date: "2025-01-01"
          }
        ],
        error: null
      }
    }
    return { data: [], error: null }
  }

  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return this.executeQuery().then(onfulfilled, onrejected)
  }

  async single() {
    const { data } = await this.executeQuery()
    return { data: data && data.length > 0 ? data[0] : null, error: data && data.length > 0 ? null : new Error("Not found") }
  }

  async insert(record: any) {
    return { select: () => ({ single: () => Promise.resolve({ data: record, error: null }), then: (r: any) => r({ data: [record] }) }), then: (r: any) => r({ data: record }) }
  }

  async update(updates: any) {
    return { data: [], error: null }
  }

  async delete() {
    return { data: [], error: null }
  }
}

export class MockSupabaseServerClient {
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
    return new MockServerQueryBuilder(table)
  }
}

export async function createClient() {
  return new MockSupabaseServerClient()
}
