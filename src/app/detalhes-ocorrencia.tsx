import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetalhesOcorrenciaScreen() {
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
                <Text>🔍 Detalhes da Ocorrência</Text>

                <View>
                    <Text>Categoria:</Text>
                    <Text>Buraco na Rua</Text>
                </View>

                <View>
                    <Text>Endereço:</Text>
                    <Text>Avenida Tiradentes, 1000</Text>
                </View>

                <View>
                    <Text>Coordenadas:</Text>
                    <Text>Lat: -23.290938 | Long: -47.298299</Text>
                </View>

                <View>
                    <Text>📸 [Foto da Ocorrência]</Text>
                </View>

                <TouchableOpacity onPress={() => router.back() as any}>
                    <Text>Voltar</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}