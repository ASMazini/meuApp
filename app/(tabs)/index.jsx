import { useRouter } from 'expo-router'; // Adicione isso no topo
import { useState, useEffect } from 'react';
import { View, TextInput, Button, FlatList, Text, TouchableOpacity } from 'react-native';


export default function Index() {
  const router = useRouter();
  const [tarefas, setTarefas] = useState([]);
  const [texto, setTexto] = useState('');
  const [idEmEdicao, setIdEmEdicao] = useState(null); // Novo: Controla se estamos editando
  
  const API = 'https://backend-tarefas-yy7e.onrender.com/tarefas';

  async function carregar() { 
    try {
      const res = await fetch(API);
      const data = await res.json();
      setTarefas(data);
    } catch (error) {
      console.log("Erro ao carregar:", error);
    }
  }

  async function salvar() { 
    if(!texto) return;

    if (idEmEdicao) {
      // --- LÓGICA DE EDITAR (PUT) ---
      await fetch(`${API}/${idEmEdicao}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ titulo: texto })
      });
      setIdEmEdicao(null); // Limpa o modo edição
    } else {
      // --- LÓGICA DE ADICIONAR (POST) ---
      await fetch(API, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ titulo: texto })
      });
    }

    setTexto('');
    carregar();
  }

  // Preenche o campo de texto com o título da tarefa para editar
  function prepararEdicao(tarefa) {
    setTexto(tarefa.titulo);
    setIdEmEdicao(tarefa._id);
  }

  async function deletar(id) { 
    await fetch(`${API}/${id}`, {method: 'DELETE'});
    carregar();
  }

  async function alternarStatus(tarefa) {
    await fetch(`${API}/${tarefa._id}`, {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ concluida: !tarefa.concluida })
    });
    carregar();
  }

  useEffect(() => { carregar() }, []);

  return (
    <View style={{marginTop: 50, padding:20, flex: 1}}>
      <TextInput 
        value={texto} 
        onChangeText={setTexto} 
        placeholder="Digite a tarefa"
        style={{borderWidth:1, padding:10, marginBottom:10}}
      />
      
      {/* O botão muda de cor e nome dependendo do modo */}
      <Button 
        title={idEmEdicao ? "Salvar Alteração" : "Adicionar Tarefa"} 
        onPress={salvar} 
        color={idEmEdicao ? "#673ab7" : "#2196f3"}
      />

      {idEmEdicao && (
        <TouchableOpacity onPress={() => {setIdEmEdicao(null); setTexto('');}}>
          <Text style={{textAlign: 'center', color: 'red', marginTop: 10}}>Cancelar Edição</Text>
        </TouchableOpacity>
      )}
      
      <FlatList 
        data={tarefas} 
        keyExtractor={item => item._id}
        renderItem={({item}) => (
          <View style={{padding:10, marginVertical:5, backgroundColor: item.concluida ? '#c8e6c9' : '#ddd'}}> 
            <TouchableOpacity onPress={() => router.push(`/detalhes/${item._id}`)}>
                <Text style={{ fontSize: 18, textDecorationLine: item.concluida ? 'line-through' : 'none', marginBottom: 10 }}>
                 {item.titulo} 
                 </Text>
            </TouchableOpacity>
            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <Button 
                title={item.concluida ? "Desmarcar" : "Concluir"} 
                color={item.concluida ? "#ff9800" : "#4caf50"}
                onPress={() => alternarStatus(item)} 
              />
              {/* Botão de Editar adicionado aqui */}
              <Button title="Editar" color="#2196f3" onPress={() => prepararEdicao(item)} />
              <Button title="Deletar" color="#f44336" onPress={() => deletar(item._id)} />
            </View>
          </View>
        )} 
      />
    </View>
  );
}