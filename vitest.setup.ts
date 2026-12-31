// Any setup scripts you might need go here

// Load .env files
import 'dotenv/config'

// Tests write and delete data: use a separate database ("<name>_test", created on first use),
// never the one with the real documents and API keys.
const url = new URL(process.env.DATABASE_URL || '')
if (!url.pathname.endsWith('_test')) url.pathname += '_test'
process.env.DATABASE_URL = url.toString()
