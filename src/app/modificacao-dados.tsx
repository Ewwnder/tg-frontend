import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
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

import {
  atualizarUsuario,
  buscarDadosPerfil,
} from "../services/usuarioService";

import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback from "@/components/ModalFeedback";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";

export default function ModificacaoDadosScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [id, setId] = useState("");
  const [cpf, setCpf] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");

  const [emailOriginal, setEmailOriginal] = useState("");

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [editarSenha, setEditarSenha] = useState(false);
  const [exibirCpf, setExibirCpf] = useState(false);
  const [exibirSenhaAtual, setExibirSenhaAtual] = useState(false);
  const [exibirNovaSenha, setExibirNovaSenha] = useState(false);
  const [exibirConfirmarSenha, setExibirConfirmarSenha] = useState(false);

  // Oculta os dados novamente quando a tela perde o foco.
  useFocusEffect(
    useCallback(() => {
      return () => {
        setExibirCpf(false);
        setExibirSenhaAtual(false);
        setExibirNovaSenha(false);
        setExibirConfirmarSenha(false);
      };
    }, []),
  );

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  type Campo =
    | "nome"
    | "email"
    | "telefone"
    | "senhaAtual"
    | "novaSenha"
    | "confirmarSenha";
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [erroCarga, setErroCarga] = useState("");
  const [feedback, setFeedback] = useState<{
    tipo: "erro" | "sucesso";
    mensagem: string;
    emailNovo?: string;
  } | null>(null);
  const enviando = useRef(false);
  const [mensagemRapida, setMensagemRapida] = useState("");

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (!mensagemRapida) return;
    const timer = setTimeout(() => router.back(), 2500);
    return () => clearTimeout(timer);
  }, [mensagemRapida, router]);

  async function carregarDados() {
    setCarregando(true);
    setErroCarga("");
    try {
      const perfil = await buscarDadosPerfil();
      if (!perfil.id) {
        setErroCarga("Não foi possível identificar seu usuário.");
        return;
      }
      setId(perfil.id);
      setCpf(perfil.cpf || "");
      setNome(perfil.nome || "");
      setEmail(perfil.email || "");
      setEmailOriginal(perfil.email || "");
      setTelefone(perfil.telefone || "");
    } catch (error: unknown) {
      setErroCarga(tratarErroApi(error).message);
    } finally {
      setCarregando(false);
    }
  }

  function limparErro(campo: Campo) {
    setErros((anterior) => ({ ...anterior, [campo]: undefined }));
  }

  function validarDados(): boolean {
    const novos: Partial<Record<Campo, string>> = {};
    if (!nome.trim()) novos.nome = "Informe seu nome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      novos.email = "Informe um e-mail válido.";
    }
    if (![10, 11].includes(telefone.replace(/\D/g, "").length)) {
      novos.telefone = "Informe um telefone com DDD válido.";
    }
    if (!senhaAtual.trim()) novos.senhaAtual = "Informe sua senha atual.";
    if (editarSenha) {
      if (
        novaSenha.length < 8 ||
        !/[A-Z]/.test(novaSenha) ||
        !/[a-z]/.test(novaSenha) ||
        !/\d/.test(novaSenha) ||
        !/[!@#$%^&*(),.?":{}|<>]/.test(novaSenha)
      ) {
        novos.novaSenha =
          "Use no mínimo 8 caracteres, uma letra maiúscula, uma minúscula, um número e um caractere especial.";
      } else if (novaSenha === senhaAtual) {
        novos.novaSenha = "A nova senha deve ser diferente da atual.";
      }
      if (!confirmarSenha || novaSenha !== confirmarSenha) {
        novos.confirmarSenha = "As senhas não coincidem.";
      }
    }
    setErros(novos);
    return Object.keys(novos).length === 0;
  }

  const bloqueado = salvando || !!feedback || !!mensagemRapida;

  const cpfLimpo = cpf.replace(/\D/g, "");
  const cpfCompleto = cpfLimpo.length === 11;
  const cpfFormatado = cpfCompleto
    ? cpfLimpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4")
    : cpf;
  const cpfOculto = cpfCompleto
    ? cpfLimpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "***.$2.$3-**")
    : cpf ? "***.***.***-**" : "";

  function fecharFeedback() {
    const atual = feedback;
    setFeedback(null);

    if (atual?.tipo === "sucesso" && atual.emailNovo) {
      router.replace({
        pathname: "/verificacao",
        params: {
          email: atual.emailNovo,
          origem: "atualizacao",
        },
      });
    }
  }

  async function handleSalvar() {
    if (bloqueado || enviando.current || !id || !validarDados()) return;
    enviando.current = true;
    setSalvando(true);
    Keyboard.dismiss();
    const emailNovo = email.trim().toLowerCase();
    const emailFoiAlterado = emailNovo !== emailOriginal.trim().toLowerCase();
    try {
      await atualizarUsuario(id, {
        nome: nome.trim(),
        email: emailNovo,
        telefone,
        senhaAtual,
        ...(editarSenha ? { novaSenha } : {}),
        ...(editarSenha ? { confirmarNovaSenha: confirmarSenha } : {}),
      });
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
      setEditarSenha(false);
      setExibirCpf(false);
      setExibirSenhaAtual(false);
      setExibirNovaSenha(false);
      setExibirConfirmarSenha(false);
      if (emailFoiAlterado) {
        setFeedback({
          tipo: "sucesso",
          mensagem: "Um código foi enviado para seu novo endereço de e-mail.",
          emailNovo,
        });
      } else {
        setMensagemRapida("Seus dados foram atualizados com sucesso!");
      }
    } catch (error: unknown) {
      setFeedback({ tipo: "erro", mensagem: tratarErroApi(error).message });
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          {
            backgroundColor: colors.fundo,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primario} />
        <Text style={{ color: colors.textoPrincipal }}>
          Carregando dados...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ModalFeedback
        visivel={!!feedback}
        tipo={feedback?.tipo ?? "erro"}
        mensagem={feedback?.mensagem ?? ""}
        titulo={feedback?.emailNovo ? "Confirmação de e-mail" : undefined}
        textoBotao={feedback?.emailNovo ? "Continuar" : undefined}
        aoFechar={fecharFeedback}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Modificar Dados
        </Text>

        {erroCarga ? (
          <View>
            <Text
              style={{
                color: colors.erro,
                textAlign: "center",
                marginBottom: 12,
              }}
            >
              {erroCarga}
            </Text>
            <TouchableOpacity
              style={[styles.botaoSalvar, { backgroundColor: colors.primario }]}
              onPress={carregarDados}
            >
              <Text
                style={[
                  styles.textoBotaoSalvar,
                  { color: colors.textoPrimario },
                ]}
              >
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View
              style={[
                styles.formContainer,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                CPF (Não pode ser alterado):
              </Text>

              <View
                style={[
                  styles.containerComOlho,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <TextInput
                  style={[styles.entradaComOlho, { color: colors.textoSecundario }]}
                  value={exibirCpf ? cpfFormatado : cpfOculto}
                  editable={false}
                  accessibilityLabel="CPF cadastrado"
                />
                <TouchableOpacity
                  style={styles.botaoOlho}
                  onPress={() => setExibirCpf((anterior) => !anterior)}
                  disabled={bloqueado || !cpfCompleto}
                  accessibilityRole="button"
                  accessibilityLabel={exibirCpf ? "Ocultar CPF" : "Mostrar CPF"}
                >
                  <Ionicons
                    name={exibirCpf ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={colors.textoSecundario}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                Nome:
              </Text>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.superficie,
                    color: colors.textoPrincipal,
                    borderColor: erros.nome ? colors.erro : colors.borda,
                  },
                ]}
                value={nome}
                onChangeText={(texto) => {
                  setNome(texto);
                  limparErro("nome");
                }}
                editable={!bloqueado}
                placeholder="Digite seu nome"
                placeholderTextColor={colors.textoSecundario}
              />
              {!!erros.nome && (
                <Text style={[styles.textoErro, { color: colors.erro }]}>
                  {erros.nome}
                </Text>
              )}

              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                E-mail:
              </Text>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.superficie,
                    color: colors.textoPrincipal,
                    borderColor: erros.email ? colors.erro : colors.borda,
                  },
                ]}
                value={email}
                onChangeText={(texto) => {
                  setEmail(texto);
                  limparErro("email");
                }}
                editable={!bloqueado}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Digite seu e-mail"
                placeholderTextColor={colors.textoSecundario}
              />
              {!!erros.email && (
                <Text style={[styles.textoErro, { color: colors.erro }]}>
                  {erros.email}
                </Text>
              )}

              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                Telefone:
              </Text>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.superficie,
                    color: colors.textoPrincipal,
                    borderColor: erros.telefone ? colors.erro : colors.borda,
                  },
                ]}
                value={telefone}
                onChangeText={(texto) => {
                  setTelefone(texto);
                  limparErro("telefone");
                }}
                editable={!bloqueado}
                keyboardType="phone-pad"
                placeholder="Digite seu telefone"
                placeholderTextColor={colors.textoSecundario}
              />
              {!!erros.telefone && (
                <Text style={[styles.textoErro, { color: colors.erro }]}>
                  {erros.telefone}
                </Text>
              )}

              <TouchableOpacity
                style={[styles.botaoSenha, { borderColor: colors.primario }]}
                disabled={bloqueado}
                onPress={() => {
                  limparErro("novaSenha");
                  limparErro("confirmarSenha");
                  setEditarSenha(!editarSenha);
                  setNovaSenha("");
                  setConfirmarSenha("");
                  setExibirNovaSenha(false);
                  setExibirConfirmarSenha(false);
                }}
              >
                <Text style={{ color: colors.primario, fontWeight: "bold" }}>
                  {editarSenha ? "Cancelar edição de senha" : "Editar senha"}
                </Text>
              </TouchableOpacity>

              {editarSenha && (
                <>
                  <Text
                    style={[styles.label, { color: colors.textoPrincipal }]}
                  >
                    Nova senha:
                  </Text>

                  <View
                    style={[
                      styles.containerComOlho,
                      {
                        backgroundColor: colors.superficie,
                        borderColor: erros.novaSenha ? colors.erro : colors.borda,
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.entradaComOlho, { color: colors.textoPrincipal }]}
                      value={novaSenha}
                      onChangeText={(texto) => {
                        setNovaSenha(texto);
                        limparErro("novaSenha");
                      }}
                      editable={!bloqueado}
                      secureTextEntry={!exibirNovaSenha}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="Digite sua nova senha"
                      placeholderTextColor={colors.textoSecundario}
                    />
                    <TouchableOpacity
                      style={styles.botaoOlho}
                      onPress={() => setExibirNovaSenha((anterior) => !anterior)}
                      disabled={bloqueado}
                      accessibilityRole="button"
                      accessibilityLabel={exibirNovaSenha ? "Ocultar nova senha" : "Mostrar nova senha"}
                    >
                      <Ionicons
                        name={exibirNovaSenha ? "eye-off-outline" : "eye-outline"}
                        size={22}
                        color={colors.textoSecundario}
                      />
                    </TouchableOpacity>
                  </View>
                  {!!erros.novaSenha && (
                    <Text style={[styles.textoErro, { color: colors.erro }]}>
                      {erros.novaSenha}
                    </Text>
                  )}

                  <Text
                    style={[styles.label, { color: colors.textoPrincipal }]}
                  >
                    Confirmar nova senha:
                  </Text>

                  <View
                    style={[
                      styles.containerComOlho,
                      {
                        backgroundColor: colors.superficie,
                        borderColor: erros.confirmarSenha ? colors.erro : colors.borda,
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.entradaComOlho, { color: colors.textoPrincipal }]}
                      value={confirmarSenha}
                      onChangeText={(texto) => {
                        setConfirmarSenha(texto);
                        limparErro("confirmarSenha");
                      }}
                      editable={!bloqueado}
                      secureTextEntry={!exibirConfirmarSenha}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="Confirme sua nova senha"
                      placeholderTextColor={colors.textoSecundario}
                    />
                    <TouchableOpacity
                      style={styles.botaoOlho}
                      onPress={() => setExibirConfirmarSenha((anterior) => !anterior)}
                      disabled={bloqueado}
                      accessibilityRole="button"
                      accessibilityLabel={exibirConfirmarSenha ? "Ocultar confirmação da nova senha" : "Mostrar confirmação da nova senha"}
                    >
                      <Ionicons
                        name={exibirConfirmarSenha ? "eye-off-outline" : "eye-outline"}
                        size={22}
                        color={colors.textoSecundario}
                      />
                    </TouchableOpacity>
                  </View>
                  {!!erros.confirmarSenha && (
                    <Text style={[styles.textoErro, { color: colors.erro }]}>
                      {erros.confirmarSenha}
                    </Text>
                  )}
                </>
              )}

              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                Senha atual:
              </Text>

              <View
                style={[
                  styles.containerComOlho,
                  {
                    backgroundColor: colors.superficie,
                    borderColor: erros.senhaAtual ? colors.erro : colors.borda,
                  },
                ]}
              >
                <TextInput
                  style={[styles.entradaComOlho, { color: colors.textoPrincipal }]}
                  value={senhaAtual}
                  onChangeText={(texto) => {
                    setSenhaAtual(texto);
                    limparErro("senhaAtual");
                  }}
                  editable={!bloqueado}
                  secureTextEntry={!exibirSenhaAtual}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Digite sua senha atual"
                  placeholderTextColor={colors.textoSecundario}
                />
                <TouchableOpacity
                  style={styles.botaoOlho}
                  onPress={() => setExibirSenhaAtual((anterior) => !anterior)}
                  disabled={bloqueado}
                  accessibilityRole="button"
                  accessibilityLabel={exibirSenhaAtual ? "Ocultar senha atual" : "Mostrar senha atual"}
                >
                  <Ionicons
                    name={exibirSenhaAtual ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={colors.textoSecundario}
                  />
                </TouchableOpacity>
              </View>
              {!!erros.senhaAtual && (
                <Text style={[styles.textoErro, { color: colors.erro }]}>
                  {erros.senhaAtual}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.botaoSalvar,
                { backgroundColor: colors.primario },
                salvando && { opacity: 0.7 },
              ]}
              disabled={bloqueado || !id}
              onPress={handleSalvar}
            >
              <Text
                style={[
                  styles.textoBotaoSalvar,
                  { color: colors.textoPrimario },
                ]}
              >
                {salvando ? "Salvando..." : "Salvar Alterações"}
              </Text>
            </TouchableOpacity>
            {!!mensagemRapida && (
              <View
                accessibilityLiveRegion="polite"
                style={[styles.snackbar, { backgroundColor: colors.sucesso }]}
              >
                <Text style={{ color: "#FFFFFF", textAlign: "center" }}>
                  {mensagemRapida}
                </Text>
              </View>
            )}
          </>
        )}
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
    paddingBottom: 30,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  formContainer: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    fontSize: 14,
  },
  containerComOlho: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 14,
  },
  entradaComOlho: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  botaoOlho: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  textoErro: { fontSize: 12, lineHeight: 18, marginTop: -9, marginBottom: 12 },
  snackbar: { padding: 12, borderRadius: 8, marginTop: 12 },
  botaoSenha: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginBottom: 18,
  },
  botaoSalvar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoSalvar: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
