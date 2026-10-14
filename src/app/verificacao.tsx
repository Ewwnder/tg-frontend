import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { verificarCodigoEmail } from "../services/usuarioService";

export default function VerificacaoEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const email = (params.email as string) || '';
  const [codigo, setCodigo] = useState('');
  const [carregando, setCarregando] = useState(false);

  const codigoValido = codigo.length === 6;

  const handleVerifica = async () => {
    if (!codigoValido) return;

    setCarregando(true);
    try {
      const mensagem = await verificarCodigoEmail(email, codigo);
      alert(mensagem || 'E-mail verificado com sucesso!');
      
      router.replace('/login' as any);
    } catch (error: any) {
      alert(error.message || 'Erro ao verificar o código. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.titulo}>Verificação de E-mail</Text>
        <Text style={styles.subtitulo}>
          Digite o código de 6 dígitos enviado para {email ? <Text style={styles.negrito}>{email}</Text> : 'o seu e-mail cadastrado'}.
        </Text>

        <View style={styles.grupoEntrada}>
          <TextInput
            style={styles.entrada}
            placeholder="000000"
            placeholderTextColor="#888"
            keyboardType="numeric"
            maxLength={6}
            value={codigo}
            onChangeText={setCodigo}
          />
        </View>

        <TouchableOpacity 
          style={[styles.botao, (!codigoValido || carregando) && styles.botaoDesabilitado]} 
          disabled={!codigoValido || carregando} 
          onPress={handleVerifica}
        >
          <Text style={styles.textoBotao}>
            {carregando ? 'Verificando...' : 'Verificar e Continuar'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#000000',
  },
  subtitulo: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
  },
  negrito: {
    fontWeight: 'bold',
    color: '#000000',
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 20,
    textAlign: 'center',
    letterSpacing: 8,
    backgroundColor: '#FFFFFF',
    color: '#000000',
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
    fontSize: 18,
    fontWeight: 'bold',
  },
});