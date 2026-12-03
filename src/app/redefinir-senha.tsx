import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback from "@/components/ModalFeedback";
import { tratarErroApi } from "@/services/api";
import { redefinirSenha } from "@/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

export default function RedefinirSenhaScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const { token: tokenOriginal } = useLocalSearchParams<{ token: string }>();

  const token =
    typeof tokenOriginal === "string"
      ? tokenOriginal.replace(/\/+$/, "").trim()
      : "";

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [erroSenha, setErroSenha] = useState("");
  const [senhaDif, setSenhaDif] = useState(false);

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  const [salvando, setSalvando] = useState(false);

  const enviando = useRef(false);

  const [feedback, setFeedback] = useState<{
    tipo: "sucesso" | "erro";
    titulo?: string;
    mensagem: string;
  } | null>(null);

  const validarForcaSenha = (senha: string) => {
    if (senha.length < 8) {
      return "A senha deve ter pelo menos 8 caracteres.";
    }

    if (!/[A-Z]/.test(senha)) {
      return "A senha deve conter ao menos uma letra maiúscula.";
    }

    if (!/[a-z]/.test(senha)) {
      return "A senha deve conter ao menos uma letra minúscula.";
    }

    if (!/\d/.test(senha)) {
      return "A senha deve conter ao menos um número.";
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(senha)) {
      return "A senha deve conter ao menos um caractere especial.";
    }

    return "";
  };

  const handleNovaSenha = (text: string) => {
    setNovaSenha(text);
    setErroSenha(validarForcaSenha(text));

    setSenhaDif(confirmarSenha.length > 0 && text !== confirmarSenha);
  };

  const handleConfirmarTrocaSenha = (text: string) => {
    setConfirmarSenha(text);

    setSenhaDif(text.length > 0 && text !== novaSenha);
  };

  const fecharFeedback = () => {
    const sucesso = feedback?.tipo === "sucesso";

    setFeedback(null);

    if (sucesso) {
      router.replace("/");
    }
  };

  const handleSalvar = async () => {
    if (enviando.current || feedback) return;

    if (!token) {
      setFeedback({
        tipo: "erro",
        titulo: "Link inválido",
        mensagem:
          "O link de redefinição de senha é inválido. Solicite um novo link para continuar.",
      });
    }

    const erro = validarForcaSenha(novaSenha);

    if (erro) {
      setErroSenha(erro);
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setSenhaDif(true);
      return;
    }

    enviando.current = true;
    setSalvando(true);

    Keyboard.dismiss();

    try {
      await redefinirSenha({
        token,
        novaSenha,
        novaSenhaConfirm: confirmarSenha,
      });

      setNovaSenha("");
      setConfirmarSenha("");
      setErroSenha("");
      setSenhaDif(false);

      setMostrarSenha(false);
      setMostrarConfirmacao(false);

      setFeedback({
        tipo: "sucesso",
        titulo: "Senha redefinida!",
        mensagem:
          "Sua senha foi redefinida com sucesso. Você já pode acessar sua conta utilizando a nova senha.",
      });
      router.push("/login" as any);
    } catch (error: unknown) {
      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível redefinir a senha",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  };

  const senhaValida =
    novaSenha.length > 0 && validarForcaSenha(novaSenha) === "";

  const senhaPreenchida =
    senhaValida && confirmarSenha.length > 0 && novaSenha === confirmarSenha;

  const botaoDesabilitado =
    !senhaPreenchida || !token || salvando || feedback !== null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />

      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        textoBotao={feedback?.tipo === "sucesso" ? "Continuar" : "Entendido"}
        aoFechar={fecharFeedback}
      />

      <View style={styles.content}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.superficie,
              borderColor: colors.borda,
            },
          ]}
        >
          <Text style={[styles.titulo, { color: colors.textoPrincipal }]}>
            Redefinir a Senha
          </Text>

          {!token && (
            <Text style={[styles.erroToken, { color: colors.erro }]}>
              Link de redefinição inválido. Solicite um novo link para alterar
              sua senha.
            </Text>
          )}

          {/* NOVA SENHA */}

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Nova senha
            </Text>

            <View style={styles.containerSenha}>
              <TextInput
                style={[
                  styles.entrada,
                  {
                    backgroundColor: colors.superficie,
                    color: colors.textoPrincipal,
                    borderColor: colors.borda,
                  },
                  erroSenha
                    ? {
                        ...styles.entradaErro,
                        borderColor: colors.erro,
                      }
                    : null,
                ]}
                placeholder="Digite a nova senha"
                placeholderTextColor={colors.textoSecundario}
                secureTextEntry={!mostrarSenha}
                value={novaSenha}
                onChangeText={handleNovaSenha}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!salvando && !!token}
              />

              <TouchableOpacity
                style={styles.botaoOlho}
                onPress={() => setMostrarSenha((anterior) => !anterior)}
                disabled={salvando}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                }
                hitSlop={8}
              >
                <Ionicons
                  name={mostrarSenha ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={colors.textoSecundario}
                />
              </TouchableOpacity>
            </View>

            {erroSenha ? (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                {erroSenha}
              </Text>
            ) : null}
          </View>

          {/* CONFIRMAR NOVA SENHA */}

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Confirmar nova senha
            </Text>

            <View style={styles.containerSenha}>
              <TextInput
                style={[
                  styles.entrada,
                  {
                    backgroundColor: colors.superficie,
                    color: colors.textoPrincipal,
                    borderColor: colors.borda,
                  },
                  senhaDif && {
                    ...styles.entradaErro,
                    borderColor: colors.erro,
                  },
                ]}
                placeholder="Digite novamente sua nova senha"
                placeholderTextColor={colors.textoSecundario}
                secureTextEntry={!mostrarConfirmacao}
                value={confirmarSenha}
                onChangeText={handleConfirmarTrocaSenha}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!salvando && !!token}
              />

              <TouchableOpacity
                style={styles.botaoOlho}
                onPress={() => setMostrarConfirmacao((anterior) => !anterior)}
                disabled={salvando}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarConfirmacao
                    ? "Ocultar confirmação da senha"
                    : "Mostrar confirmação da senha"
                }
                hitSlop={8}
              >
                <Ionicons
                  name={mostrarConfirmacao ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={colors.textoSecundario}
                />
              </TouchableOpacity>
            </View>

            {senhaDif && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                As senhas não coincidem.
              </Text>
            )}
          </View>

          {/* BOTÃO REDEFINIR SENHA */}

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              botaoDesabilitado &&
                !salvando && {
                  backgroundColor: colors.secundarioFundo,
                  opacity: 0.6,
                },
              salvando && { opacity: 0.7 },
            ]}
            disabled={botaoDesabilitado}
            onPress={handleSalvar}
          >
            {salvando ? (
              <View style={styles.conteudoCarregando}>
                <ActivityIndicator size="small" color={colors.textoPrimario} />

                <Text
                  style={[styles.textoBotao, { color: colors.textoPrimario }]}
                >
                  Redefinindo...
                </Text>
              </View>
            ) : (
              <Text
                style={[
                  styles.textoBotao,
                  {
                    color: botaoDesabilitado
                      ? colors.textoSecundario
                      : colors.textoPrimario,
                  },
                ]}
              >
                Redefinir a senha
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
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
    textAlign: "center",
    marginBottom: 20,
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 6,
  },
  entrada: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingRight: 46,
    fontSize: 14,
  },
  entradaErro: {
    borderWidth: 1.5,
  },
  textoErro: {
    fontSize: 11,
    marginTop: 4,
  },
  botao: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: "bold",
  },
  containerSenha: {
    position: "relative",
    justifyContent: "center",
  },
  botaoOlho: {
    position: "absolute",
    right: 12,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  erroToken: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 16,
  },
});
