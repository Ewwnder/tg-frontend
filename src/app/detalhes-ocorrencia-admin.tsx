import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetalhesOcorrenciaAdminScreen() {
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
        <Text>ℹ️ Detalhes da Ocorrência</Text>

        <View>
          <Text>Código: #01246</Text>
          <Text>Categoria: Buraco</Text>
          <Text>Data de Envio: 11/04/2025, 11:39</Text>
          <Text>Status: Pendente</Text>
          <TouchableOpacity onPress={() => alert('Abrir modal de atualização')}>
            <Text>Atualizar</Text>
          </TouchableOpacity>
          <Text>Rua: Avenida Tiradentes</Text>
          <Text>Latitude: -23.290938 | Longitude: -47.298299</Text>
        </View>

        <View>
          <Text>Foto da Ocorrência:</Text>
          <View>
            <Text>[Imagem da Ocorrência]</Text>
          </View>
        </View>

        <View>
          <Text>Avaliações dos cidadãos</Text>
          <View>
            <Text>👍 Resolvido: 2</Text>
            <Text>👎 Ainda não: 327</Text>
          </View>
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