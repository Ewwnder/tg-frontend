import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {

  const router = useRouter();

  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');

  const mascaraCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .substring(0, 14);
  };

  const handleCpfChange = (text: string) => {
    setCpf(mascaraCPF(text));
  };

  const valido = cpf.length === 14 && senha.trim().length > 0;

  const handleAcessar = () => {
    console.log("Dados: ", { cpf, senha });
  };

  const handleEsqueceuSenha = () => {
    router.push('/esqueceu-senha')
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.titulo}>Acesso ao Avisa Aí</Text>

        <View style={styles.grupoEntrada}>
          <Text style={styles.label}>CPF</Text>
          <TextInput
            style={styles.entrada}
            placeholder='Digite somente números'
            placeholderTextColor="#888"
            keyboardType='numeric'
            value={cpf}
            onChangeText={handleCpfChange}
            maxLength={14}
          />
        </View>

        <View style={styles.grupoEntrada}>
          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.entrada}
            placeholder='Digite a sua senha'
            placeholderTextColor="#888"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
        </View>

        <TouchableOpacity onPress={handleEsqueceuSenha} activeOpacity={0.8}>
          <Text style={styles.esqueceuSenha}>Esqueceu a senha?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botao, !valido && styles.botaoDesabilitado]}
          disabled={!valido}
          onPress={handleAcessar}
          activeOpacity={0.8}
        >
          <Text style={styles.textoBotao}>Acessar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 20,
    borderWidth: 1,
    borderColor: "#000",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#000',
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 2,
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    backgroundColor: '#FFF',
    color: '#000',
  },
  esqueceuSenha: {
    color: '#0000FF',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 24,
    marginTop: 2,
  },
  botao: {
    backgroundColor: '#00840D',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  botaoDesabilitado: {
    backgroundColor: '#00840D',
    opacity: 0.5,
  },
  textoBotao: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: 'bold',
  },
});