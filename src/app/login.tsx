import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback from "@/components/ModalFeedback";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";
import { realizarLogin } from "../services/authService";

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [loginEmFoco, setLoginEmFoco] = useState(false);
  const [loginInput, setLoginInput] = useState("");
  const [loginTocado, setLoginTocado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: "erro" | "aviso";
    titulo: string;
    mensagem: string;
    emailVerificacao?: string;
  } | null>(null);
  const enviando = useRef(false);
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
  const loginLimpo = loginInput.trim();
  const ehCpf = /^[\d.-]+$/.test(loginLimpo);
  const cpfValido = ehCpf && validarCPF(loginLimpo);
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginLimpo);

  const formatarCpf = (value: string) =>
    value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

  const censurarCpf = (value: string) =>
    value
      .replace(/\D/g, "")
      .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "***.$2.$3-**");

  const erroLogin =
    loginTocado && loginLimpo.length > 0
      ? ehCpf && !cpfValido
        ? "CPF inválido. Verifique os números."
        : !ehCpf && !emailValido
          ? "Informe um e-mail válido."
          : ""
      : "";

  const handleLoginInput = (text: string) => {
    if (/^[\d.-]*$/.test(text) && text.replace(/\D/g, "").length <= 11) {
      setLoginInput(formatarCpf(text));
    } else {
      setLoginInput(text);
    }
  };

  const valorExibido =
    !loginEmFoco && cpfValido ? censurarCpf(loginInput) : loginInput;

  const formularioValido = (cpfValido || emailValido) && senhaValida;

  const handleLogin = async () => {
    if (!formularioValido || enviando.current || feedback !== null) return;

    enviando.current = true;
    setCarregando(true);
    Keyboard.dismiss();

    try {
      const loginEnviado = ehCpf
        ? loginLimpo.replace(/\D/g, "")
        : loginLimpo.toLowerCase();

      await realizarLogin({ login: loginEnviado, senha });
      setSenha("");
      setExibirSenha(false);
      router.replace("/tela-geral" as any);
    } catch (error: unknown) {
      const erro = tratarErroApi(error);

      if (erro.message.trim() === "Usuário ainda não verificou o seu e-mail!") {
        setFeedback({
          tipo: "aviso",
          titulo: "E-mail não verificado",
          mensagem: emailValido
            ? "Você precisa verificar seu e-mail antes de acessar sua conta."
            : "Sua conta ainda não foi verificada. Informe seu e-mail em vez do CPF para continuar com a verificação.",
          emailVerificacao: emailValido ? loginLimpo.toLowerCase() : undefined,
        });
        return;
      }

      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível entrar",
        mensagem: erro.message,
      });
    } finally {
      enviando.current = false;
      setCarregando(false);
    }
  };

  const fecharFeedback = () => {
    const emailVerificacao = feedback?.emailVerificacao;
    setFeedback(null);

    if (emailVerificacao) {
      setSenha("");
      setExibirSenha(false);
      router.push({
        pathname: "/verificacao" as any,
        params: { email: emailVerificacao },
      });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />
      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        textoBotao={
          feedback?.emailVerificacao ? "Verificar e-mail" : "Entendido"
        }
        aoFechar={fecharFeedback}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
        >
          <Text style={[styles.titulo, { color: colors.primario }]}>
            Entrar no Avisa Aí
          </Text>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              E-mail ou CPF{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
                !!erroLogin && { borderColor: colors.erro },
              ]}
              placeholder="Informe seu e-mail ou CPF"
              placeholderTextColor={colors.textoSecundario}
              autoCapitalize="none"
              autoCorrect={false}
              value={valorExibido}
              onChangeText={handleLoginInput}
              onFocus={() => setLoginEmFoco(true)}
              onBlur={() => {
                setLoginEmFoco(false);
                setLoginTocado(true);
              }}
              editable={!carregando && feedback === null}
              maxLength={254}
            />

            {!!erroLogin && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                {erroLogin}
              </Text>
            )}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Senha{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <View
              style={[
                styles.containerSenha,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
                senha.length > 0 &&
                  !senhaValida && { borderColor: colors.erro },
              ]}
            >
              <TextInput
                style={[styles.entradaSenha, { color: colors.textoPrincipal }]}
                placeholder="Informe sua senha"
                placeholderTextColor={colors.textoSecundario}
                secureTextEntry={!exibirSenha}
                value={senha}
                onChangeText={setSenha}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!carregando && feedback === null}
              />
              <TouchableOpacity
                style={styles.botaoOlho}
                onPress={() => setExibirSenha((anterior) => !anterior)}
                disabled={carregando}
                accessibilityRole="button"
                accessibilityLabel={
                  exibirSenha ? "Ocultar senha" : "Mostrar senha"
                }
              >
                <Ionicons
                  name={exibirSenha ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={colors.textoSecundario}
                />
              </TouchableOpacity>
            </View>
            {senha.length > 0 && !senhaValida && (
              <View style={styles.containerErrosSenha}>
                {!temTamanho && (
                  <Text style={[styles.textoErro, { color: colors.erro }]}>
                    Mínimo de 8 caracteres
                  </Text>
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
                  <Text style={[styles.textoErro, { color: colors.erro }]}>
                    Mínimo de 1 número
                  </Text>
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
              disabled={carregando}
              onPress={() => router.push("/esqueceu-senha" as any)}
            >
              <Text
                style={[styles.textoEsqueceuSenha, { color: colors.primario }]}
              >
                Esqueceu a senha?
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              carregando && { opacity: 0.7 },
              !formularioValido && {
                backgroundColor: colors.secundarioFundo,
                opacity: 0.6,
              },
            ]}
            disabled={!formularioValido || carregando || feedback !== null}
            onPress={handleLogin}
          >
            {carregando ? (
              <View style={styles.conteudoCarregando}>
                <ActivityIndicator size="small" color={colors.textoPrimario} />
                <Text
                  style={[styles.textoBotao, { color: colors.textoPrimario }]}
                >
                  Entrando...
                </Text>
              </View>
            ) : (
              <Text
                style={[styles.textoBotao, { color: colors.textoPrimario }]}
              >
                Entrar
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoCadastroLink}
            disabled={carregando}
            onPress={() => router.push("/cadastro" as any)}
          >
            <Text
              style={[
                styles.textoCadastroLink,
                { color: colors.textoSecundario },
              ]}
            >
              Não tem uma conta?{" "}
              <Text style={[styles.negrito, { color: colors.primario }]}>
                Cadastre-se
              </Text>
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
    alignItems: "center",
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
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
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
    alignSelf: "flex-start",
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
