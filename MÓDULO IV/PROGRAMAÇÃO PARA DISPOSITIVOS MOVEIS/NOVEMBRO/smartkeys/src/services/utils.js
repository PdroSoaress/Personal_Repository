export const fmt = (iso) => new Date(iso).toLocaleString('pt-BR');
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 'DD/MM/AAAA' -> Date (início ou fim do dia local); null se inválida
export function parseDia(str, fimDoDia = false) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((str || '').trim());
  if (!m) return null;
  const d = fimDoDia ? new Date(+m[3], +m[2] - 1, +m[1], 23, 59, 59, 999) : new Date(+m[3], +m[2] - 1, +m[1], 0, 0, 0, 0);
  return d.getMonth() === +m[2] - 1 ? d : null;
}
