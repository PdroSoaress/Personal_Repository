import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import QRCode from 'qrcode';
import { consultarMovimentacoes } from './keys';
import { parseDia, fmt, esc } from './utils';
import { C } from '../theme';

const BASE_CSS = `body{font-family:Arial,sans-serif;color:#000;margin:24px}
h1{color:${C.verde};margin:0}h2{margin:4px 0 12px;font-size:16px}
.head{border-bottom:4px solid ${C.verde};padding-bottom:8px;margin-bottom:14px}
table{width:100%;border-collapse:collapse;font-size:11px}thead{display:table-header-group}
th{background:${C.verde};color:#fff;text-align:left;padding:6px}td{padding:5px;border-bottom:1px solid #ccc}
tr{page-break-inside:avoid}.dev{color:${C.vermelho};font-weight:bold}.ret{color:${C.verdeEscuro};font-weight:bold}
.tot{margin-top:14px;font-size:13px}`;

async function compartilhar(html, titulo) {
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: titulo, UTI: 'com.adobe.pdf' });
  return uri;
}

export async function gerarRelatorioPdf(inicioStr, fimStr) {
  const ini = parseDia(inicioStr), fim = parseDia(fimStr, true);
  if (!ini || !fim) throw new Error('Datas inválidas. Use o formato DD/MM/AAAA.');
  if (ini > fim) throw new Error('A data inicial é maior que a final.');
  const rows = await consultarMovimentacoes({ inicio: ini.toISOString(), fim: fim.toISOString() });
  const ret = rows.filter((r) => r.tipo === 'RETIRADA').length, dev = rows.length - ret;
  const corpo = rows.length
    ? `<table><thead><tr><th>Data/hora</th><th>Tipo</th><th>Chave</th><th>Setor/Laboratório</th><th>Executor</th><th>Retirada originalmente por</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td>${fmt(r.data_hora)}</td><td class="${r.tipo === 'RETIRADA' ? 'ret' : 'dev'}">${r.tipo === 'RETIRADA' ? 'Retirada' : 'Devolução'}</td><td>${esc(r.numero)}</td><td>${esc(r.setor_laboratorio)}</td><td>${esc(r.exec_nome)} (${esc(r.exec_mat)})</td><td>${r.tipo === 'DEVOLUCAO' ? `${esc(r.ret_nome)} (${esc(r.ret_mat)})` : '—'}</td></tr>`).join('') + '</tbody></table>'
    : '<p><b>Nenhuma movimentação registrada no período informado.</b></p>';
  const html = `<html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>
  <div class="head"><h1>IFPI - Campus Pedro II</h1><h2>SmartKeys — Relatório de Movimentações de Chaves</h2>
  <div>Período: ${esc(inicioStr)} a ${esc(fimStr)} &nbsp;|&nbsp; Gerado em: ${fmt(new Date().toISOString())}</div></div>
  ${corpo}<div class="tot"><b>Total de operações:</b> ${rows.length} &nbsp; <b>Retiradas:</b> ${ret} &nbsp; <b>Devoluções:</b> ${dev}</div></body></html>`;
  await compartilhar(html, 'Relatório SmartKeys');
  return { total: rows.length, ret, dev };
}

export async function qrSvg(texto) { return QRCode.toString(texto, { type: 'svg', margin: 1 }); }

export async function imprimirQrCodes(chaves) {
  const itens = [];
  for (const c of chaves)
    itens.push(`<div class="q">${await qrSvg(c.qr_code)}<div><b>Chave ${esc(c.numero)}</b></div><div>${esc(c.setor_laboratorio)}</div><small>IFPI - Campus Pedro II</small></div>`);
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:Arial;display:flex;flex-wrap:wrap}
  .q{width:30%;margin:1.5%;text-align:center;border:2px solid ${C.verde};padding:8px;page-break-inside:avoid}.q svg{width:100%;height:auto}</style></head><body>${itens.join('')}</body></html>`;
  await compartilhar(html, 'QR Codes das chaves');
}
