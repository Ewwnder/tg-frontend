import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ModificacaoDadosScreen() {
    const router = useRouter();
    const [nome, setNome] = useState('Francisco');
    const [email, setEmail] = useState('teste.nicolas@nicolas.com');
    const [telefone, setTelefone] = useState('(11) 11111-1111');

    return (
        <SafeAreaView>
            <View>
                <TouchableOpacity onPress={() => router.back() as any}>
                    <Text>⏻</Text>
                </TouchableOpacity>
                <Text>Avisa Aí</Text>
            </View>

            <ScrollView>
                <Text>✏️ Modificar Dados</Text>

                <View>
                    <Text>Nome:</Text>
                    <TextInput value={nome} onChangeText={setNome} />
                </View>

                <View>
                    <Text>E-mail:</Text>
                    <TextInput value={email} onChangeText={setEmail} />
                </View>

                <View>
                    <Text>Telefone:</Text>
                    <TextInput value={telefone} onChangeText={setTelefone} />
                </View>

                <TouchableOpacity onPress={() => { alert('Dados alterados com sucesso!'); router.back() as any; }}>
                    <Text>Salvar Alterações</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}