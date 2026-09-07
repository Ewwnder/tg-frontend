import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TelaGeralScreen(){
    const router = useRouter();

    return (
        <SafeAreaView>
            <View>
                <TouchableOpacity>
                    <Text>⏻</Text>
                </TouchableOpacity>
            </View>

            <View>
                <Text>[MAPA]</Text>
                <TouchableOpacity>
                    <Text>+ Registrar Ocorrência</Text>
                </TouchableOpacity>
            </View>

            <View>
                <TouchableOpacity>
                    <Text>👤</Text>
                    <Text>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                    <Text>📋</Text>
                    <Text>Ocorrências</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                    <Text>🔔</Text>
                    <Text></Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}