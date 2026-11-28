import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { View, Text, FlatList, Pressable, Alert, Platform, StyleSheet } from 'react-native';
import { Aluno, listarAlunos, removerAluno } from './database/alunos';
export default function Alunos() {
const [alunos, setAlunos] = useState<Aluno[]>([]);
const carregar = useCallback(async () => {
try { setAlunos(await listarAlunos()); }
catch { Alert.alert('Erro', 'Falha ao carregar alunos.'); }
}, []);
useFocusEffect(useCallback(() => { void carregar(); }, [carregar]));
async function excluirAluno(id: number) {
try { await removerAluno(id); await carregar(); }
catch {
if (Platform.OS === 'web') window.alert('Não foi possível excluir.');
else Alert.alert('Erro', 'Não foi possível excluir.');
}
}
function confirmarExclusao(id: number) {
if (Platform.OS === 'web') {
if (window.confirm('Deseja excluir este registro?')) void excluirAluno(id);
return;
}
Alert.alert('Excluir aluno', 'Deseja excluir este registro?', [
{ text: 'Cancelar', style: 'cancel' },
{ text: 'Excluir', style: 'destructive', onPress: () => { void excluirAluno(id); } }
]);
}
return <View style={s.container}>
<Text style={s.titulo}>Alunos cadastrados</Text>
<Pressable style={s.botao} onPress={() => router.push('/cadastro')}><Text
style={s.texto}>+ Novo aluno</Text></Pressable>
<FlatList data={alunos} keyExtractor={item => String(item.id)}
ListEmptyComponent={<Text>Nenhum aluno cadastrado.</Text>}
renderItem={({ item }) => <View style={s.card}>
<Text style={s.nome}>{item.nome}</Text>
<Text>Matrícula: {item.matricula}</Text><Text>Curso: {item.curso}</Text>
<View style={s.acoes}>
<Pressable onPress={() => router.push({ pathname: '/editar/[id]', params: {
id: String(item.id) } })}><Text style={s.link}>Editar</Text></Pressable>
<Pressable onPress={() => confirmarExclusao(item.id)}><Text
style={s.excluir}>Excluir</Text></Pressable>
</View>
</View>} />
</View>;
}
const s = StyleSheet.create({ container: { flex: 1, padding: 20, gap: 12,
backgroundColor: '#f4f6f9' }, titulo: { fontSize: 25, fontWeight: 'bold', color:
'#1e3a8a' }, botao: { backgroundColor: '#2563eb', padding: 14, borderRadius: 9 },
texto: { color: '#fff', textAlign: 'center', fontWeight: 'bold' }, card: {
backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 10 }, nome: {
fontSize: 18, fontWeight: 'bold' }, acoes: { flexDirection: 'row', gap: 24, marginTop:
12 }, link: { color: '#2563eb', fontWeight: 'bold' }, excluir: { color: '#dc2626',
fontWeight: 'bold' } });