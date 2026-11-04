import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { realizarLogin } from "../services/authService";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const router = useRouter();
  const [loginInput, setLoginInput] = useState("");
  const [cpfInvalido, setCpfInvalido] = useState(false);
  const [senha, setSenha] = useState("");
  const [exibirSenha, setExibirSenha] = useState(false);

  const temTamanho = senha.length >= 8;
  const temMaiuscula = /[A-Z]/.test(senha);
  const temMinuscula = /[a-z]/.test(senha);
  const temNumero = /[0-9]/.test(senha);
  const temEspecial = /[!@#$%^&*(),.?":{}|<>]/.test(senha);
  const senhaValida =
    temTamanho && temMaiuscula && temMinuscula && temNumero && temEspecial;
  const validarCPF = (strCPF: string) => {
    const cpfLimpo = strCPF.replace(/\D/g, "");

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

  const mascaraCpfOuEmail = (value: string) => {
    if (value.includes("@")) {
      return value;
    }

    const apenasNumeros = value.replace(/\D/g, "");
    return apenasNumeros
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .substring(0, 14);
  };

  const handleLoginInput = (text: string) => {
    const formatado = mascaraCpfOuEmail(text);
    setLoginInput(formatado);
    if (cpfInvalido) setCpfInvalido(false);
  };

  const handleLoginBlur = () => {
    if (loginInput.length > 0 && !loginInput.includes("@")) {
      if (loginInput.length === 14 && !validarCPF(loginInput)) {
        setCpfInvalido(true);
      } else {
        setCpfInvalido(false);
      }
    } else {
      setCpfInvalido(false);
    }
  };

  const formularioValido =
    loginInput.trim().length > 0 && !cpfInvalido && senhaValida;

  const handleLogin = async () => {
    try {
      const loginEnviado = loginInput.includes("@")
        ? loginInput.trim()
        : loginInput.replace(/\D/g, "");

      await realizarLogin({
        login: loginEnviado,
        senha,
      });

      alert("Login realizado com sucesso!");
      
      router.replace("/tela-geral" as any);
    } catch (error: any) {
      alert(error.message || "Erro ao conectar com o servidor.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.titulo}>Entrar no Avisa Aí</Text>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              E-mail ou CPF <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput
              style={[styles.entrada, cpfInvalido && styles.entradaErro]}
              placeholder="Informe seu e-mail ou CPF"
              placeholderTextColor="#888"
              autoCapitalize="none"
              value={loginInput}
              onChangeText={handleLoginInput}
              onBlur={handleLoginBlur}
              maxLength={50}
            />
            {cpfInvalido && (
              <Text style={styles.textoErro}>
                CPF inválido. Verifique os números.
              </Text>
            )}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <View
              style={[
                styles.containerSenha,
                senha.length > 0 && !senhaValida && styles.entradaErro,
              ]}
            >
              <TextInput
                style={styles.entradaSenha}
                placeholder="Informe sua senha"
                placeholderTextColor="#888"
                secureTextEntry={!exibirSenha}
                value={senha}
                onChangeText={setSenha}
              />
              <TouchableOpacity
                style={styles.botaoOlho}
                onPress={() => setExibirSenha(!exibirSenha)}
              >
                <Text style={styles.iconeOlho}>
                  {exibirSenha ? "🙈" : "👁️"}
                </Text>
              </TouchableOpacity>
            </View>
            {senha.length > 0 && !senhaValida && (
              <View style={styles.containerErrosSenha}>
                {!temTamanho && (
                  <Text style={styles.textoErro}>Mínimo de 8 caracteres</Text>
                )}
                {!temMaiuscula && (
                  <Text style={styles.textoErro}>
                    Mínimo de 1 letra maiúscula
                  </Text>
                )}
                {!temMinuscula && (
                  <Text style={styles.textoErro}>
                    Mínimo de 1 letra minúscula
                  </Text>
                )}
                {!temNumero && (
                  <Text style={styles.textoErro}>Mínimo de 1 número</Text>
                )}
                {!temEspecial && (
                  <Text style={styles.textoErro}>
                    Mínimo de 1 caractere especial
                  </Text>
                )}
              </View>
            )}
            <TouchableOpacity
              style={[
                styles.botaoCadastroLink,
                { justifyContent: "flex-start", alignItems: "flex-start" },
              ]}
              onPress={() => router.push("/esqueceu-senha" as any)}
            >
              <Text style={styles.textoEsqueceuSenha}>Esqueceu a senha?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              !formularioValido && styles.botaoDesabilitado,
            ]}
            disabled={!formularioValido}
            onPress={handleLogin}
          >
            <Text style={styles.textoBotao}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoCadastroLink}
            onPress={() => router.push("/cadastro" as any)}
          >
            <Text style={styles.textoCadastroLink}>
              Não tem uma conta? <Text style={styles.negrito}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  scroll: {
    padding: 16,
    justifyContent: "center",
    flexGrow: 1,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#C62828",
    marginBottom: 20,
    textAlign: "center",
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 6,
  },
  asterisco: {
    color: "#C62828",
  },
  entrada: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FAFAFA",
    fontSize: 14,
    color: "#000000",
  },
  entradaErro: {
    borderColor: "#C62828",
  },
  textoErro: {
    fontSize: 12,
    color: "#C62828",
    marginTop: 4,
  },
  containerErrosSenha: {
    marginTop: 4,
  },
  containerSenha: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    backgroundColor: "#FAFAFA",
  },
  entradaSenha: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#000000",
  },
  botaoOlho: {
    padding: 10,
  },
  iconeOlho: {
    fontSize: 16,
  },
  botao: {
    backgroundColor: "#008018",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  botaoDesabilitado: {
    backgroundColor: "#DDDDDD",
  },
  textoBotao: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoCadastroLink: {
    marginTop: 16,
    alignItems: "center",
  },
  textoCadastroLink: {
    fontSize: 13,
    color: "#333333",
  },
  textoEsqueceuSenha: {
    fontSize: 13,
    color: "#0d31d1",
    fontWeight: "bold",
    justifyContent: "flex-start",
  },
  negrito: {
    fontWeight: "bold",
    color: "#C62828",
  },
});
