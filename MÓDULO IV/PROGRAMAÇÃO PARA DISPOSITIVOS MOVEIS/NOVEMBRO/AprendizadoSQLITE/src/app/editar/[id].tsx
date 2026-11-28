import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, TextInput, Pressable, Alert, Platform, StyleSheet } from 'react-native';
import { buscarAluno, editarAluno, removerAluno } from '../database/alunos';

export default function Editar() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const [nome, setNome] = useState('');
	const [matricula, setMatricula] = useState('');
	const [curso, setCurso] = useState('');

	useEffect(() => {
		if (!id) return;

		buscarAluno(Number(id))
			.then(aluno => {
				if (!aluno) {
					Alert.alert('Erro', 'Aluno não encontrado.');
					return;
				}
				setNome(aluno.nome);
				setMatricula(aluno.matricula);
				setCurso(aluno.curso);
			})
			.catch(() => Alert.alert('Erro', 'Falha ao consultar aluno.'));
	}, [id]);

	async function salvar() {
		if (!id || !nome.trim() || !matricula.trim() || !curso.trim()) {
			Alert.alert('Atenção', 'Preencha todos os campos.');
			return;
		}

		try {
			await editarAluno(Number(id), nome.trim(), matricula.trim(), curso.trim());
			Alert.alert('Sucesso', 'Dados atualizados!');
			router.replace('/alunos');
		} catch {
			Alert.alert('Erro', 'Não foi possível atualizar. Verifique a matrícula.');
		}
	}

	async function excluirAluno() {
		try {
			await removerAluno(Number(id));
			router.replace('/alunos');
		} catch {
			if (Platform.OS === 'web') window.alert('Não foi possível excluir o aluno.');
			else Alert.alert('Erro', 'Não foi possível excluir o aluno.');
		}
	}

	function excluir() {
		if (!id) return;
		if (Platform.OS === 'web') {
			if (window.confirm('Deseja excluir este registro?')) void excluirAluno();
			return;
		}
		Alert.alert('Excluir aluno', 'Deseja excluir este registro?', [
			{ text: 'Cancelar', style: 'cancel' },
			{
				text: 'Excluir',
				style: 'destructive',
				onPress: () => { void excluirAluno(); },
			},
		]);
	}

	return (
		<View style={s.container}>
			<Text style={s.titulo}>Editar aluno</Text>
			<Text>Nome</Text>
			<TextInput style={s.campo} value={nome} onChangeText={setNome} />
			<Text>Matrícula</Text>
			<TextInput style={s.campo} value={matricula} onChangeText={setMatricula} />
			<Text>Curso</Text>
			<TextInput style={s.campo} value={curso} onChangeText={setCurso} />
			<Pressable style={s.botao} onPress={salvar}>
				<Text style={s.texto}>Atualizar</Text>
			</Pressable>
			<Pressable style={s.botaoExcluir} onPress={excluir}>
				<Text style={s.texto}>Excluir aluno</Text>
			</Pressable>
		</View>
	);
}

const s = StyleSheet.create({
	container: { flex: 1, padding: 24, gap: 12, backgroundColor: '#f4f6f9' },
	titulo: { fontSize: 26, fontWeight: 'bold', color: '#1e3a8a' },
	campo: {
		borderWidth: 1,
		borderColor: '#cbd5e1',
		padding: 12,
		borderRadius: 8,
		backgroundColor: '#fff',
	},
	botao: { backgroundColor: '#2563eb', padding: 16, borderRadius: 10, marginTop: 12 },
	botaoExcluir: { backgroundColor: '#dc2626', padding: 16, borderRadius: 10 },
	texto: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
});