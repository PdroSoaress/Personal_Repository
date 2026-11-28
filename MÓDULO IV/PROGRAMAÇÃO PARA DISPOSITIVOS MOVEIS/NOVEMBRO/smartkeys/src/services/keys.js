import { getDb } from '../db/database';
import { verificarSenha } from './crypto';

export async function listarChaves(busca = '') {
  const d = await getDb(); const q = `%${busca.trim()}%`;
  return d.getAllAsync(
    `SELECT c.*, s.nome_completo AS resp_nome, s.matricula AS resp_mat FROM chaves c
     LEFT JOIN servidores s ON s.id = c.responsavel_atual_id
     WHERE c.ativo = 1 AND (c.numero LIKE ? OR c.setor_laboratorio LIKE ? OR IFNULL(s.nome_completo,'') LIKE ?)
     ORDER BY c.numero`, q, q, q);
}

// Identifica o executor por matrícula + senha; o nome vem sempre do cadastro.
export async function autenticar(matricula, senha) {
  const d = await getDb();
  const s = await d.getFirstAsync('SELECT * FROM servidores WHERE matricula = ?', (matricula || '').trim());
  if (!s || !(await verificarSenha(senha || '', s.senha_hash))) throw new Error('Matrícula ou senha inválida.');
  if (!s.ativo) throw new Error('Servidor inativo. Procure o setor de TI.');
  return s;
}

// Retirada ou devolução: valida QR, autentica e grava tudo em uma transação.
export async function executarOperacao(tipo, { chaveId, qrLido, matricula, senha }) {
  const d = await getDb();
  const chave = await d.getFirstAsync('SELECT * FROM chaves WHERE id = ? AND ativo = 1', chaveId);
  if (!chave) throw new Error('Chave não encontrada.');
  if (qrLido !== chave.qr_code) throw new Error('QR Code não corresponde à chave selecionada.');
  const srv = await autenticar(matricula, senha);
  const agora = new Date().toISOString();
  await d.withTransactionAsync(async () => {
    const atual = await d.getFirstAsync('SELECT status FROM chaves WHERE id = ?', chaveId);
    if (tipo === 'RETIRADA') {
      if (atual.status !== 'DISPONIVEL') throw new Error('Esta chave já está em uso.');
      await d.runAsync("INSERT INTO movimentacoes (chave_id,tipo,servidor_executor_id,data_hora) VALUES (?,'RETIRADA',?,?)", chaveId, srv.id, agora);
      await d.runAsync("UPDATE chaves SET status='EM_USO', responsavel_atual_id=? WHERE id=?", srv.id, chaveId);
    } else {
      if (atual.status !== 'EM_USO') throw new Error('Esta chave não está em uso.');
      const aberta = await d.getFirstAsync(
        `SELECT m.id FROM movimentacoes m WHERE m.chave_id=? AND m.tipo='RETIRADA'
         AND NOT EXISTS (SELECT 1 FROM movimentacoes x WHERE x.retirada_id = m.id)`, chaveId);
      if (!aberta) throw new Error('Retirada em aberto não encontrada.');
      await d.runAsync("INSERT INTO movimentacoes (chave_id,tipo,servidor_executor_id,retirada_id,data_hora) VALUES (?,'DEVOLUCAO',?,?,?)", chaveId, srv.id, aberta.id, agora);
      await d.runAsync("UPDATE chaves SET status='DISPONIVEL', responsavel_atual_id=NULL WHERE id=?", chaveId);
    }
  });
  return srv;
}

// RF07/RF08: consulta por chave, servidor (executor ou retirante) e período.
export async function consultarMovimentacoes({ inicio, fim, chave = '', servidor = '' } = {}) {
  const d = await getDb(); const w = []; const p = [];
  if (inicio) { w.push('m.data_hora >= ?'); p.push(inicio); }
  if (fim) { w.push('m.data_hora <= ?'); p.push(fim); }
  if (chave.trim()) { w.push('c.numero LIKE ?'); p.push(`%${chave.trim()}%`); }
  if (servidor.trim()) {
    const q = `%${servidor.trim()}%`;
    w.push("(e.nome_completo LIKE ? OR e.matricula LIKE ? OR IFNULL(r.nome_completo,'') LIKE ? OR IFNULL(r.matricula,'') LIKE ?)");
    p.push(q, q, q, q);
  }
  return d.getAllAsync(
    `SELECT m.id, m.tipo, m.data_hora, c.numero, c.setor_laboratorio,
            e.nome_completo AS exec_nome, e.matricula AS exec_mat,
            r.nome_completo AS ret_nome, r.matricula AS ret_mat
     FROM movimentacoes m
     JOIN chaves c ON c.id = m.chave_id
     JOIN servidores e ON e.id = m.servidor_executor_id
     LEFT JOIN movimentacoes mr ON mr.id = m.retirada_id
     LEFT JOIN servidores r ON r.id = mr.servidor_executor_id
     ${w.length ? 'WHERE ' + w.join(' AND ') : ''}
     ORDER BY m.data_hora ASC, m.id ASC`, ...p);
}
