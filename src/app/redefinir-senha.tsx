import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { redefinirSenha } from "@/services/authService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RedefinirSenhaScreen() {
  const router = useRouter();
  const { token: tokenOriginal } = useLocalSearchParams<{ token: string }>();
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erroSenha, setErroSenha] = useState("");
  const [senhaDif, setSenhaDif] = useState(false);
  const token = tokenOriginal?.replace(/\/+$/, "");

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
    const erro = validarForcaSenha(text);
    setErroSenha(erro);
    if (senhaDif) setSenhaDif(false);
  };

  const handleConfirmarTrocaSenha = (text: string) => {
    setConfirmarSenha(text);
    if (senhaDif) setSenhaDif(false);
  };

  const handleSalvar = async () => {
    const erro = validarForcaSenha(novaSenha);

    if (erro) {
      setErroSenha(erro);
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setSenhaDif(true);
      return;
    }
    try {
      await redefinirSenha({
        token: token,
        novaSenha: novaSenha,
        novaSenhaConfirm: confirmarSenha,
      });
      Alert.alert(
        "Sucesso",
        "Senha redefinida com sucesso, tente fazer o seu login novamente",
      );
    } catch (error: any) {
      Alert.alert(
        "Erro",
        error.message || "Não foi possível redefinir a senha",
      );
    }

    router.replace("/");
  };

  const senhaValida = novaSenha.length > 0 && !erroSenha;
  const senhaPreenchida = senhaValida && confirmarSenha.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Redefinir a Senha</Text>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>Nova senha</Text>
            <TextInput
              style={[styles.entrada, erroSenha ? styles.entradaErro : null]}
              placeholder="Digite a nova senha"
              placeholderTextColor="#888"
              secureTextEntry={true}
              value={novaSenha}
              onChangeText={handleNovaSenha}
            />
            {erroSenha ? (
              <Text style={styles.textoErro}>{erroSenha}</Text>
            ) : null}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>Confirmar nova senha</Text>
            <TextInput
              style={[styles.entrada, senhaDif && styles.entradaErro]}
              placeholder="Digite novamente sua nova senha"
              placeholderTextColor="#888"
              secureTextEntry={true}
              value={confirmarSenha}
              onChangeText={handleConfirmarTrocaSenha}
            />
            {senhaDif && (
              <Text style={styles.textoErro}>As senhas não coincidem</Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.botao, !senhaPreenchida && styles.botaoDesabilitado]}
            disabled={!senhaPreenchida}
            onPress={handleSalvar}
          >
            <Text style={styles.textoBotao}>Redefinir a senha</Text>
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
    backgroundColor: "#F5F5F5",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#333333",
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
    color: "#000000",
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
  entrada: {
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#FFFFFF",
    color: "#000000",
  },
  entradaErro: {
    borderColor: "#D32F2F",
    borderWidth: 1.5,
  },
  textoErro: {
    color: "#D32F2F",
    fontSize: 11,
    marginTop: 4,
  },
  botao: {
    backgroundColor: "#008018",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  botaoDesabilitado: {
    backgroundColor: "#A5D6A7",
    opacity: 0.7,
  },
  textoBotao: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
