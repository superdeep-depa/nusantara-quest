import mysql, { type RowDataPacket, type ResultSetHeader } from 'mysql2/promise'

// Dipakai bersama: semua query memakai placeholder (?), jangan menyambung string SQL.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'nusantara_quest',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function rows<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [r] = await pool.execute<RowDataPacket[]>(sql, params as never[])
  return r as unknown as T[]
}

export async function exec(sql: string, params: unknown[] = []) {
  const [r] = await pool.execute<ResultSetHeader>(sql, params as never[])
  return r
}
