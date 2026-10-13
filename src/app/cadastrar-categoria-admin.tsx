import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CadastrarCategoriaScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');

  return (
    <SafeAreaView>
      <View>
        <TouchableOpacity onPress={() => router.back() as any}>
          <Text>⏻</Text>
        </TouchableOpacity>
        <Text>Avisa Aí</Text>
      </View>

      <ScrollView>
        <Text>Cadastrar categoria</Text>
        
        <View>
          <Text>Nome:</Text>
          <TextInput 
            value={nome} 
            onChangeText={setNome} 
            placeholder="Digite o nome" 
          />

          <Text>Descrição:</Text>
          <TextInput 
            value={descricao} 
            onChangeText={setDescricao} 
            placeholder="Digite a descrição" 
            multiline 
          />

          <Text>Status:</Text>
          <TextInput value="ATIVO" editable={false} />
        </View>

        <TouchableOpacity onPress={() => alert('Categoria cadastrada!')}>
          <Text>Cadastrar Categoria</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back() as any}>
          <Text>Voltar para a tela anterior</Text>
        </TouchableOpacity>
      </ScrollView>

      <View>
        <TouchableOpacity onPress={() => router.push('/perfil' as any)}>
          <Text>👤</Text>
          <Text>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/listar-ocorrencias-admin' as any)}>
          <Text>📋</Text>
          <Text>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/listar-categorias-admin' as any)}>
          <Text>🗂️</Text>
          <Text>Categorias</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}