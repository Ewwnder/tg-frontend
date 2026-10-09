import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificacoesScreen() {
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
                <Text>🔔 Notificações</Text>

                <View>
                    <Text>Sua ocorrência foi registrada com sucesso!</Text>
                    <Text>Há 2 horas</Text>
                </View>

                <View>
                    <Text>O status da ocorrência "Buraco na Rua" foi alterado para Em Análise.</Text>
                    <Text>Ontem</Text>
                </View>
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

                <TouchableOpacity onPress={() => router.push('/notificacoes' as any)}>
                    <Text>🔔</Text>
                    <Text>Notificações</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}