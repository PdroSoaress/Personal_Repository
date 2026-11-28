import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { closeDb, initDb, getDb, DB_NAME } from '../db/database';

const dbPath = () => `${FileSystem.documentDirectory}SQLite/${DB_NAME}`;

export async function fazerBackup() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = `${FileSystem.cacheDirectory}smartkeys_backup_${stamp}.db`;
  await FileSystem.copyAsync({ from: dbPath(), to: dest });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(dest, { mimeType: 'application/octet-stream', dialogTitle: 'Salvar backup do SmartKeys' });
  return dest;
}

export async function restaurarBackup() {
  const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, type: '*/*' });
  if (r.canceled) return false;
  const seguranca = `${FileSystem.cacheDirectory}pre_restore.db`;
  await closeDb();
  await FileSystem.deleteAsync(seguranca, { idempotent: true });
  await FileSystem.copyAsync({ from: dbPath(), to: seguranca });
  try {
    await FileSystem.deleteAsync(dbPath(), { idempotent: true });
    await FileSystem.copyAsync({ from: r.assets[0].uri, to: dbPath() });
    await initDb();
    await (await getDb()).getFirstAsync('SELECT COUNT(*) FROM movimentacoes'); // valida o arquivo
    return true;
  } catch (e) {
    await closeDb();
    await FileSystem.deleteAsync(dbPath(), { idempotent: true });
    await FileSystem.copyAsync({ from: seguranca, to: dbPath() });
    await initDb();
    throw new Error('Arquivo de backup inválido. O banco anterior foi mantido.');
  }
}
