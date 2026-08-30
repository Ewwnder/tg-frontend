import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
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
        const cpfComMascara = mascaraCPF(text);
        setCpf(cpfComMascara);

        // Se o usuário digitou os 14 caracteres completos, valida na hora
        if (cpfComMascara.length === 14) {
            if (!validarCPF(cpfComMascara)) {
                setCpfInvalido(true);
            } else {
                setCpfInvalido(false);
            }
        } else {
            // Se ele apagou e não tem 14 ainda, limpa o erro em tempo real
            setCpfInvalido(false);
        }
    };

    const cpfValido = cpf.length === 14 && !cpfInvalido;

    const handleRedefinir = () => {
        router.push('/');
    };

    return(
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.titulo}>Esqueceu a senha?</Text>

                    <View style={styles.grupoEntrada}>
                        <Text style={styles.label}>CPF</Text>
                        <TextInput
                            style={[styles.entrada, cpfInvalido && styles.entradaErro]}
                            placeholder="000.000.000-00"
                            placeholderTextColor="#888"
                            keyboardType="numeric"
                            maxLength={14}
                            value={cpf}
                            onChangeText={handleCpfChange}
                        />
                        {cpfInvalido && <Text style={styles.textoErro}>CPF Inválido. Verifique os números</Text>}
                    </View>

                    <TouchableOpacity 
                        style={[styles.botao, !cpfValido && styles.botaoDesabilitado]}
                        disabled={!cpfValido}
                        onPress={handleRedefinir}
                    >
                        <Text style={styles.textoBotao}>Redefinir a senha</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333333',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#000000',
  },
  grupoEntrada: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 6,
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  entradaErro: {
    borderColor: '#D32F2F',
    borderWidth: 1.5,
  },
  textoErro: {
    color: '#D32F2F',
    fontSize: 11,
    marginTop: 4,
  },
  botao: {
    backgroundColor: '#008018',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  botaoDesabilitado: {
    backgroundColor: '#A5D6A7',
    opacity: 0.7,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});