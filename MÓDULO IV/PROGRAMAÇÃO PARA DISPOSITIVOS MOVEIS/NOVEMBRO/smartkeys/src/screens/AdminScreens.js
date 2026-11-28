import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, ScrollView, Switch, Alert, ActivityIndicator } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Screen, Btn, Field, Aviso, MovRow, s } from '../components/ui';
import { getDb } from '../db/database';
import { autenticar, consultarMovimentacoes } from '../services/keys';
import { hashSenha, novoQr } from '../services/crypto';
import { gerarRelatorioPdf, imprimirQrCodes, qrSvg } from '../services/report';
import { fazerBackup, restaurarBackup } from '../services/backup';
import { parseDia } from '../services/utils';
import { C } from '../theme';

// ---------- Login de TI (RF09) ----------
export function AdminLogin({ onOk, onBack }) {
  const [mat, setMat] = useState(''); const [senha, setSenha] = useState(''); const [erro, setErro] = useState('');
  const entrar = async () => {
    try {
      const u = await autenticar(mat, senha);
      if (u.perfil !== 'TI') throw new Error('Acesso restrito ao setor de TI.');
      setMat(''); setSenha(''); onOk(u);
    } catch (e) { setErro(e.message); setSenha(''); }
  };
  return (
    <Screen titulo="Área administrativa (TI)" onBack={onBack}>
      <View style={{ maxWidth: 520, alignSelf: 'center', width: '100%' }}>
        <Field label="Matrícula" value={mat} onChangeText={setMat} keyboardType="number-pad" autoFocus />
        <Field label="Senha" value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" />
        <Aviso>{erro}</Aviso>
        <Btn label="Entrar" icon="login" onPress={entrar} disabled={!mat || !senha} />
        <Btn label="Voltar ao quadro" cor="branco" onPress={onBack} />
      </View>
    </Screen>
  );
}

// ---------- Menu ----------
export function AdminHome({ user, go, onSair }) {
  const [msg, setMsg] = useState(''); const [erro, setErro] = useState(''); const [busy, setBusy] = useState(false);
  const run = async (fn, ok) => { setBusy(true); setMsg(''); setErro(''); try { const r = await fn(); if (r !== false) setMsg(ok); } catch (e) { setErro(e.message); } finally { setBusy(false); } };
  return (
    <Screen titulo={`Administração · ${user.nome_completo}`} onBack={onSair}>
      <ScrollView contentContainerStyle={{ maxWidth: 560, alignSelf: 'center', width: '100%' }}>
        <Aviso tipo="ok">{msg}</Aviso><Aviso>{erro}</Aviso>
        <Btn label="Servidores" icon="people" onPress={() => go('servidores')} />
        <Btn label="Chaves e QR Codes" icon="vpn-key" onPress={() => go('chaves')} />
        <Btn label="Histórico de movimentações" icon="history" onPress={() => go('historico')} />
        <Btn label="Relatório PDF por período" icon="picture-as-pdf" onPress={() => go('relatorio')} />
        <Btn label="Backup do banco (SQLite)" icon="backup" cor="branco" disabled={busy} onPress={() => run(fazerBackup, 'Backup gerado.')} />
        <Btn label="Restaurar backup" icon="restore" cor="branco" disabled={busy}
          onPress={() => Alert.alert('Restaurar backup', 'O banco atual será substituído. Continuar?', [{ text: 'Cancelar' }, { text: 'Restaurar', style: 'destructive', onPress: () => run(restaurarBackup, 'Backup restaurado.') }])} />
        <Btn label="Sair da área administrativa" cor="vermelho" icon="logout" onPress={onSair} />
      </ScrollView>
    </Screen>
  );
}

