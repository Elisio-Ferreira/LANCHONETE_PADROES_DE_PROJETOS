require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool, Client } = require('pg');

const cfg = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
};
const DB_NAME = process.env.DB_NAME || 'lanchonete';

if (!/^[a-zA-Z0-9_]+$/.test(DB_NAME)) {
  throw new Error('DB_NAME inválido: use apenas letras, números e _');
}

const pool = new Pool({ ...cfg, database: DB_NAME });

/** Cria o banco "lanchonete" se ele ainda não existir. */
async function garantirBanco() {
  const admin = new Client({ ...cfg, database: 'postgres' });
  await admin.connect();
  try {
    const r = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [DB_NAME]);
    if (r.rowCount === 0) {
      await admin.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`Banco "${DB_NAME}" criado.`);
    }
  } finally {
    await admin.end();
  }
}

/** Cria as tabelas (db/schema.sql usa CREATE TABLE IF NOT EXISTS). */
async function criarTabelas() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await pool.query(sql);
}

async function iniciarBanco() {
  await garantirBanco();
  await criarTabelas();
}

module.exports = { pool, iniciarBanco };
