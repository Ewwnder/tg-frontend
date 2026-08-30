import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EsqueceuSenhaScreen() {
    const router = useRouter();
    const [cpf, setCpf] = useState('');
    const [cpfInvalido, setCpfInvalido] = useState(false);

    const mascaraCPF = (value: string) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
            .substring(0, 14);
    };

    const validarCPF = (strCPF: string) => {
        const cpfLimpo = strCPF.replace(/\D/g, '');

        if (cpfLimpo.length !== 11 || /^(\d)\1{10}$/.test(cpfLimpo)) return false;

        let soma = 0;
        let resto;

        for (let i = 1; i <= 9; i++) {
            soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
        }
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;

        soma = 0;
        for (let i = 1; i <= 10; i++) {
            soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
        }
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;

        return true;
    };

    const handleCpfChange = (text: string) => {
        setCpf(mascaraCPF(text));
        if (cpfInvalido) setCpfInvalido(false);
    };

    const handleCpfBlur = () => {
        if (cpf.length > 0 && !validarCPF(cpf)) {
            setCpfInvalido(true);
        } else {
            setCpfInvalido(false);
        }
    };

    const cpfValido = cpf.length === 14 && !cpfInvalido;

    const handleRedefinir = () => {
        router.push('/');
    };

    return(
        <SafeAreaView>
            <View>
                <View>
                    <Text>Esqueceu a senha?</Text>

                    <View>
                        <Text>CPF</Text>
                        <TextInput
                            placeholder="000.000.000-00"
                            placeholderTextColor="#888"
                            keyboardType="numeric"
                            maxLength={14}
                            value={cpf}
                            onChangeText={handleCpfChange}
                            onBlur={handleCpfBlur}
                        />
                        {cpfInvalido && <Text>CPF Inválido. Verifique os números</Text>}
                    </View>

                    <TouchableOpacity>
                        <Text>Redefinir a senha</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </SafeAreaView>
    )
}