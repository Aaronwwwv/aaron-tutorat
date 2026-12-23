// Creates the missing tables, never touches the existing ones:
//   node --env-file=.env.local scripts/create-tables.mjs
import { readFileSync } from 'node:fs'
import pg from 'pg'

const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
await db.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'))
const { rows } = await db.query(`select table_name from information_schema.tables where table_schema = 'public' order by 1`)
console.log('Tables :', rows.map((r) => r.table_name).join(', '))
await db.end()
