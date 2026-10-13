import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CategoriasScreen() {
  const router = useRouter();

  return (
    <SafeAreaView>
      <View>
        <TouchableOpacity onPress={() => router.back() as any}>
          <Text>⏻</Text>
        </TouchableOpacity>
        <Text>Avisa Aí</Text>
      </View>

      <ScrollView>
        <Text>Categorias</Text>

        <TouchableOpacity onPress={() => router.push('/cadastrar-categoria' as any)}>
          <Text>+ Nova categoria</Text>
        </TouchableOpacity>

        <View>
          <Text>Código da Categoria: 1</Text>
          <Text>Nome: Buraco</Text>
          <Text>Data de cadastro: 22/04/2025</Text>
          <Text>Status: ATIVO</Text>
          <Text>Descrição: Categoria usada para buracos em ruas, calçadas, locais públicos</Text>
          <TouchableOpacity onPress={() => router.push('/editar-categoria' as any)}>
            <Text>✏️ Editar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View>
        <TouchableOpacity onPress={() => router.push('/perfil' as any)}>
          <Text>👤</Text>
          <Text>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/listar-ocorrencias' as any)}>
          <Text>📋</Text>
          <Text>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/categorias' as any)}>
          <Text>🗂️</Text>
          <Text>Categorias</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}