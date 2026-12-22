// Prints a one-time link to create the admin account:
//   node --env-file=.env.local scripts/invite-admin.mjs http://localhost:3017
import { createHash, randomBytes } from 'node:crypto'
import pg from 'pg'

const site = process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL
const token = randomBytes(32).toString('base64url')
const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
await db.query(
  `insert into invitations (token_hash, email, full_name, role, expires_at) values ($1, $2, 'Aaron', 'admin', now() + interval '1 hour')`,
  [createHash('sha256').update(token).digest('hex'), process.env.CONTACT_EMAIL.trim().toLowerCase()],
)
await db.end()
console.log(`Ouvre ce lien dans l'heure pour choisir ton mot de passe :\n${site}/invitation#token=${token}`)
