import { router } from 'expo-router';
import { View, Text, Pressable, StyleSheet } from 'react-native';
export default function Inicio() {
return <View style={s.container}>
<Text style={s.titulo}>Escola SQLite</Text>
<Text style={s.subtitulo}>Cadastro local de alunos</Text>
<Pressable style={s.botao} onPress={() => router.push('/cadastro')}><Text
style={s.texto}>Cadastrar aluno</Text></Pressable>
<Pressable style={s.botao} onPress={() => router.push('/alunos')}><Text
style={s.texto}>Listar alunos</Text></Pressable>
</View>;
}
const s = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', padding:
24, gap: 16, backgroundColor: '#f4f6f9' }, titulo: { fontSize: 30, fontWeight: 'bold',
color: '#1e3a8a', textAlign: 'center' }, subtitulo: { textAlign: 'center', fontSize: 17
}, botao: { backgroundColor: '#2563eb', padding: 16, borderRadius: 10 }, texto: {
color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 17 } });