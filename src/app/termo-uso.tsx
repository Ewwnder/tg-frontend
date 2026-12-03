import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ModalFeedback from "@/components/ModalFeedback";
import { politicaPrivacidade, termosUso } from "../constants/documentos";
import { useTheme } from "../context/ThemeContext";

export const CHAVE_LEITURA_DOCUMENTOS = "@avisaai/documentos_lidos_v1";

type TipoDocumento = "politica" | "termos";

export default function TermoUsoScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [politicaLida, setPoliticaLida] = useState(false);
  const [termosLidos, setTermosLidos] = useState(false);

  const [salvando, setSalvando] = useState(false);
  const enviando = useRef(false);

  const [medidas, setMedidas] = useState({
    politica: {
      alturaVisivel: 0,
      alturaConteudo: 0,
    },
    termos: {
      alturaVisivel: 0,
      alturaConteudo: 0,
    },
  });

  const [feedback, setFeedback] = useState<{
    tipo: "sucesso" | "erro" | "aviso";
    titulo: string;
    mensagem: string;
  } | null>(null);

  const leituraCompleta = politicaLida && termosLidos;

  const quantidadeLidos = Number(politicaLida) + Number(termosLidos);

  const progresso = quantidadeLidos * 50;

  const atualizarMedida = (
    tipo: TipoDocumento,
    campo: "alturaVisivel" | "alturaConteudo",
    valor: number,
  ) => {
    setMedidas((anterior) => ({
      ...anterior,
      [tipo]: {
        ...anterior[tipo],
        [campo]: valor,
      },
    }));
  };

  const marcarComoLido = (tipo: TipoDocumento) => {
    if (tipo === "politica") {
      setPoliticaLida(true);
    } else {
      setTermosLidos(true);
    }
  };

  const verificarFinal = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
    tipo: TipoDocumento,
  ) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height <= 0 || contentSize.height <= 0) {
      return;
    }

    const chegouAoFinal =
      contentOffset.y + layoutMeasurement.height >= contentSize.height - 5;

    if (chegouAoFinal) {
      marcarComoLido(tipo);
    }
  };

  const fecharFeedback = () => {
    const sucesso = feedback?.tipo === "sucesso";

    setFeedback(null);

    if (sucesso) {
      router.back();
    }
  };

  const concluirLeitura = async () => {
    if (enviando.current || feedback) return;

    if (!leituraCompleta) {
      setFeedback({
        tipo: "aviso",
        titulo: "Leitura incompleta",
        mensagem:
          "É necessário concluir a leitura dos dois documentos antes de continuar.",
      });

      return;
    }

    enviando.current = true;
    setSalvando(true);

    try {
      await AsyncStorage.setItem(CHAVE_LEITURA_DOCUMENTOS, "true");

      setFeedback({
        tipo: "sucesso",
        titulo: "Leitura concluída",
        mensagem:
          "Você concluiu a etapa de leitura dos dois documentos. Agora pode voltar ao cadastro para confirmar o aceite.",
      });
    } catch (error: unknown) {
      console.error("Erro ao salvar conclusão da leitura:", error);

      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível concluir a leitura",
        mensagem:
          "Não foi possível salvar a conclusão da leitura. Tente novamente.",
      });
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  };

  const renderDocumento = (
    titulo: string,
    descricao: string,
    conteudo: string,
    concluido: boolean,
    tipo: TipoDocumento,
  ) => {
    const { alturaVisivel, alturaConteudo } = medidas[tipo];

    const documentoSemRolagem =
      alturaVisivel > 0 &&
      alturaConteudo > 0 &&
      alturaConteudo <= alturaVisivel + 1;

    return (
      <View
        style={[
          styles.documento,
          {
            backgroundColor: colors.superficie,
            borderColor: colors.borda,
          },
        ]}
      >
        <View style={styles.cabecalhoDocumento}>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.tituloDocumento, { color: colors.textoPrincipal }]}
            >
              {titulo}
            </Text>

            <Text
              style={[
                styles.descricaoDocumento,
                { color: colors.textoSecundario },
              ]}
            >
              {descricao}
            </Text>
          </View>

          <View
            style={[
              styles.status,
              {
                backgroundColor: concluido ? colors.sucesso : colors.borda,
              },
            ]}
          >
            <Text
              style={[
                styles.textoStatus,
                {
                  color: concluido ? "#FFFFFF" : colors.textoPrincipal,
                },
              ]}
            >
              {concluido ? "✓ Lido" : "Pendente"}
            </Text>
          </View>
        </View>

        <View style={[styles.areaDocumento, { borderColor: colors.borda }]}>
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            scrollEventThrottle={16}
            onLayout={(event) =>
              atualizarMedida(
                tipo,
                "alturaVisivel",
                event.nativeEvent.layout.height,
              )
            }
            onScroll={(event) => verificarFinal(event, tipo)}
            onContentSizeChange={(_, altura) =>
              atualizarMedida(tipo, "alturaConteudo", altura)
            }
          >
            <Text
              style={[styles.textoDocumento, { color: colors.textoPrincipal }]}
            >
              {conteudo}
            </Text>
          </ScrollView>
        </View>

        <Text
          style={[
            styles.instrucao,
            {
              color: concluido ? colors.sucesso : colors.textoSecundario,
            },
          ]}
        >
          {concluido
            ? "✓ Você concluiu a etapa de leitura deste documento."
            : documentoSemRolagem
              ? "Leia o documento acima e confirme sua leitura."
              : "Role este documento até o final para concluir a leitura."}
        </Text>

        {documentoSemRolagem && !concluido && (
          <TouchableOpacity
            style={styles.botaoConfirmarLeitura}
            onPress={() => marcarComoLido(tipo)}
            disabled={salvando}
          >
            <Text
              style={{
                color: colors.primario,
                fontWeight: "bold",
                fontSize: 12,
              }}
            >
              Confirmar leitura deste documento
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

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

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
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
            Termos de Uso e Privacidade
          </Text>

          <Text style={[styles.descricao, { color: colors.textoSecundario }]}>
            Leia os dois documentos abaixo. É necessário concluir a leitura de
            cada um para liberar o aceite no cadastro.
          </Text>

          <View
            style={[
              styles.progressoContainer,
              { backgroundColor: colors.fundo },
            ]}
          >
            <View style={styles.progressoCabecalho}>
              <Text
                style={[
                  styles.textoProgresso,
                  { color: colors.textoPrincipal },
                ]}
              >
                Progresso da leitura
              </Text>

              <Text style={[styles.porcentagem, { color: colors.primario }]}>
                {progresso}%
              </Text>
            </View>

            <View
              style={[styles.barraFundo, { backgroundColor: colors.borda }]}
            >
              <View
                style={[
                  styles.barra,
                  {
                    width: `${progresso}%`,
                    backgroundColor: colors.sucesso,
                  },
                ]}
              />
            </View>

            <Text
              style={[styles.textoPequeno, { color: colors.textoSecundario }]}
            >
              {quantidadeLidos} de 2 documentos lidos
            </Text>
          </View>

          {renderDocumento(
            "1. Política de Privacidade",
            "Como os dados pessoais são coletados, utilizados e protegidos.",
            politicaPrivacidade,
            politicaLida,
            "politica",
          )}

          {renderDocumento(
            "2. Termos e Condições Gerais de Uso",
            "Regras para utilização do aplicativo Avisa Aí.",
            termosUso,
            termosLidos,
            "termos",
          )}

          <View style={[styles.aviso, { backgroundColor: colors.fundo }]}>
            <Text
              style={[styles.textoAviso, { color: colors.textoSecundario }]}
            >
              {leituraCompleta
                ? "Você concluiu a etapa de leitura dos dois documentos. Conclua para voltar ao cadastro."
                : "A leitura completa dos dois documentos é necessária para liberar o aceite."}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.botao,
              {
                backgroundColor: leituraCompleta
                  ? colors.primario
                  : colors.borda,
                opacity: !leituraCompleta || salvando ? 0.55 : 1,
              },
            ]}
            disabled={!leituraCompleta || salvando || feedback !== null}
            onPress={concluirLeitura}
          >
            {salvando ? (
              <View style={styles.conteudoCarregando}>
                <ActivityIndicator size="small" color={colors.textoPrimario} />

                <Text
                  style={[styles.textoBotao, { color: colors.textoPrimario }]}
                >
                  Salvando...
                </Text>
              </View>
            ) : (
              <Text
                style={[
                  styles.textoBotao,
                  {
                    color: leituraCompleta
                      ? colors.textoPrimario
                      : colors.textoSecundario,
                  },
                ]}
              >
                Concluir leitura e voltar
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scroll: {
    paddingVertical: 20,
    flexGrow: 1,
    justifyContent: "space-between",
  },

  card: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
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
    marginBottom: 12,
  },

  descricao: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 20,
  },

  progressoContainer: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 22,
  },

  progressoCabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  textoProgresso: {
    fontSize: 13,
    fontWeight: "600",
  },

  porcentagem: {
    fontSize: 13,
    fontWeight: "bold",
  },

  barraFundo: {
    height: 8,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 8,
  },

  barra: {
    height: "100%",
    borderRadius: 10,
  },

  textoPequeno: {
    fontSize: 11,
  },

  documento: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 22,
  },

  cabecalhoDocumento: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },

  tituloDocumento: {
    fontSize: 15,
    fontWeight: "bold",
  },

  descricaoDocumento: {
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },

  status: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  textoStatus: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  areaDocumento: {
    height: 420,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },

  textoDocumento: {
    padding: 18,
    fontSize: 13,
    lineHeight: 23,
    textAlign: "justify",
  },

  instrucao: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
  },

  aviso: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },

  textoAviso: {
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
  },

  botao: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  textoBotao: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },

  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  botaoConfirmarLeitura: {
    alignItems: "center",
    paddingVertical: 10,
    marginTop: 4,
  },
});
