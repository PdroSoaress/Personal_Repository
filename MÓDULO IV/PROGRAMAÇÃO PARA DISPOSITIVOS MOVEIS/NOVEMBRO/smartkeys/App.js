import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { initDb } from './src/db/database';
import BoardScreen from './src/screens/BoardScreen';
import OperationScreen from './src/screens/OperationScreen';
import { AdminLogin, AdminHome, Servidores, Chaves, Historico, Relatorio } from './src/screens/AdminScreens';
import { C } from './src/theme';

export default function App() {
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState('');
  const [tela, setTela] = useState({ nome: 'quadro', msg: '' });
  const [admin, setAdmin] = useState(null); // sessão de TI (apenas em memória)

  useEffect(() => { initDb().then(() => setPronto(true)).catch((e) => setErro(e.message)); }, []);

  if (erro) return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}><Text style={{ color: C.vermelho, fontSize: 20 }}>Erro ao iniciar o banco: {erro}</Text></View>;
  if (!pronto) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={C.verde} /></View>;

  const quadro = (msg = '') => setTela({ nome: 'quadro', msg });
  const sair = () => { setAdmin(null); quadro(); }; // limpa credenciais e volta ao quadro
  const adm = (nome) => setTela({ nome });
  let v;
  switch (tela.nome) {
    case 'operacao': v = <OperationScreen key={tela.chave.id} chave={tela.chave} tipo={tela.tipo} onDone={quadro} onCancel={() => quadro()} />; break;
    case 'login': v = <AdminLogin onBack={() => quadro()} onOk={(u) => { setAdmin(u); adm('admin'); }} />; break;
    case 'admin': v = admin ? <AdminHome user={admin} go={adm} onSair={sair} /> : null; break;
    case 'servidores': v = admin ? <Servidores onBack={() => adm('admin')} /> : null; break;
    case 'chaves': v = admin ? <Chaves onBack={() => adm('admin')} /> : null; break;
    case 'historico': v = admin ? <Historico onBack={() => adm('admin')} /> : null; break;
    case 'relatorio': v = admin ? <Relatorio onBack={() => adm('admin')} /> : null; break;
    default: v = <BoardScreen mensagem={tela.msg} onSelect={(chave, tipo) => setTela({ nome: 'operacao', chave, tipo })} onAdmin={() => adm('login')} />;
  }
  return <View style={{ flex: 1 }}><StatusBar style="light" />{v}</View>;
}
