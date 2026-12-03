import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback, { type TipoFeedback } from "@/components/ModalFeedback";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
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
import { cadastrarUsuario } from "../services/usuarioService";

export default function CadastroScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [cpf, setCpf] = useState("");
  const [cpfInvalido, setCpfInvalido] = useState(false);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [exibirSenha, setExibirSenha] = useState(false);
  const [exibirConfirmarSenha, setExibirConfirmarSenha] = useState(false);
  const [aceitoTermos, setAceitoTermos] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const enviando = useRef(false);
  const [feedback, setFeedback] = useState<{
    tipo: TipoFeedback;
    mensagem: string;
  } | null>(null);
  const emailCadastrado = useRef("");

  const fecharFeedback = () => {
    const sucesso = feedback?.tipo === "sucesso";
    setFeedback(null);
    if (sucesso) {
      router.push({
        pathname: "/verificacao" as any,
        params: { email: emailCadastrado.current },
      });
    }
  };

  // Verifica se os documentos foram lidos
  const [documentosLidos, setDocumentosLidos] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      const verificarDocumentos = async () => {
        try {
          const lidos = await AsyncStorage.getItem(
            "@avisaai/documentos_lidos_v1",
          );
          if (ativo) {
            setDocumentosLidos(lidos === "true");
            if (lidos !== "true") setAceitoTermos(false);
          }
        } catch {
          if (ativo) {
            setDocumentosLidos(false);
            setAceitoTermos(false);
          }
        }
      };

      verificarDocumentos();
      return () => {
        ativo = false;
      };
    }, []),
  );

  const temTamanho = senha.length >= 8;
  const temMaiuscula = /[A-Z]/.test(senha);
  const temMinuscula = /[a-z]/.test(senha);
  const temNumero = /[0-9]/.test(senha);
  const temEspecial = /[!@#$%^&*(),.?":{}|<>]/.test(senha);

  const senhaValida =
    temTamanho && temMaiuscula && temMinuscula && temNumero && temEspecial;

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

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

  const mascaraCPF = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .substring(0, 14);
  };

  const mascaraTelefone = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .substring(0, 15);
  };

  const handleCpfChange = (text: string) => {
    setCpf(mascaraCPF(text));
    if (cpfInvalido) setCpfInvalido(false);
  };

  const handleCpfBlur = () => {
    if (cpf.length > 0 && !validarCPF(cpf)) {
      setCpfInvalido(true);
    } else {
      setCpfInvalido(false);
    }
  };

  const formularioValido =
    cpf.length === 14 &&
    validarCPF(cpf) &&
    !cpfInvalido &&
    nome.trim().length > 0 &&
    telefone.length >= 14 &&
    emailValido &&
    senhaValida &&
    confirmarSenha.length > 0 &&
    senha === confirmarSenha &&
    documentosLidos &&
    aceitoTermos;

  const handleCadastro = async () => {
    if (enviando.current || feedback || !formularioValido) return;

    enviando.current = true;
    setCarregando(true);
    Keyboard.dismiss();

    try {
      const emailNormalizado = email.trim().toLowerCase();
      const mensagem = await cadastrarUsuario({
        cpf,
        nome,
        telefone,
        email: emailNormalizado,
        senha,
      });

      emailCadastrado.current = emailNormalizado;
      setFeedback({
        tipo: "sucesso",
        mensagem:
          mensagem ||
          "Cadastro realizado com sucesso! Você receberá um código de verificação no e-mail.",
      });
    } catch (error: unknown) {
      setFeedback({
        tipo: "erro",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      enviando.current = false;
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />

      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        mensagem={feedback?.mensagem ?? ""}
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
          <Text style={[styles.titulo, { color: colors.textoPrincipal }]}>
            Cadastrar-se
          </Text>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              CPF{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              editable={!carregando}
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
              value={cpf}
              onChangeText={handleCpfChange}
              onBlur={handleCpfBlur}
              maxLength={14}
            />
            {cpfInvalido && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                CPF inválido. Verifique os números.
              </Text>
            )}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Nome{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              editable={!carregando}
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
              ]}
              placeholder="Informe seu nome"
              placeholderTextColor={colors.textoSecundario}
              value={nome}
              onChangeText={setNome}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Telefone{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              editable={!carregando}
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
              ]}
              placeholder="(00) 00000-0000"
              placeholderTextColor={colors.textoSecundario}
              keyboardType="phone-pad"
              value={telefone}
              onChangeText={(text) => setTelefone(mascaraTelefone(text))}
              maxLength={15}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              E-mail{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <TextInput
              editable={!carregando}
              style={[
                styles.entrada,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
                email.length > 0 &&
                  !emailValido && { borderColor: colors.erro },
              ]}
              placeholder="Informe um email válido (example@gmail.com)"
              placeholderTextColor={colors.textoSecundario}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            {email.length > 0 && !emailValido && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                Informe um e-mail válido, como nome@exemplo.com.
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
                editable={!carregando}
                style={[styles.entradaSenha, { color: colors.textoPrincipal }]}
                placeholder="Informe sua senha"
                placeholderTextColor={colors.textoSecundario}
                secureTextEntry={!exibirSenha}
                value={senha}
                onChangeText={setSenha}
              />
              <TouchableOpacity
                style={styles.botaoOlho}
                disabled={carregando}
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
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Confirme sua senha{" "}
              <Text style={[styles.asterisco, { color: colors.erro }]}>*</Text>
            </Text>
            <View
              style={[
                styles.containerSenha,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
                confirmarSenha.length > 0 &&
                  senha !== confirmarSenha && { borderColor: colors.erro },
              ]}
            >
              <TextInput
                editable={!carregando}
                style={[styles.entradaSenha, { color: colors.textoPrincipal }]}
                placeholder="Informe novamente a sua senha"
                placeholderTextColor={colors.textoSecundario}
                secureTextEntry={!exibirConfirmarSenha}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
              />
              <TouchableOpacity
                style={styles.botaoOlho}
                disabled={carregando}
                onPress={() => setExibirConfirmarSenha(!exibirConfirmarSenha)}
              >
                <Text style={styles.iconeOlho}>
                  {exibirConfirmarSenha ? "🙈" : "👁️"}
                </Text>
              </TouchableOpacity>
            </View>
            {confirmarSenha.length > 0 && senha !== confirmarSenha && (
              <Text style={[styles.textoErro, { color: colors.erro }]}>
                As senhas não coincidem.
              </Text>
            )}
          </View>

          {/* ACEITE DOS TERMOS */}
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={[
                styles.checkbox,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
                aceitoTermos && {
                  backgroundColor: colors.sucesso,
                  borderColor: colors.sucesso,
                },
                !documentosLidos && { opacity: 0.5 },
              ]}
              disabled={!documentosLidos || carregando}
              onPress={() => setAceitoTermos(!aceitoTermos)}
            >
              {aceitoTermos && <Text style={styles.marcaCheckbox}>✓</Text>}
            </TouchableOpacity>

            <Text
              style={[styles.textoTermos, { color: colors.textoSecundario }]}
            >
              Você concorda com os{" "}
              <Text
                style={[styles.negrito, { color: colors.textoPrincipal }]}
                onPress={() => {
                  if (!carregando) router.push("/termo-uso" as any);
                }}
              >
                termos de uso e política de privacidade da Avisa Aí?
              </Text>
            </Text>
          </View>

          {!documentosLidos && (
            <Text
              style={[
                styles.textoErro,
                { color: colors.textoSecundario, marginBottom: 8 },
              ]}
            >
              Leia os termos de uso e a política de privacidade até o final para
              liberar o aceite.
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.botao,
              { backgroundColor: colors.primario },
              (!formularioValido || carregando) && styles.botaoDesabilitado,
            ]}
            disabled={!formularioValido || carregando || feedback !== null}
            onPress={handleCadastro}
          >
            <View style={styles.conteudoCarregando}>
              {carregando && (
                <ActivityIndicator size="small" color={colors.textoPrimario} />
              )}
              <Text
                style={[styles.textoBotao, { color: colors.textoPrimario }]}
              >
                {carregando ? "Cadastrando..." : "Realizar Cadastro"}
              </Text>
            </View>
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
    paddingVertical: 20,
    flexGrow: 1,
    justifyContent: "space-between",
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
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
    marginBottom: 16,
  },
  grupoEntrada: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  asterisco: {},
  entrada: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  containerErrosSenha: {
    marginTop: 4,
  },
  textoErro: {
    fontSize: 11,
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
    fontSize: 13,
  },
  botaoOlho: {
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  iconeOlho: {
    fontSize: 16,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  marcaCheckbox: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  textoTermos: {
    fontSize: 11,
    flexShrink: 1,
  },
  negrito: {
    fontWeight: "bold",
  },
  botao: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  botaoDesabilitado: {
    opacity: 0.5,
  },
  textoBotao: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
