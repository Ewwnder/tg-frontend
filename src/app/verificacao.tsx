import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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

import {
  reenviarCodigoEmail,
  verificarCodigoEmail,
} from "../services/usuarioService";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback from "@/components/ModalFeedback";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";

const TEMPO_REENVIO = 15;

export default function VerificacaoEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const email =
    typeof params.email === "string" ? params.email.trim().toLowerCase() : "";

  const [codigo, setCodigo] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const [tempoRestante, setTempoRestante] = useState(TEMPO_REENVIO);

  const operacaoEmAndamento = useRef(false);

  const [feedback, setFeedback] = useState<{
    tipo: "sucesso" | "erro" | "aviso";
    titulo?: string;
    mensagem: string;
    redirecionar?: boolean;
  } | null>(null);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const codigoValido = /^[a-zA-Z0-9]{8}$/.test(codigo);
  const ocupado = carregando || reenviando;

  const podeReenviar =
    tempoRestante === 0 && !ocupado && emailValido && feedback === null;

  useEffect(() => {
    if (tempoRestante <= 0) return;

    const timer = setTimeout(() => {
      setTempoRestante((anterior) => Math.max(0, anterior - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [tempoRestante]);

  const handleCodigoChange = (text: string) => {
    setCodigo(text.replace(/[^a-zA-Z0-9]/g, "").substring(0, 8));
  };

  const fecharFeedback = () => {
    const redirecionar = feedback?.redirecionar;

    setFeedback(null);

    if (redirecionar) {
      router.replace("/login" as any);
    }
  };

  const handleVerifica = async () => {
    if (
      operacaoEmAndamento.current ||
      feedback ||
      !codigoValido ||
      !emailValido
    ) {
      return;
    }

    operacaoEmAndamento.current = true;
    setCarregando(true);

    Keyboard.dismiss();

    try {
      const mensagem = await verificarCodigoEmail(email, codigo);

      setCodigo("");

      setFeedback({
        tipo: "sucesso",
        titulo: "E-mail verificado!",
        mensagem:
          mensagem ||
          "Seu e-mail foi verificado com sucesso. Agora você pode acessar sua conta.",
        redirecionar: true,
      });
    } catch (error: unknown) {
      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível verificar o e-mail",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      operacaoEmAndamento.current = false;
      setCarregando(false);
    }
  };

  const handleReenviar = async () => {
    if (!podeReenviar || operacaoEmAndamento.current) {
      return;
    }

    operacaoEmAndamento.current = true;
    setReenviando(true);

    Keyboard.dismiss();

    try {
      await reenviarCodigoEmail(email);

      setCodigo("");
      setTempoRestante(TEMPO_REENVIO);

      setFeedback({
        tipo: "sucesso",
        titulo: "Código reenviado!",
        mensagem:
          "Um novo código de verificação foi enviado para o seu e-mail. Verifique também a caixa de spam.",
      });
    } catch (error: unknown) {
      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível reenviar o código",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      operacaoEmAndamento.current = false;
      setReenviando(false);
    }
  };

  const botaoDesabilitado =
    !codigoValido || !emailValido || ocupado || feedback !== null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />

      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        textoBotao={feedback?.redirecionar ? "Continuar" : "Entendido"}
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
            Verificação de E-mail
          </Text>

          <Text style={[styles.subtitulo, { color: colors.textoSecundario }]}>
            Digite o código de 8 dígitos enviado para{" "}
            {email ? (
              <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>
                {email}
              </Text>
            ) : (
              "o seu e-mail cadastrado"
            )}
            .
          </Text>

          {!emailValido && (
            <Text style={[styles.textoErro, { color: colors.erro }]}>
              Não foi possível identificar um e-mail válido para verificação.
              Volte à tela anterior e tente novamente.
            </Text>
          )}

          <View style={styles.grupoEntrada}>
            <TextInput
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
              ]}
              placeholder="00000000"
              placeholderTextColor={colors.textoSecundario}
              maxLength={8}
              value={codigo}
              onChangeText={handleCodigoChange}
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              autoCorrect={false}
              editable={!ocupado && emailValido && feedback === null}
              accessibilityLabel="Código de verificação de 8 caracteres"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              botaoDesabilitado &&
                !carregando && {
                  backgroundColor: colors.secundarioFundo,
                  opacity: 0.6,
                },
              carregando && { opacity: 0.7 },
            ]}
            disabled={botaoDesabilitado}
            onPress={handleVerifica}
          >
            {carregando ? (
              <View style={styles.conteudoCarregando}>
                <ActivityIndicator size="small" color={colors.textoPrimario} />

                <Text
                  style={[styles.textoBotao, { color: colors.textoPrimario }]}
                >
                  Verificando...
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
                Verificar e Continuar
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.containerReenvio}>
            <TouchableOpacity disabled={!podeReenviar} onPress={handleReenviar}>
              {reenviando ? (
                <View style={styles.conteudoCarregando}>
                  <ActivityIndicator size="small" color={colors.primario} />

                  <Text
                    style={[
                      styles.textoReenvio,
                      { color: colors.textoSecundario },
                    ]}
                  >
                    Reenviando código...
                  </Text>
                </View>
              ) : (
                <Text
                  style={[
                    styles.textoReenvio,
                    {
                      color: podeReenviar
                        ? colors.primario
                        : colors.textoSecundario,
                    },
                  ]}
                >
                  {tempoRestante > 0
                    ? `Reenviar código em ${tempoRestante}s`
                    : "Não recebeu? Reenviar código"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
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
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 20,
  },
  negrito: {
    fontWeight: "bold",
  },
  grupoEntrada: {
    marginBottom: 16,
  },
  entrada: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 20,
    textAlign: "center",
    letterSpacing: 8,
  },
  botao: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotao: {
    fontSize: 18,
    fontWeight: "bold",
  },
  containerReenvio: {
    marginTop: 16,
    alignItems: "center",
  },
  textoReenvio: {
    fontSize: 14,
    fontWeight: "bold",
  },
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  textoErro: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 16,
  },
});
