import 'server-only'
import { Pool, type PoolClient, type QueryResultRow } from 'pg'

// One pool per server, kept across reloads in development
const store = globalThis as unknown as { pool?: Pool }
const pool = (store.pool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
}))
if (!pool.listenerCount('error')) pool.on('error', (e) => console.error('[db] idle connection:', e.message))

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []) {
  return (await pool.query<T>(text, values)).rows
}

export async function transaction<T>(run: (client: PoolClient) => Promise<T>) {
  const client = await pool.connect()
  try {
    await client.query('begin')
    const result = await run(client)
    await client.query('commit')
    return result
  } catch (e) {
    await client.query('rollback').catch(() => {})
    throw e
  } finally {
    client.release()
  }
}
