import { useRouter } from "expo-router";
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VerificacaoEmailScreen() {
    const router = useRouter();
    const [codigo, setCodigo] = useState('')

    const codigoValido = codigo.length === 6;

    const handleVerifica = () => {
        router.replace('/');
    };

    return (
        <SafeAreaView>
            <View>
                <Text>Verificação de E-mail</Text>
                <Text>
                    Digite o código de 6 dígitos enviado para o seu e-mail cadastrado.
                </Text>

                <View>
                    <TextInput
                    placeholder="000000"
                    placeholderTextColor="#888"
                    keyboardType="numeric"
                    maxLength={6}
                    value="codigo"
                    onChangeText={setCodigo}
                    ></TextInput>
                </View>

                <TouchableOpacity>
                    <Text>Verificar e Continuar</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}