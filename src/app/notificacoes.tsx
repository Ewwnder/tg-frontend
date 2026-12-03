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

import {
  listarNotificacoes,
  marcarNotificacaoComoLida,
  type NotificacaoResponse,
} from "../services/notificacaoService";

import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback from "@/components/ModalFeedback";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";

export default function NotificacoesScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [notificacoes, setNotificacoes] = useState<NotificacaoResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [erroCarga, setErroCarga] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const [notificacoesProcessando, setNotificacoesProcessando] = useState<
    string[]
  >([]);

  const processando = useRef(new Set<string>());
  const versaoCarga = useRef(0);

  const carregarNotificacoes = useCallback(async () => {
    const versao = ++versaoCarga.current;

    setLoading(true);
    setErroCarga("");

    try {
      const dados = await listarNotificacoes();

      if (versao === versaoCarga.current) {
        setNotificacoes(dados);
      }
    } catch (error: unknown) {
      if (versao === versaoCarga.current) {
        setErroCarga(tratarErroApi(error).message);
      }
    } finally {
      if (versao === versaoCarga.current) {
        setLoading(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarNotificacoes();

      return () => {
        versaoCarga.current++;
      };
    }, [carregarNotificacoes]),
  );

  const lidarComMarcarComoLida = async (id: string) => {
    if (processando.current.has(id)) return;

    processando.current.add(id);

    setNotificacoesProcessando((prev) => [...prev, id]);

    try {
      await marcarNotificacaoComoLida(id);

      setNotificacoes((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, lida: true } : notif,
        ),
      );
    } catch (error: unknown) {
      setFeedback(tratarErroApi(error).message);
    } finally {
      processando.current.delete(id);

      setNotificacoesProcessando((prev) => prev.filter((item) => item !== id));
    }
  };

  const naoVistas = notificacoes.filter((n) => !n.lida);

  const renderizarMensagem = (mensagem: string) => {
    const partes = mensagem.split(
      /(EM_ANDAMENTO|EM ANDAMENTO|CONCLU[IÍ]D[OA]|ARQUIVAD[OA]|PENDENTE)/gi,
    );

    return partes.map((parte, index) => {
      const status = parte
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ /g, "_")
        .toUpperCase();

      let cor: string | undefined;

      switch (status) {
        case "EM_ANDAMENTO":
          cor = colors.alerta;
          break;

        case "CONCLUIDO":
        case "CONCLUIDA":
          cor = colors.sucesso;
          break;

        case "PENDENTE":
          cor = colors.erro;
          break;

        case "ARQUIVADO":
        case "ARQUIVADA":
          cor = colors.textoSecundario;
          break;
      }

      return (
        <Text
          key={index}
          style={cor ? [styles.negrito, { color: cor }] : undefined}
        >
          {parte}
        </Text>
      );
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ModalFeedback
        visivel={feedback !== null}
        tipo="erro"
        mensagem={feedback ?? ""}
        aoFechar={() => setFeedback(null)}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tituloContainer}>
          <Text style={styles.iconeNotificacaoTitulo}>🔔</Text>

          <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
            Notificações
          </Text>
        </View>

        {!loading && !erroCarga && (
          <Text
            style={[
              styles.subtituloNotificacoes,
              { color: colors.textoSecundario },
            ]}
          >
            Você possui{" "}
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>
              {naoVistas.length}{" "}
              {naoVistas.length === 1
                ? "notificação não vista"
                : "notificações não vistas"}
            </Text>
          </Text>
        )}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primario}
            style={{ marginTop: 20 }}
          />
        ) : erroCarga ? (
          <View style={styles.containerErro}>
            <Text style={[styles.tituloErro, { color: colors.erro }]}>
              Não foi possível carregar as notificações.
            </Text>

            <Text
              style={[styles.mensagemErro, { color: colors.textoSecundario }]}
            >
              {erroCarga}
            </Text>

            <TouchableOpacity
              style={[
                styles.botaoTentarNovamente,
                { backgroundColor: colors.primario },
              ]}
              onPress={carregarNotificacoes}
            >
              <Text style={[styles.negrito, { color: colors.textoPrimario }]}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : naoVistas.length === 0 ? (
          <Text
            style={[styles.mensagemVazia, { color: colors.textoSecundario }]}
          >
            Você não possui novas notificações.
          </Text>
        ) : (
          naoVistas.map((item) => {
            const atualizando = notificacoesProcessando.includes(item.id);

            return (
              <View
                key={item.id}
                style={[
                  styles.cardNotificacao,
                  {
                    backgroundColor: colors.superficie,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <TouchableOpacity
                  style={styles.botaoFechar}
                  onPress={() => lidarComMarcarComoLida(item.id)}
                  disabled={atualizando}
                  accessibilityRole="button"
                  accessibilityLabel="Marcar notificação como lida"
                  hitSlop={8}
                >
                  {atualizando ? (
                    <ActivityIndicator size="small" color={colors.primario} />
                  ) : (
                    <Text
                      style={[
                        styles.textoFechar,
                        { color: colors.textoSecundario },
                      ]}
                    >
                      ✕
                    </Text>
                  )}
                </TouchableOpacity>

                <Text
                  style={[
                    styles.textoNotificacao,
                    { color: colors.textoPrincipal },
                  ]}
                >
                  {renderizarMensagem(item.mensagem)}
                </Text>
              </View>
            );
          })
        )}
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
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Meu perfil
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📑</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Ocorrências
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemFooter}>
          <View>
            <Text style={styles.iconeFooter}>🔔</Text>

            {!loading && !erroCarga && naoVistas.length > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.sucesso }]}>
                <Text style={styles.textoBadge}>
                  {naoVistas.length > 99 ? "99+" : naoVistas.length}
                </Text>
              </View>
            )}
          </View>

          <Text
            style={[
              styles.labelFooter,
              styles.ativoFooter,
              { color: colors.primario },
            ]}
          >
            Notificações
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
  },
  tituloContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconeNotificacaoTitulo: {
    fontSize: 32,
    marginRight: 8,
  },
  tituloSecao: {
    fontSize: 26,
    fontWeight: "bold",
  },
  subtituloNotificacoes: {
    fontSize: 16,
    marginBottom: 16,
  },
  negrito: {
    fontWeight: "bold",
  },
  cardNotificacao: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 12,
    borderWidth: 1,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  botaoFechar: {
    position: "absolute",
    top: 8,
    right: 10,
    padding: 4,
    zIndex: 1,
  },
  textoFechar: {
    fontSize: 14,
  },
  textoNotificacao: {
    fontSize: 14,
    lineHeight: 20,
    paddingRight: 16,
  },
  footer: {
    height: 65,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: {
    alignItems: "center",
  },
  iconeFooter: {
    fontSize: 22,
  },
  labelFooter: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 2,
  },
  ativoFooter: {
    fontWeight: "bold",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -10,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  textoBadge: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  mensagemVazia: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
  },
  containerErro: {
    alignItems: "center",
    marginTop: 20,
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
  botaoTentarNovamente: {
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
  },
});
