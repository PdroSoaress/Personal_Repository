import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, StatusBar } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { C } from '../theme';
import { fmt } from '../services/utils';

export function Screen({ titulo, onBack, right, children }) {
  return (
    <View style={s.flex}>
      <View style={s.header}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={s.back} accessibilityLabel="Voltar">
            <MaterialIcons name="arrow-back" size={34} color={C.branco} />
          </TouchableOpacity>
        )}
        <View style={s.flex}>
          <Text style={s.inst}>IFPI - Campus Pedro II</Text>
          <Text style={s.tit}>{titulo}</Text>
        </View>
        {right}
      </View>
      <View style={s.body}>{children}</View>
    </View>
  );
}

export function Btn({ label, onPress, cor = 'verde', icon, disabled, style }) {
  const bg = cor === 'vermelho' ? C.vermelho : cor === 'branco' ? C.branco : C.verde;
  const fg = cor === 'branco' ? C.verdeEscuro : C.branco;
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} activeOpacity={0.8}
      style={[s.btn, { backgroundColor: bg, borderColor: cor === 'branco' ? C.verde : bg, opacity: disabled ? 0.5 : 1 }, style]}>
      {icon && <MaterialIcons name={icon} size={26} color={fg} style={{ marginRight: 8 }} />}
      <Text style={[s.btnTxt, { color: fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#777" style={s.input} {...props} />
    </View>
  );
}

export function Aviso({ tipo = 'erro', children }) {
  if (!children) return null;
  const ok = tipo === 'ok';
  return (
    <View style={[s.aviso, { borderColor: ok ? C.verde : C.vermelho, backgroundColor: ok ? '#E8F5EA' : '#FBE9EA' }]}>
      <MaterialIcons name={ok ? 'check-circle' : 'error'} size={28} color={ok ? C.verdeEscuro : C.vermelho} />
      <Text style={[s.avisoTxt, { color: ok ? C.verdeEscuro : C.vermelho }]}>{children}</Text>
    </View>
  );
}

export function MovRow({ m }) {
  const dev = m.tipo === 'DEVOLUCAO';
  return (
    <View style={s.row}>
      <MaterialIcons name={dev ? 'assignment-return' : 'vpn-key'} size={30} color={dev ? C.vermelho : C.verdeEscuro} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.rowT}>{dev ? 'DEVOLUÇÃO' : 'RETIRADA'} · Chave {m.numero} · {m.setor_laboratorio}</Text>
        <Text style={s.rowS}>{fmt(m.data_hora)} · {m.exec_nome} ({m.exec_mat})</Text>
        {dev && <Text style={s.rowS}>Retirada por: {m.ret_nome} ({m.ret_mat})</Text>}
      </View>
    </View>
  );
}

export const s = StyleSheet.create({
  flex: { flex: 1 },
  header: { backgroundColor: C.verde, flexDirection: 'row', alignItems: 'center', paddingTop: (StatusBar.currentHeight || 24) + 8, paddingBottom: 12, paddingHorizontal: 16 },
  back: { marginRight: 12, padding: 4 },
  inst: { color: C.branco, fontSize: 16, fontWeight: '600' },
  tit: { color: C.branco, fontSize: 26, fontWeight: '800' },
  body: { flex: 1, backgroundColor: C.branco, padding: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 56, paddingHorizontal: 20, borderRadius: 10, borderWidth: 2, marginVertical: 6 },
  btnTxt: { fontSize: 20, fontWeight: '700' },
  label: { fontSize: 16, fontWeight: '700', color: C.preto, marginBottom: 4 },
  input: { borderWidth: 2, borderColor: C.borda, borderRadius: 10, fontSize: 20, padding: 12, color: C.preto, backgroundColor: C.branco },
  aviso: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: 10, padding: 12, marginVertical: 8 },
  avisoTxt: { flex: 1, fontSize: 18, fontWeight: '700', marginLeft: 10 },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.borda, paddingVertical: 10 },
  rowT: { fontSize: 18, fontWeight: '700', color: C.preto },
  rowS: { fontSize: 15, color: C.texto2 },
});
