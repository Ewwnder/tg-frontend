import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TelaPerfilScreen() {
    const router = useRouter();

    return (
        <SafeAreaView>
            <View>
                <TouchableOpacity>
                    <Text>⏻</Text>
                </TouchableOpacity>
                <Text>Avisa Aí</Text>
            </View>

            <ScrollView>
                <Text>👤 Meu Perfil</Text>

                <View>
                    <View>
                        <Text>📷</Text>
                    </View>
                    <Text>Nicolas</Text>
                    <Text>teste.nicolas@nicolas.com</Text>
                </View>

                <View>
                    <View>
                        <Text>Telefone:</Text>
                        <Text>(11) 11111-1111</Text>
                    </View>

                    <View>
                        <Text>CPF:</Text>
                        <Text>000.000.000-00</Text>
                    </View>
                </View>

                <TouchableOpacity onPress={() => alert('Tela em breve!')}>
                    <Text>Alterar Dados</Text>
                </TouchableOpacity>
            </ScrollView>

            <View>
                <TouchableOpacity onPress={() => router.push('/perfil')}>
                    <Text>👤</Text>
                    <Text>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/tela-geral')}>
                    <Text>🗺️</Text>
                    <Text>Mapa</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => alert('Tela em breve!')}>
                    <Text>🔔</Text>
                    <Text>Notificações</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}