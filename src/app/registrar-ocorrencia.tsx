import { useRouter } from "expo-router";
import { useState } from "react";
import { TouchableOpacity, View, Text, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegistrarOcorrenciaScreen() {
    const router = useRouter();
    const [categoria, setCategoria] = useState('');
    const [latitude, setLatitude] = useState('-23.290938');
    const [longitude, setLongitude] = useState('-47.298299');
    const [logradouro, setLogradouro] = useState('Avenida Tiradentes');

    return (
        <SafeAreaView>
            <View>
                <TouchableOpacity>
                    <Text>⏻</Text>
                </TouchableOpacity>
                <Text>Avisa Aí</Text>
            </View>

            <ScrollView>
                <Text>➕ Registrar Ocorrência</Text>

                <Text>Categoria:</Text>
                <TextInput placeholder="Selecione a categoria" value={categoria} onChangeText={setCategoria} />

                <Text>Latitude:</Text>
                <TextInput value={latitude} onChangeText={setLatitude} />

                <Text>Longitude:</Text>
                <TextInput value={longitude} onChangeText={setLongitude} />

                <Text>Logradouro:</Text>
                <TextInput value={logradouro} onChangeText={setLogradouro} />

                <Text>Foto:</Text>
                <TouchableOpacity>
                    <Text>⬆️</Text>
                    <Text>Enviar uma foto</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.back()}>
                    <Text>Enviar Ocorrência</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}