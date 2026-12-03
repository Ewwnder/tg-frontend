import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback, { TipoFeedback } from "@/components/ModalFeedback";
import { tratarErroApi } from "@/services/api";
import { esqueciSenha } from "@/services/authService";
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

export default function EsqueceuSenhaScreen() {
  const { colors } = useTheme();

  const [cpf, setCpf] = useState("");
  const [cpfInvalido, setCpfInvalido] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const enviando = useRef(false);

  const [feedback, setFeedback] = useState<{
    visivel: boolean;
    tipo: TipoFeedback;
    mensagem: string;
  }>({
    visivel: false,
    tipo: "erro",
    mensagem: "",
  });

  const exibirFeedback = (tipo: TipoFeedback, mensagem: string) => {
    setFeedback({
      visivel: true,
      tipo,
      mensagem,
    });
  };

  const fecharFeedback = () => {
    setFeedback((anterior) => ({
      ...anterior,
      visivel: false,
    }));
  };

  const mascaraCPF = (value: string) => {
    return value
      .replace(/\D/g, "")
      .substring(0, 11)
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  };

  const validarCPF = (strCPF: string) => {
    const cpfLimpo = strCPF.replace(/\D/g, "");

    if (cpfLimpo.length !== 11 || /^(\d)\1{10}$/.test(cpfLimpo)) {
      return false;
    }

    let soma = 0;
    let resto;

    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
    }

    resto = (soma * 10) % 11;

    if (resto === 10 || resto === 11) resto = 0;

    if (resto !== parseInt(cpfLimpo.substring(9, 10))) {
      return false;
    }

    soma = 0;

    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
    }

    resto = (soma * 10) % 11;

    if (resto === 10 || resto === 11) resto = 0;

    if (resto !== parseInt(cpfLimpo.substring(10, 11))) {
      return false;
    }

    return true;
  };

  const handleCpfChange = (text: string) => {
    const cpfComMascara = mascaraCPF(text);

    setCpf(cpfComMascara);

    setCpfInvalido(cpfComMascara.length === 14 && !validarCPF(cpfComMascara));
  };

  const handleCpfBlur = () => {
    setCpfInvalido(cpf.length > 0 && !validarCPF(cpf));
  };

  const cpfValido = validarCPF(cpf);

  const handleRedefinir = async () => {
    if (enviando.current || feedback.visivel) return;

    if (!cpfValido) {
      setCpfInvalido(true);
      return;
    }

    enviando.current = true;
    setCarregando(true);

    Keyboard.dismiss();

    try {
      const resposta = await esqueciSenha({
        cpf: cpf.replace(/\D/g, ""),
      });

      exibirFeedback(
        "sucesso",
        resposta ||
          "Solicitação realizada. Verifique seu e-mail para continuar a redefinição da senha.",
      );
    } catch (error: unknown) {
      const { message } = tratarErroApi(error);

      exibirFeedback("erro", message);
    } finally {
      enviando.current = false;
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />

      <ModalFeedback
        visivel={feedback.visivel}
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={fecharFeedback}
        titulo={
          feedback.tipo === "sucesso" ? "Solicitação realizada" : undefined
        }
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
            Esqueceu a senha?
          </Text>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              CPF
            </Text>

            <TextInput
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
                cpfInvalido && { borderColor: colors.erro },
              ]}
              placeholder="000.000.000-00"
              placeholderTextColor={colors.textoSecundario}
              keyboardType="numeric"
              maxLength={14}
              value={cpf}
              onChangeText={handleCpfChange}
              onBlur={handleCpfBlur}
              editable={!carregando}
            />

            {cpfInvalido && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                CPF inválido. Verifique os números.
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              !cpfValido && {
                backgroundColor: colors.secundarioFundo,
                opacity: 0.6,
              },
              carregando && { opacity: 0.7 },
            ]}
            disabled={!cpfValido || carregando || feedback.visivel}
            onPress={handleRedefinir}
          >
            {carregando ? (
              <View style={styles.conteudoCarregando}>
                <ActivityIndicator size="small" color={colors.textoPrimario} />

                <Text
                  style={[styles.textoBotao, { color: colors.textoPrimario }]}
                >
                  Enviando...
                </Text>
              </View>
            ) : (
              <Text
                style={[styles.textoBotao, { color: colors.textoPrimario }]}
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
    marginBottom: 20,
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
    fontSize: 14,
  },
  textoErro: {
    fontSize: 11,
    marginTop: 4,
  },
  botao: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: "bold",
  },
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
