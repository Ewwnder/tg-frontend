import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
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
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useTheme } from "../context/ThemeContext";

export default function VerificacaoEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const email = (params.email as string) || "";
  const [codigo, setCodigo] = useState("");
  const [carregando, setCarregando] = useState(false);

  const [tempoRestante, setTempoRestante] = useState(15);
  const [podeReenviar, setPodeReenviar] = useState(false);

  useEffect(() => {
    if (tempoRestante > 0) {
      const timer = setInterval(() => {
        setTempoRestante((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else {
      setPodeReenviar(true);
    }
  }, [tempoRestante]);

  const codigoValido = codigo.length === 8;

  const handleVerifica = async () => {
    if (!codigoValido) return;

    setCarregando(true);
    try {
      const mensagem = await verificarCodigoEmail(email, codigo);
      alert(mensagem || "E-mail verificado com sucesso!");
      router.replace("/login" as any);
    } catch (error: any) {
      alert(error.message || "Erro ao verificar o código. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  const handleReenviar = async () => {
    try {
      await reenviarCodigoEmail(email);
      alert("Novo código de verificação enviado para o seu e-mail!");
      setTempoRestante(15);
      setPodeReenviar(false);
    } catch (error: any) {
      alert(error.message || "Erro ao reenviar o código.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />
      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.titulo, { color: colors.textoPrincipal }]}>Verificação de E-mail</Text>
          <Text style={[styles.subtitulo, { color: colors.textoSecundario }]}>
            Digite o código de 8 dígitos enviado para{" "}
            {email ? (
              <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>{email}</Text>
            ) : (
              "o seu e-mail cadastrado"
            )}
            .
          </Text>

          <View style={styles.grupoEntrada}>
            <TextInput
              style={[
                styles.entrada, 
                { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }
              ]}
              placeholder="00000000"
              placeholderTextColor={colors.textoSecundario}
              maxLength={8}
              value={codigo}
              onChangeText={setCodigo}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              (!codigoValido || carregando) && { backgroundColor: colors.secundarioFundo, opacity: 0.6 },
            ]}
            disabled={!codigoValido || carregando}
            onPress={handleVerifica}
          >
            <Text style={[styles.textoBotao, { color: colors.textoPrimario }]}>
              {carregando ? "Verificando..." : "Verificar e Continuar"}
            </Text>
          </TouchableOpacity>

          <View style={styles.containerReenvio}>
            <TouchableOpacity disabled={!podeReenviar} onPress={handleReenviar}>
              <Text
                style={[
                  styles.textoReenvio,
                  { color: colors.primario },
                  !podeReenviar && { color: colors.textoSecundario },
                ]}
              >
                {podeReenviar
                  ? "Não recebeu? Reenviar código"
                  : `Reenviar código em ${tempoRestante}s`}
              </Text>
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
});