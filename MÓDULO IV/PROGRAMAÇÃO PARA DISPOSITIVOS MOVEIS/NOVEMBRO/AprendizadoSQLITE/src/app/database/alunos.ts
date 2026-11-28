// Instale a dependência no projeto com: npx expo install expo-sqlite
// @ts-ignore expo-sqlite must be installed in the project for runtime use.
import * as SQLite from 'expo-sqlite';
export type Aluno = { id: number; nome: string; matricula: string; curso: string };
type BancoSQLite = {
execAsync(sql: string): Promise<void>;
getAllAsync<T>(sql: string, ...params: unknown[]): Promise<T[]>;
getFirstAsync<T>(sql: string, ...params: unknown[]): Promise<T | null>;
runAsync(sql: string, ...params: unknown[]): Promise<unknown>;
};
let banco: BancoSQLite | null = null;
export async function iniciarBanco() {
const database = banco ?? await SQLite.openDatabaseAsync('escola.db');
banco = database;
await database.execAsync(`
CREATE TABLE IF NOT EXISTS alunos (
id INTEGER PRIMARY KEY AUTOINCREMENT,
nome TEXT NOT NULL,
matricula TEXT NOT NULL UNIQUE,
curso TEXT NOT NULL
);
`);
}
function obterBanco() {
if (!banco) throw new Error('Banco nao inicializado');
return banco;
}
export async function listarAlunos(): Promise<Aluno[]> {
return obterBanco().getAllAsync<Aluno>('SELECT * FROM alunos ORDER BY nome');
}
export async function buscarAluno(id: number): Promise<Aluno | null> {
return obterBanco().getFirstAsync<Aluno>('SELECT * FROM alunos WHERE id = ?', id);
}
export async function adicionarAluno(nome: string, matricula: string, curso: string) {
return obterBanco().runAsync(
  'INSERT INTO alunos (nome, matricula, curso) VALUES (?, ?, ?)',
  nome,
  matricula,
  curso,
);
}
export async function editarAluno(id: number, nome: string, matricula: string, curso: string) {
return obterBanco().runAsync(
  'UPDATE alunos SET nome = ?, matricula = ?, curso = ? WHERE id = ?',
  nome,
  matricula,
  curso,
  id,
);
}
export async function removerAluno(id: number) {
return obterBanco().runAsync('DELETE FROM alunos WHERE id = ?', id);
}