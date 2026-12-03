import { buscarDadosPerfil } from "@/services/usuarioService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback, { type TipoFeedback } from "@/components/ModalFeedback";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";
import { deslogarUsuario } from "../services/authService";

export default function TelaPerfilScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState("");
  const [saindo, setSaindo] = useState(false);

  const deslogando = useRef(false);
  const versaoCarga = useRef(0);

  const [feedback, setFeedback] = useState<{
    tipo: TipoFeedback;
    titulo?: string;
    mensagem: string;
  } | null>(null);

  const carregarPerfil = useCallback(async () => {
    const versao = ++versaoCarga.current;

    setCarregando(true);
    setErroCarga("");

    try {
      const storedRole = await AsyncStorage.getItem("@avisa_ai_role");

      if (storedRole !== "ADMIN" && storedRole !== "USER") {
        throw new Error("Não foi possível identificar seu perfil de acesso.");
      }

      const perfil = await buscarDadosPerfil();

      if (!perfil || !perfil.id) {
        throw new Error("Não foi possível identificar os dados do usuário.");
      }

      if (versao !== versaoCarga.current) return;

      setRole(storedRole);
      setNome(perfil.nome || "");
      setEmail(perfil.email || "");
    } catch (error: unknown) {
      if (versao !== versaoCarga.current) return;

      setErroCarga(
        error instanceof Error ? error.message : tratarErroApi(error).message,
      );
    } finally {
      if (versao === versaoCarga.current) {
        setCarregando(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarPerfil();

      return () => {
        versaoCarga.current++;
      };
    }, [carregarPerfil]),
  );

  const confirmarLogout = () => {
    if (deslogando.current) return;

    setFeedback({
      tipo: "confirmacao",
      titulo: "Sair da conta?",
      mensagem:
        "Deseja realmente sair da sua conta? Será necessário realizar o login novamente para acessar o aplicativo.",
    });
  };

  const handleLogout = async () => {
    if (deslogando.current) return;

    deslogando.current = true;

    setFeedback(null);
    setSaindo(true);

    try {
      await deslogarUsuario();

      router.replace("/login" as any);
    } catch (error: unknown) {
      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível sair da conta",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      deslogando.current = false;
      setSaindo(false);
    }
  };

  const isAdmin = role === "ADMIN";

  const perfilCarregado = !carregando && !erroCarga && role !== null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        textoBotao={
          feedback?.tipo === "confirmacao" ? "Sair da conta" : "Entendido"
        }
        destrutivo={feedback?.tipo === "confirmacao"}
        aoFechar={() => setFeedback(null)}
        aoConfirmar={
          feedback?.tipo === "confirmacao" ? handleLogout : undefined
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          👤 Meu Perfil
        </Text>

        {carregando ? (
          <View style={styles.containerCarregamento}>
            <ActivityIndicator size="large" color={colors.primario} />

            <Text
              style={[
                styles.textoCarregamento,
                { color: colors.textoSecundario },
              ]}
            >
              Carregando perfil...
            </Text>
          </View>
        ) : erroCarga ? (
          <View style={styles.containerErro}>
            <Text style={[styles.tituloErro, { color: colors.erro }]}>
              Não foi possível carregar seu perfil.
            </Text>

            <Text
              style={[styles.mensagemErro, { color: colors.textoSecundario }]}
            >
              {erroCarga}
            </Text>

            <TouchableOpacity
              style={[styles.botaoEditar, { backgroundColor: colors.primario }]}
              onPress={carregarPerfil}
              disabled={saindo}
            >
              <Text
                style={[
                  styles.textoBotaoEditar,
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
                styles.cardPerfil,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              <Text
                style={[styles.nomeUsuario, { color: colors.textoPrincipal }]}
              >
                {nome || "Nome não informado"}
              </Text>

              <Text
                style={[styles.emailUsuario, { color: colors.textoSecundario }]}
              >
                {email || "E-mail não informado"}
              </Text>

              <View
                style={[
                  styles.badgeRole,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: isAdmin ? colors.primario : colors.sucesso,
                  },
                ]}
              >
                <Text
                  style={[styles.textoBadge, { color: colors.textoPrincipal }]}
                >
                  {isAdmin ? "⚙️ ADMINISTRADOR" : "👤 CIDADÃO"}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.botaoEditar, { backgroundColor: colors.primario }]}
              onPress={() => router.push("/modificacao-dados" as any)}
              disabled={saindo}
            >
              <Text
                style={[
                  styles.textoBotaoEditar,
                  { color: colors.textoPrimario },
                ]}
              >
                Alterar Dados
              </Text>
            </TouchableOpacity>

            {isAdmin && (
              <View
                style={[
                  styles.containerAdmin,
                  {
                    backgroundColor: colors.superficie,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <Text style={[styles.tituloAdmin, { color: colors.primario }]}>
                  Painel Administrativo
                </Text>

                <TouchableOpacity
                  style={[
                    styles.botaoAdmin,
                    { backgroundColor: colors.primario },
                  ]}
                  onPress={() => router.push("/listar-categorias-admin" as any)}
                  disabled={saindo}
                >
                  <Text
                    style={[
                      styles.textoBotaoAdmin,
                      { color: colors.textoPrimario },
                    ]}
                  >
                    🗂️ Gerenciar Categorias
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.botaoAdmin,
                    { backgroundColor: colors.primario },
                  ]}
                  onPress={() =>
                    router.push("/listar-ocorrencias-cidadao" as any)
                  }
                  disabled={saindo}
                >
                  <Text
                    style={[
                      styles.textoBotaoAdmin,
                      { color: colors.textoPrimario },
                    ]}
                  >
                    📋 Gerenciar Ocorrências
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.botaoAdmin,
                    { backgroundColor: colors.primario },
                  ]}
                  onPress={() => router.push("/gerar-relatorio" as any)}
                  disabled={saindo}
                >
                  <Text
                    style={[
                      styles.textoBotaoAdmin,
                      { color: colors.textoPrimario },
                    ]}
                  >
                    📄 Gerar Relatório
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        <TouchableOpacity
          style={[
            styles.botaoLogout,
            { backgroundColor: colors.erro },
            saindo && { opacity: 0.7 },
          ]}
          onPress={confirmarLogout}
          disabled={saindo}
        >
          {saindo ? (
            <View style={styles.conteudoCarregando}>
              <ActivityIndicator size="small" color="#FFFFFF" />

              <Text style={styles.textoBotaoLogout}>Saindo...</Text>
            </View>
          ) : (
            <Text style={styles.textoBotaoLogout}>Sair da Conta</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.superficie,
            borderTopColor: colors.borda,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.itemFooter}
          disabled={saindo}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>

          <Text
            style={[
              styles.labelFooter,
              styles.ativoFooter,
              { color: colors.primario },
            ]}
          >
            Meu perfil
          </Text>
        </TouchableOpacity>

        {perfilCarregado && !isAdmin && (
          <TouchableOpacity
            style={styles.itemFooter}
            disabled={saindo}
            onPress={() => router.push("/tela-geral" as any)}
          >
            <Text style={styles.iconeFooter}>🗺️</Text>

            <Text
              style={[styles.labelFooter, { color: colors.textoPrincipal }]}
            >
              Mapa
            </Text>
          </TouchableOpacity>
        )}

        {perfilCarregado &&
          (isAdmin ? (
            <TouchableOpacity
              style={styles.itemFooter}
              disabled={saindo}
              onPress={() => router.push("/listar-categorias-admin" as any)}
            >
              <Text style={styles.iconeFooter}>🗂️</Text>

              <Text
                style={[styles.labelFooter, { color: colors.textoPrincipal }]}
              >
                Categorias
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.itemFooter}
              disabled={saindo}
              onPress={() => router.push("/notificacoes" as any)}
            >
              <Text style={styles.iconeFooter}>🔔</Text>

              <Text
                style={[styles.labelFooter, { color: colors.textoPrincipal }]}
              >
                Notificações
              </Text>
            </TouchableOpacity>
          ))}
      </View>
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
  cardPerfil: {
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
  },
  nomeUsuario: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  emailUsuario: {
    fontSize: 14,
    marginBottom: 10,
  },
  badgeRole: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: "bold",
  },
  botaoEditar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  textoBotaoEditar: {
    fontSize: 16,
    fontWeight: "bold",
  },
  containerAdmin: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  tituloAdmin: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
  },
  botaoAdmin: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoAdmin: {
    fontSize: 14,
    fontWeight: "bold",
  },
  botaoLogout: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoLogout: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  footer: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: {
    alignItems: "center",
  },
  iconeFooter: {
    fontSize: 18,
  },
  labelFooter: {
    fontSize: 11,
    marginTop: 2,
  },
  ativoFooter: {
    fontWeight: "bold",
  },
  containerCarregamento: {
    alignItems: "center",
    paddingVertical: 30,
    marginBottom: 16,
  },
  textoCarregamento: {
    fontSize: 14,
    marginTop: 10,
  },
  containerErro: {
    marginVertical: 16,
  },
  tituloErro: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  mensagemErro: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 16,
  },
  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
