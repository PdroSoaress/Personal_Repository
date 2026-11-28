import { useState } from 'react';
import { router } from 'expo-router';
import { View, Text, TextInput, Pressable, Alert, StyleSheet } from 'react-native';
import { adicionarAluno } from './database/alunos';
export default function Cadastro() {
const [nome, setNome] = useState('');
const [matricula, setMatricula] = useState('');
const [curso, setCurso] = useState('');
async function salvar() {
if (!nome.trim() || !matricula.trim() || !curso.trim()) {
Alert.alert('Atenção', 'Preencha todos os campos.'); return;
}
try {
await adicionarAluno(nome.trim(), matricula.trim(), curso.trim());
Alert.alert('Sucesso', 'Aluno cadastrado!');
router.replace('/alunos');
} catch {
Alert.alert('Erro', 'Não foi possível salvar. Verifique se a matrícula já existe.');
}
}
return <View style={s.container}>
<Text style={s.titulo}>Novo aluno</Text>
<Text>Nome</Text><TextInput style={s.campo} placeholder="Nome completo"
value={nome} onChangeText={setNome} />
<Text>Matrícula</Text><TextInput style={s.campo} placeholder="Ex.: 2026001"
value={matricula} onChangeText={setMatricula} />
<Text>Curso</Text><TextInput style={s.campo} placeholder="Ex.: Informática"
value={curso} onChangeText={setCurso} />
<Pressable style={s.botao} onPress={salvar}><Text
style={s.texto}>Salvar</Text></Pressable>
</View>;

}
const s = StyleSheet.create({ container: { flex: 1, padding: 24, gap: 12,
backgroundColor: '#f4f6f9' }, titulo: { fontSize: 26, fontWeight: 'bold', color:
'#1e3a8a' }, campo: { borderWidth: 1, borderColor: '#cbd5e1', padding: 12,
borderRadius: 8, backgroundColor: '#fff' }, botao: { backgroundColor: '#2563eb',
padding: 16, borderRadius: 10, marginTop: 12 }, texto: { color: '#fff', textAlign:
'center', fontWeight: 'bold' } });