import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Screen, Btn, Field, Aviso } from '../components/ui';
import { executarOperacao } from '../services/keys';
import { C } from '../theme';

// Fluxo: (1) ler QR e validar -> (2) matrícula/senha -> (3) confirmação e retorno automático ao quadro
export default function OperationScreen({ chave, tipo, onDone, onCancel }) {
  const [perm, pedir] = useCameraPermissions();
  const [etapa, setEtapa] = useState('qr');
  const [erro, setErro] = useState('');
  const [mat, setMat] = useState('');
  const [senha, setSenha] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const qr = useRef('');
  const ret = tipo === 'RETIRADA';

  useEffect(() => { // retorno automático ao quadro por inatividade
    if (etapa === 'ok') return;
    const t = setTimeout(onCancel, 120000);
    return () => clearTimeout(t);
  }, [etapa, mat, senha]);

  const onScan = ({ data }) => {
    if (lock.current || etapa !== 'qr') return;
    lock.current = true;
    if (data === chave.qr_code) { qr.current = data; setErro(''); setEtapa('cred'); }
    else { setErro(`QR Code não corresponde à chave ${chave.numero}. Operação bloqueada.`); setTimeout(() => { lock.current = false; }, 2000); }
  };

  const confirmar = async () => {
    setBusy(true); setErro('');
    try {
      const srv = await executarOperacao(tipo, { chaveId: chave.id, qrLido: qr.current, matricula: mat, senha });
      setMat(''); setSenha(''); setEtapa('ok');
      setTimeout(() => onDone(`${ret ? 'Retirada' : 'Devolução'} da chave ${chave.numero} registrada por ${srv.nome_completo}.`), 2500);
    } catch (e) { setErro(e.message); setSenha(''); } finally { setBusy(false); }
  };

  return (
    <Screen titulo={`${ret ? 'Retirada' : 'Devolução'} · Chave ${chave.numero}`} onBack={etapa === 'ok' ? null : onCancel}>
      <Text style={st.info}>{chave.setor_laboratorio}{!ret ? `  ·  Retirada por ${chave.resp_nome}` : ''}</Text>
      {etapa === 'qr' && (
        !perm ? null : !perm.granted ? (
          <View><Aviso>A câmera é necessária para ler o QR Code.</Aviso><Btn label="Permitir câmera" icon="photo-camera" onPress={pedir} /></View>
        ) : (
          <View style={{ flex: 1 }}>
            <Text style={st.passo}>Passo 1: aponte a câmera para o QR Code físico da chave {chave.numero}</Text>
            <CameraView style={st.cam} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScan} />
            <Aviso>{erro}</Aviso>
            <Btn label="Cancelar" cor="branco" onPress={onCancel} />
          </View>
        )
      )}
      {etapa === 'cred' && (
        <View style={{ maxWidth: 520, alignSelf: 'center', width: '100%' }}>
          <Aviso tipo="ok">QR Code conferido com sucesso.</Aviso>
          <Text style={st.passo}>Passo 2: {ret ? 'identifique quem retira a chave' : 'identifique quem devolve a chave'}</Text>
          <Field label="Matrícula" value={mat} onChangeText={setMat} keyboardType="number-pad" autoFocus />
          <Field label="Senha" value={senha} onChangeText={setSenha} secureTextEntry keyboardType="default" autoCapitalize="none" />
          <Aviso>{erro}</Aviso>
          <Btn label={busy ? 'Aguarde...' : `Confirmar ${ret ? 'retirada' : 'devolução'}`} icon="check" onPress={confirmar} disabled={busy || !mat || !senha} />
          <Btn label="Cancelar" cor="branco" onPress={onCancel} />
        </View>
      )}
      {etapa === 'ok' && <Aviso tipo="ok">{`${ret ? 'Retirada' : 'Devolução'} registrada com sucesso. Voltando ao quadro...`}</Aviso>}
    </Screen>
  );
}
const st = StyleSheet.create({
  info: { fontSize: 20, fontWeight: '700', color: C.preto, marginBottom: 8 },
  passo: { fontSize: 20, color: C.preto, marginBottom: 10 },
  cam: { flex: 1, borderRadius: 12, overflow: 'hidden', minHeight: 280 },
});
