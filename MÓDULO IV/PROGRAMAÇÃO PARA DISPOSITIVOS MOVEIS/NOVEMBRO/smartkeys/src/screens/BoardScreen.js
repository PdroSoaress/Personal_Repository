import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Aviso } from '../components/ui';
import { listarChaves } from '../services/keys';
import { C } from '../theme';

export default function BoardScreen({ mensagem, onSelect, onAdmin }) {
  const [busca, setBusca] = useState('');
  const [chaves, setChaves] = useState([]);
  const [msg, setMsg] = useState(mensagem);
  useEffect(() => { listarChaves(busca).then(setChaves); }, [busca]);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 6000); return () => clearTimeout(t); } }, [msg]);

  const admin = (
    <TouchableOpacity onPress={onAdmin} style={st.admin} accessibilityLabel="Área administrativa">
      <MaterialIcons name="admin-panel-settings" size={30} color={C.verdeEscuro} />
      <Text style={st.adminTxt}>TI</Text>
    </TouchableOpacity>
  );
  return (
    <Screen titulo="SmartKeys · Controle de Chaves" right={admin}>
      <Aviso tipo="ok">{msg}</Aviso>
      <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar por número, setor ou responsável" placeholderTextColor="#777" style={st.busca} />
      <FlatList data={chaves} numColumns={2} keyExtractor={(c) => String(c.id)} contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={<Text style={st.vazio}>Nenhuma chave encontrada.</Text>}
        renderItem={({ item: c }) => {
          const uso = c.status === 'EM_USO';
          return (
            <TouchableOpacity activeOpacity={0.8} onPress={() => onSelect(c, uso ? 'DEVOLUCAO' : 'RETIRADA')}
              style={[st.card, { borderColor: uso ? C.vermelho : C.verde }]}>
              <Text style={st.num}>{c.numero}</Text>
              <Text style={st.setor}>{c.setor_laboratorio}</Text>
              <View style={[st.badge, { backgroundColor: uso ? C.vermelho : C.verde }]}>
                <MaterialIcons name={uso ? 'lock' : 'check-circle'} size={24} color={C.branco} />
                <Text style={st.badgeTxt}>{uso ? 'Em uso' : 'Disponível'}</Text>
              </View>
              <Text style={st.resp}>{uso ? `Responsável: ${c.resp_nome}` : 'Responsável: —'}</Text>
            </TouchableOpacity>
          );
        }} />
    </Screen>
  );
}

const st = StyleSheet.create({
  busca: { borderWidth: 2, borderColor: C.borda, borderRadius: 10, fontSize: 20, padding: 12, marginBottom: 12, color: C.preto },
  card: { flex: 1, margin: 6, padding: 16, borderWidth: 3, borderRadius: 14, backgroundColor: C.branco, minHeight: 170 },
  num: { fontSize: 40, fontWeight: '900', color: C.preto },
  setor: { fontSize: 20, color: C.preto, marginBottom: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeTxt: { color: C.branco, fontSize: 20, fontWeight: '800', marginLeft: 6 },
  resp: { fontSize: 17, color: C.texto2, marginTop: 8 },
  vazio: { fontSize: 20, textAlign: 'center', marginTop: 40, color: C.texto2 },
  admin: { backgroundColor: C.branco, borderRadius: 10, padding: 8, alignItems: 'center', minWidth: 64 },
  adminTxt: { color: C.verdeEscuro, fontWeight: '800' },
});
