import * as Crypto from 'expo-crypto';
const ROUNDS = 300;
// Hash com salt individual + múltiplas rodadas de SHA-256. A senha em texto simples nunca é armazenada.
async function derive(senha, salt) {
  let h = salt + senha;
  for (let i = 0; i < ROUNDS; i++) h = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, h + salt);
  return h;
}
export async function hashSenha(senha) {
  const salt = Crypto.randomUUID().replace(/-/g, '');
  return `${salt}:${await derive(senha, salt)}`;
}
export async function verificarSenha(senha, armazenado) {
  const [salt, h] = String(armazenado).split(':');
  return !!salt && (await derive(senha, salt)) === h;
}
export const novoQr = (numero) => `SK-${numero}-${Crypto.randomUUID().slice(0, 8).toUpperCase()}`;
