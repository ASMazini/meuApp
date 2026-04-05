import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useState, useEffect } from 'react';

export default function Detalhes() {
  const { id } = useLocalSearchParams(); // Pega o ID da URL
  const [tarefa, setTarefa] = useState(null);
  const router = useRouter();

  const API = `https://backend-tarefas-yy7e.onrender.com/tarefas/${id}`;

  useEffect(() => {
    fetch(API)
      .then(res => res.json())
      .then(data => setTarefa(data))
      .catch(err => console.log(err));
  }, [id]);

  if (!tarefa) return <View style={s.container}><Text>Carregando...</Text></View>;

  return (
    <View style={s.container}>
      <Text style={s.label}>ID da Tarefa:</Text>
      <Text style={s.valor}>{id}</Text>

      <Text style={s.label}>Título:</Text>
      <Text style={s.valor}>{tarefa.titulo}</Text>

      <Text style={s.label}>Status:</Text>
      <Text style={[s.valor, { color: tarefa.concluida ? 'green' : 'red' }]}>
        {tarefa.concluida ? "Concluída ✅" : "Pendente ⏳"}
      </Text>

      <Button title="Voltar" onPress={() => router.back()} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 40, justifyContent: 'center' },
  label: { fontWeight: 'bold', fontSize: 16, marginTop: 20 },
  valor: { fontSize: 20, marginBottom: 10 }
});