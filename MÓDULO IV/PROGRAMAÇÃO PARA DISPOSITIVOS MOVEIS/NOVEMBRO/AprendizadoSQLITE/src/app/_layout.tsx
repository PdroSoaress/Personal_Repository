import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { iniciarBanco } from './database/alunos';
export default function Layout() {
const [pronto, setPronto] = useState(false);
const [erro, setErro] = useState('');
useEffect(() => {
iniciarBanco().then(() => setPronto(true)).catch(e => setErro(String(e)));
}, []);
if (erro) return <View style={{ padding: 24 }}><Text>Erro: {erro}</Text></View>;
if (!pronto) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
return <Stack screenOptions={{ headerStyle: { backgroundColor: '#2563eb' },
headerTintColor: '#fff' }} />;
}