import * as SQLite from 'expo-sqlite';
import { hashSenha, novoQr } from '../services/crypto';

export const DB_NAME = 'smartkeys.db';
let db = null;

export async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = DELETE;');
  }
  return db;
}
export async function closeDb() { if (db) { await db.closeAsync(); db = null; } }

const SCHEMA = `
CREATE TABLE IF NOT EXISTS servidores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matricula TEXT NOT NULL UNIQUE,
  nome_completo TEXT NOT NULL,
  email TEXT NOT NULL,
  telefone TEXT,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL DEFAULT 'SERVIDOR' CHECK (perfil IN ('SERVIDOR','TI')),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0,1))
);
CREATE TABLE IF NOT EXISTS chaves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero TEXT NOT NULL UNIQUE,
  setor_laboratorio TEXT NOT NULL,
  qr_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'DISPONIVEL' CHECK (status IN ('DISPONIVEL','EM_USO')),
  responsavel_atual_id INTEGER REFERENCES servidores(id),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0,1)),
  CHECK ((status='EM_USO' AND responsavel_atual_id IS NOT NULL) OR (status='DISPONIVEL' AND responsavel_atual_id IS NULL))
);
CREATE TABLE IF NOT EXISTS movimentacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chave_id INTEGER NOT NULL REFERENCES chaves(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('RETIRADA','DEVOLUCAO')),
  servidor_executor_id INTEGER NOT NULL REFERENCES servidores(id),
  retirada_id INTEGER REFERENCES movimentacoes(id),
  data_hora TEXT NOT NULL,
  CHECK ((tipo='RETIRADA' AND retirada_id IS NULL) OR (tipo='DEVOLUCAO' AND retirada_id IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_uma_devolucao_por_retirada ON movimentacoes(retirada_id) WHERE tipo='DEVOLUCAO';
CREATE INDEX IF NOT EXISTS ix_mov_data ON movimentacoes(data_hora);
CREATE INDEX IF NOT EXISTS ix_mov_chave ON movimentacoes(chave_id);
CREATE TRIGGER IF NOT EXISTS trg_mov_sem_update BEFORE UPDATE ON movimentacoes BEGIN SELECT RAISE(ABORT,'Histórico não pode ser alterado'); END;
CREATE TRIGGER IF NOT EXISTS trg_mov_sem_delete BEFORE DELETE ON movimentacoes BEGIN SELECT RAISE(ABORT,'Histórico não pode ser excluído'); END;
`;

// Cria tabelas e, se o banco estiver vazio, insere dados fictícios de teste.
export async function initDb() {
  const d = await getDb();
  await d.execAsync(SCHEMA);
  const n = await d.getFirstAsync('SELECT COUNT(*) AS n FROM servidores');
  if (n.n === 0) {
    const h = await hashSenha('123456');
    const servidores = [
      ['9000001', 'Carlos Eduardo (Setor de TI)', 'ti@ifpi.edu.br', '(89) 99999-0001', 'TI'],
      ['2023001', 'Maria das Graças Oliveira', 'maria@ifpi.edu.br', '(89) 99999-0002', 'SERVIDOR'],
      ['2023002', 'João Pedro Almeida', 'joao@ifpi.edu.br', '(89) 99999-0003', 'SERVIDOR'],
    ];
    for (const [m, nome, em, tel, perfil] of servidores)
      await d.runAsync('INSERT INTO servidores (matricula,nome_completo,email,telefone,senha_hash,perfil) VALUES (?,?,?,?,?,?)', m, nome, em, tel, h, perfil);
    const chaves = [['001', 'Sala dos Professores'], ['015', 'Laboratório de Informática 01'], ['021', 'Laboratório de Biologia'], ['030', 'Biblioteca'], ['042', 'Coordenação de ADS']];
    for (const [num, setor] of chaves)
      await d.runAsync('INSERT INTO chaves (numero,setor_laboratorio,qr_code) VALUES (?,?,?)', num, setor, novoQr(num));
  }
}
