import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { realizarLogin } from "../services/authService";

export default function LoginScreen() {
  const router = useRouter();
  const [loginInput, setLoginInput] = useState('');
  const [senha, setSenha] = useState('');
  const [exibirSenha, setExibirSenha] = useState(false);

  const handleLogin = async () => {
    if (!loginInput.trim() || !senha.trim()) {
      alert('Preencha o e-mail/CPF e a senha.');
      return;
    }

    try {
      await realizarLogin({
        login: loginInput.trim(),
        senha,
      });

      alert('Login realizado com sucesso!');
      router.replace('/tela-geral' as any);
    } catch (error: any) {
      alert(error.message || 'Erro ao conectar com o servidor.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Entrar no Avisa Aí</Text>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              E-mail ou CPF <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='Informe seu e-mail ou CPF'
              placeholderTextColor="#888"
              autoCapitalize="none"
              value={loginInput}
              onChangeText={setLoginInput}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <View style={styles.containerSenha}>
              <TextInput 
                style={styles.entradaSenha}
                placeholder='Informe sua senha'
                placeholderTextColor="#888"
                secureTextEntry={!exibirSenha}
                value={senha}
                onChangeText={setSenha}
              />
              <TouchableOpacity 
                style={styles.botaoOlho} 
                onPress={() => setExibirSenha(!exibirSenha)}
              >
                <Text style={styles.iconeOlho}>{exibirSenha ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.botao} onPress={handleLogin}>
            <Text style={styles.textoBotao}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.botaoCadastroLink} 
            onPress={() => router.push('/cadastro' as any)}
          >
            <Text style={styles.textoCadastroLink}>Não tem uma conta? <Text style={styles.negrito}>Cadastre-se</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scroll: {
    padding: 16,
    justifyContent: 'center',
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#C62828',
    marginBottom: 20,
    textAlign: 'center',
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 6,
  },
  asterisco: {
    color: '#C62828',
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FAFAFA',
    fontSize: 14,
    color: '#000000',
  },
  containerSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
  },
  entradaSenha: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000000',
  },
  botaoOlho: {
    padding: 10,
  },
  iconeOlho: {
    fontSize: 16,
  },
  botao: {
    backgroundColor: '#008018',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoCadastroLink: {
    marginTop: 16,
    alignItems: 'center',
  },
  textoCadastroLink: {
    fontSize: 13,
    color: '#333333',
  },
  negrito: {
    fontWeight: 'bold',
    color: '#C62828',
  },
});