// ---------- Servidores (RF02) ----------
export function Servidores({ onBack }) {
  const [lista, setLista] = useState([]); const [f, setF] = useState(null); const [erro, setErro] = useState('');
  const carregar = async () => setLista(await (await getDb()).getAllAsync('SELECT * FROM servidores ORDER BY nome_completo'));
  useEffect(() => { carregar(); }, []);
  const novo = () => { setErro(''); setF({ id: null, matricula: '', nome_completo: '', email: '', telefone: '', senha: '', perfil: 'SERVIDOR', ativo: 1 }); };
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const salvar = async () => {
    try {
      if (!f.matricula.trim() || !f.nome_completo.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) throw new Error('Preencha matrícula, nome completo e um e-mail válido.');
      if (!f.id && f.senha.length < 6) throw new Error('A senha deve ter ao menos 6 caracteres.');
      if (f.id && f.senha && f.senha.length < 6) throw new Error('A senha deve ter ao menos 6 caracteres.');
      const d = await getDb();
      if (f.id) {
        await d.runAsync('UPDATE servidores SET matricula=?,nome_completo=?,email=?,telefone=?,perfil=?,ativo=? WHERE id=?', f.matricula.trim(), f.nome_completo.trim(), f.email.trim(), f.telefone, f.perfil, f.ativo, f.id);
        if (f.senha) await d.runAsync('UPDATE servidores SET senha_hash=? WHERE id=?', await hashSenha(f.senha), f.id);
      } else {
        await d.runAsync('INSERT INTO servidores (matricula,nome_completo,email,telefone,senha_hash,perfil,ativo) VALUES (?,?,?,?,?,?,?)', f.matricula.trim(), f.nome_completo.trim(), f.email.trim(), f.telefone, await hashSenha(f.senha), f.perfil, f.ativo);
      }
      setF(null); carregar();
    } catch (e) { setErro(String(e.message).includes('UNIQUE') ? 'Matrícula já cadastrada.' : e.message); }
  };
  return (
    <Screen titulo="Servidores" onBack={onBack}>
      <Btn label="Novo servidor" icon="person-add" onPress={novo} />
      <FlatList data={lista} keyExtractor={(i) => String(i.id)} renderItem={({ item }) => (
        <TouchableOpacity style={s.row} onPress={() => { setErro(''); setF({ ...item, senha: '' }); }}>
          <View style={{ flex: 1 }}>
            <Text style={s.rowT}>{item.nome_completo}</Text>
            <Text style={s.rowS}>Matrícula {item.matricula} · {item.perfil === 'TI' ? 'Perfil TI' : 'Servidor'} · {item.ativo ? 'Ativo' : 'Inativo'}</Text>
          </View>
        </TouchableOpacity>)} />
      <Modal visible={!!f} animationType="slide" onRequestClose={() => setF(null)}>
        {f && <ScrollView style={{ padding: 20, paddingTop: 50 }}>
          <Text style={[s.tit, { color: C.verdeEscuro }]}>{f.id ? 'Editar servidor' : 'Novo servidor'}</Text>
          <Field label="Matrícula (única)" value={f.matricula} onChangeText={set('matricula')} keyboardType="number-pad" />
          <Field label="Nome completo" value={f.nome_completo} onChangeText={set('nome_completo')} />
          <Field label="E-mail" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Telefone" value={f.telefone} onChangeText={set('telefone')} keyboardType="phone-pad" />
          <Field label={f.id ? 'Nova senha (deixe em branco para manter)' : 'Senha (mín. 6 caracteres)'} value={f.senha} onChangeText={set('senha')} secureTextEntry autoCapitalize="none" />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}><Switch value={f.perfil === 'TI'} onValueChange={(v) => set('perfil')(v ? 'TI' : 'SERVIDOR')} trackColor={{ true: C.verde }} /><Text style={s.label}>  Perfil do setor de TI</Text></View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}><Switch value={!!f.ativo} onValueChange={(v) => set('ativo')(v ? 1 : 0)} trackColor={{ true: C.verde }} /><Text style={s.label}>  Ativo</Text></View>
          <Aviso>{erro}</Aviso>
          <Btn label="Salvar" icon="save" onPress={salvar} /><Btn label="Cancelar" cor="branco" onPress={() => setF(null)} />
        </ScrollView>}
      </Modal>
    </Screen>
  );
}

