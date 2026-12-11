import pg from "pg";
import {
  randomBytes,
  scryptSync,
} from "node:crypto";

const { Pool } = pg;

const name = process.env.RENT360_OWNER_NAME?.trim();

const email =
  process.env.RENT360_OWNER_EMAIL?.trim().toLowerCase();

const password = process.env.RENT360_OWNER_PASSWORD;

if (!name || !email || !password) {
  console.error("Missing account details.");
  process.exit(1);
}

if (
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
  email.length > 254
) {
  console.error("Enter a valid email address.");
  process.exit(1);
}

if (password.length < 12 || password.length > 256) {
  console.error("Password must contain 12–256 characters.");
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");

const hash = scryptSync(password, salt, 64, {
  N: 32768,
  r: 8,
  p: 3,
  maxmem: 128 * 1024 * 1024,
}).toString("hex");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

try {
  const result = await pool.query(`
    INSERT INTO app_users (
      name,
      email,
      password_hash,
      role
    )
    SELECT $1, $2, $3, 'owner'
    WHERE NOT EXISTS (
      SELECT 1 FROM app_users
      WHERE role = 'owner'
    )
    RETURNING id, name, email, role
  `, [name, email, `${salt}:${hash}`]);

  if (!result.rowCount) {
    console.error("An owner account already exists.");
    process.exitCode = 1;
  } else {
    console.log("Owner account created successfully.");
    console.log(result.rows[0]);
  }
} catch (error) {
  console.error("Account creation failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
