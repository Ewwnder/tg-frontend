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
import { useTheme } from "../context/ThemeContext";

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();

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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.titulo, { color: colors.primario }]}>Entrar no Avisa Aí</Text>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              E-mail ou CPF <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.entrada,
                { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda },
                cpfInvalido && { borderColor: colors.erro },
              ]}
              placeholder="Informe seu e-mail ou CPF"
              placeholderTextColor={colors.textoSecundario}
              autoCapitalize="none"
              value={loginInput}
              onChangeText={handleLoginInput}
              onBlur={handleLoginBlur}
              maxLength={50}
            />
            {cpfInvalido && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                CPF inválido. Verifique os números.
              </Text>
            )}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Senha <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <View
              style={[
                styles.containerSenha,
                { backgroundColor: colors.superficie, borderColor: colors.borda },
                senha.length > 0 && !senhaValida && { borderColor: colors.erro },
              ]}
            >
              <TextInput
                style={[styles.entradaSenha, { color: colors.textoPrincipal }]}
                placeholder="Informe sua senha"
                placeholderTextColor={colors.textoSecundario}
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
                  <Text style={[styles.textoErro, { color: colors.erro }]}>Mínimo de 8 caracteres</Text>
                )}
                {!temMaiuscula && (
                  <Text style={[styles.textoErro, { color: colors.erro }]}>
                    Mínimo de 1 letra maiúscula
                  </Text>
                )}
                {!temMinuscula && (
                  <Text style={[styles.textoErro, { color: colors.erro }]}>
                    Mínimo de 1 letra minúscula
                  </Text>
                )}
                {!temNumero && (
                  <Text style={[styles.textoErro, { color: colors.erro }]}>Mínimo de 1 número</Text>
                )}
                {!temEspecial && (
                  <Text style={[styles.textoErro, { color: colors.erro }]}>
                    Mínimo de 1 caractere especial
                  </Text>
                )}
              </View>
            )}
            <TouchableOpacity
              style={styles.botaoEsqueceuSenha}
              onPress={() => router.push("/esqueceu-senha" as any)}
            >
              <Text style={[styles.textoEsqueceuSenha, { color: colors.primario }]}>Esqueceu a senha?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              !formularioValido && { backgroundColor: colors.secundarioFundo, opacity: 0.6 },
            ]}
            disabled={!formularioValido}
            onPress={handleLogin}
          >
            <Text style={[styles.textoBotao, { color: colors.textoPrimario }]}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoCadastroLink}
            onPress={() => router.push("/cadastro" as any)}
          >
            <Text style={[styles.textoCadastroLink, { color: colors.textoSecundario }]}>
              Não tem uma conta? <Text style={[styles.negrito, { color: colors.primario }]}>Cadastre-se</Text>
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
  },
  scroll: {
    padding: 16,
    justifyContent: "center",
    flexGrow: 1,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 6,
  },
  asterisco: {},
  entrada: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textoErro: {
    fontSize: 12,
    marginTop: 4,
  },
  containerErrosSenha: {
    marginTop: 4,
  },
  containerSenha: {
    flexDirection: "row",
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
  },
  entradaSenha: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  botaoOlho: {
    padding: 10,
  },
  iconeOlho: {
    fontSize: 16,
  },
  botao: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoEsqueceuSenha: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  textoEsqueceuSenha: {
    fontSize: 13,
    fontWeight: "bold",
  },
  botaoCadastroLink: {
    marginTop: 16,
    alignItems: "center",
  },
  textoCadastroLink: {
    fontSize: 13,
  },
  negrito: {
    fontWeight: "bold",
  },
});