// ---------- Chaves + QR Code (RF03) ----------
export function Chaves({ onBack }) {
  const [lista, setLista] = useState([]); const [f, setF] = useState(null); const [erro, setErro] = useState('');
  const [qr, setQr] = useState(null); const [svg, setSvg] = useState('');
  const carregar = async () => setLista(await (await getDb()).getAllAsync('SELECT * FROM chaves ORDER BY numero'));
  useEffect(() => { carregar(); }, []);
  const salvar = async () => {
    try {
      if (!f.numero.trim() || !f.setor_laboratorio.trim()) throw new Error('Informe número e setor/laboratório.');
      const d = await getDb();
      if (f.id) await d.runAsync('UPDATE chaves SET numero=?,setor_laboratorio=?,ativo=? WHERE id=?', f.numero.trim(), f.setor_laboratorio.trim(), f.ativo, f.id);
      else await d.runAsync('INSERT INTO chaves (numero,setor_laboratorio,qr_code) VALUES (?,?,?)', f.numero.trim(), f.setor_laboratorio.trim(), novoQr(f.numero.trim()));
      setF(null); carregar();
    } catch (e) { setErro(String(e.message).includes('UNIQUE') ? 'Número de chave já cadastrado.' : e.message); }
  };
  const verQr = async (c) => { setQr(c); setSvg(await qrSvg(c.qr_code)); };
  return (
    <Screen titulo="Chaves e QR Codes" onBack={onBack}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn style={{ flex: 1 }} label="Nova chave" icon="add" onPress={() => { setErro(''); setF({ id: null, numero: '', setor_laboratorio: '', ativo: 1 }); }} />
        <Btn style={{ flex: 1 }} label="Imprimir todos os QR" icon="print" cor="branco" onPress={() => imprimirQrCodes(lista.filter((c) => c.ativo)).catch((e) => Alert.alert('Erro', e.message))} />
      </View>
      <FlatList data={lista} keyExtractor={(i) => String(i.id)} renderItem={({ item }) => (
        <View style={s.row}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => { setErro(''); setF({ ...item }); }}>
            <Text style={s.rowT}>Chave {item.numero} · {item.setor_laboratorio}</Text>
            <Text style={s.rowS}>{item.status === 'EM_USO' ? 'Em uso' : 'Disponível'} · {item.ativo ? 'Ativa' : 'Inativa'}</Text>
          </TouchableOpacity>
          <Btn label="QR" icon="qr-code" cor="branco" onPress={() => verQr(item)} />
        </View>)} />
      <Modal visible={!!f} animationType="slide" onRequestClose={() => setF(null)}>
        {f && <ScrollView style={{ padding: 20, paddingTop: 50 }}>
          <Text style={[s.tit, { color: C.verdeEscuro }]}>{f.id ? 'Editar chave' : 'Nova chave'}</Text>
          <Field label="Número (único)" value={f.numero} onChangeText={(v) => setF({ ...f, numero: v })} />
          <Field label="Setor / Laboratório" value={f.setor_laboratorio} onChangeText={(v) => setF({ ...f, setor_laboratorio: v })} />
          {f.id && <View style={{ flexDirection: 'row', alignItems: 'center' }}><Switch value={!!f.ativo} onValueChange={(v) => setF({ ...f, ativo: v ? 1 : 0 })} trackColor={{ true: C.verde }} /><Text style={s.label}>  Ativa</Text></View>}
          <Aviso>{erro}</Aviso>
          <Btn label="Salvar" icon="save" onPress={salvar} /><Btn label="Cancelar" cor="branco" onPress={() => setF(null)} />
        </ScrollView>}
      </Modal>
      <Modal visible={!!qr} transparent animationType="fade" onRequestClose={() => setQr(null)}>
        <View style={{ flex: 1, backgroundColor: '#000A', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: C.branco, borderRadius: 14, padding: 20, alignItems: 'center' }}>
            <Text style={s.rowT}>Chave {qr?.numero} · {qr?.setor_laboratorio}</Text>
            {svg ? <SvgXml xml={svg} width={260} height={260} /> : <ActivityIndicator color={C.verde} />}
            <Text style={s.rowS}>{qr?.qr_code}</Text>
            <Btn label="Fechar" onPress={() => setQr(null)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

// ---------- Histórico (RF07) ----------
export function Historico({ onBack }) {
  const [chave, setChave] = useState(''); const [servidor, setServidor] = useState('');
  const [de, setDe] = useState(''); const [ate, setAte] = useState('');
  const [rows, setRows] = useState([]); const [erro, setErro] = useState('');
  const buscar = async () => {
    try {
      const i = de ? parseDia(de) : null, f = ate ? parseDia(ate, true) : null;
      if ((de && !i) || (ate && !f)) throw new Error('Datas inválidas. Use DD/MM/AAAA.');
      setErro(''); setRows(await consultarMovimentacoes({ inicio: i?.toISOString(), fim: f?.toISOString(), chave, servidor }));
    } catch (e) { setErro(e.message); }
  };
  useEffect(() => { buscar(); }, []);
  return (
    <Screen titulo="Histórico" onBack={onBack}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Chave (nº)" value={chave} onChangeText={setChave} /></View>
        <View style={{ flex: 2 }}><Field label="Servidor (nome/matrícula)" value={servidor} onChangeText={setServidor} /></View>
        <View style={{ flex: 1 }}><Field label="De" placeholder="DD/MM/AAAA" value={de} onChangeText={setDe} /></View>
        <View style={{ flex: 1 }}><Field label="Até" placeholder="DD/MM/AAAA" value={ate} onChangeText={setAte} /></View>
      </View>
      <Aviso>{erro}</Aviso>
      <Btn label="Consultar" icon="search" onPress={buscar} />
      <FlatList data={[...rows].reverse()} keyExtractor={(m) => String(m.id)} renderItem={({ item }) => <MovRow m={item} />}
        ListEmptyComponent={<Text style={s.rowS}>Nenhuma movimentação encontrada.</Text>} />
    </Screen>
  );
}

// ---------- Relatório PDF (RF08) ----------
export function Relatorio({ onBack }) {
  const [de, setDe] = useState(''); const [ate, setAte] = useState('');
  const [erro, setErro] = useState(''); const [res, setRes] = useState(''); const [busy, setBusy] = useState(false);
  const gerar = async () => {
    setBusy(true); setErro(''); setRes('');
    try { const r = await gerarRelatorioPdf(de, ate); setRes(r.total ? `PDF gerado: ${r.total} operações (${r.ret} retiradas, ${r.dev} devoluções).` : 'PDF gerado. Nenhum registro no período.'); }
    catch (e) { setErro(e.message); } finally { setBusy(false); }
  };
  return (
    <Screen titulo="Relatório PDF" onBack={onBack}>
      <View style={{ maxWidth: 520, alignSelf: 'center', width: '100%' }}>
        <Field label="Data inicial" placeholder="DD/MM/AAAA" value={de} onChangeText={setDe} keyboardType="numbers-and-punctuation" />
        <Field label="Data final" placeholder="DD/MM/AAAA" value={ate} onChangeText={setAte} keyboardType="numbers-and-punctuation" />
        <Aviso>{erro}</Aviso><Aviso tipo="ok">{res}</Aviso>
        <Btn label={busy ? 'Gerando...' : 'Gerar e compartilhar PDF'} icon="picture-as-pdf" onPress={gerar} disabled={busy || !de || !ate} />
      </View>
    </Screen>
  );
}
