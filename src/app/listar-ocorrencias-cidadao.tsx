import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ListarOcorrenciasScreen() {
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
                <Text>📋 Lista de  Ocorrências</Text>

                <TouchableOpacity onPress={() => router.push('/detalhes-ocorrencia' as any)}>
                    <View>
                        <Text>Buraco na Rua</Text>
                        <Text>Avenida Tiradentes, 1000</Text>
                        <Text>Status: Pendente</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/detalhes-ocorrencia' as any)}>
                    <View>
                        <Text>Iluminação Apagada</Text>
                        <Text>Rua XV de Novembro, 45</Text>
                        <Text>Status: Resolvido</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>

            <View>
                <TouchableOpacity onPress={() => router.push('/perfil' as any)}>
                    <Text>👤</Text>
                    <Text>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/tela-geral' as any)}>
                    <Text>🗺️</Text>
                    <Text>Mapa</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => alert('Tela de notificações em breve!')}>
                    <Text>🔔</Text>
                    <Text>Notificações</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}