import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditarCategoriaScreen() {
  const router = useRouter();
  const [codigo, setCodigo] = useState('1');
  const [nome, setNome] = useState('Buraco');
  const [descricao, setDescricao] = useState('Categoria usada para buracos em ruas, calçadas, locais públicos');
  const [status, setStatus] = useState('ATIVO');

  return (
    <SafeAreaView>
      <View>
        <TouchableOpacity onPress={() => router.back() as any}>
          <Text>⏻</Text>
        </TouchableOpacity>
        <Text>Avisa Aí</Text>
      </View>

      <ScrollView>
        <Text>✏️ Editar categoria</Text>
        
        <View>
          <Text>Código:</Text>
          <TextInput value={codigo} onChangeText={setCodigo} />

          <Text>Nome:</Text>
          <TextInput value={nome} onChangeText={setNome} />

          <Text>Descrição:</Text>
          <TextInput value={descricao} onChangeText={setDescricao} multiline />

          <Text>Data Cadastro:</Text>
          <TextInput value="23/05/2025" editable={false} />

          <Text>Status:</Text>
          <TextInput value={status} onChangeText={setStatus} />
        </View>

        <TouchableOpacity onPress={() => alert('Categoria editada!')}>
          <Text>Editar Categoria</Text>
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