import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback from "@/components/ModalFeedback";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";
import {
  avaliarOcorrencia,
  buscarOcorrenciaPorId,
} from "../services/ocorrenciaService";
type TipoAvaliacao = "POSITIVA" | "NEGATIVA";

interface HistoricoAtualizacaoResponse {
  status: string;
  descricao: string;
  urlFoto: string | null;
  responsavelNome: string | null;
  dataEnvio: string;
}

interface OcorrenciaCompletaResponse {
  codigoOcorrencia: string;
  categoriaNome: string;
  descricao: string;
  dataOcorrencia: string;
  urlFoto: string | null;
  localizacao: {
    logradouro?: string;
    bairro?: string;
    cidade?: string;
    estado?: string;
    latitude?: number | string;
    longitude?: number | string;
  } | null;
  avaliacoesPositivas: number | null;
  avaliacoesNegativas: number | null;
  statusOcorrencia: string;
  grauCriticidade: string;
  prazoMaximo: string | null;
  historicoAtualizacoes: HistoricoAtualizacaoResponse[] | null;
  usuarioLogadoJaAvaliou: boolean;
  tipoAvaliacao: TipoAvaliacao | null;
}

const formatarData = (valor?: string | null): string => {
  if (!valor) return "Não informado";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Data indisponível";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizarStatus = (status?: string | null) =>
  (status ?? "")
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_");

const formatarStatus = (status?: string | null): string => {
  switch (normalizarStatus(status)) {
    case "PENDENTE":
      return "Pendente";
    case "EM_ANDAMENTO":
      return "Em andamento";
    case "CONCLUIDO":
    case "CONCLUIDA":
      return "Concluído";
    case "ARQUIVADO":
    case "ARQUIVADA":
      return "Arquivado";
    default:
      return status || "Não informado";
  }
};

export default function DetalhesOcorrenciaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();
  const ocorrenciaId = typeof params.id === "string" ? params.id : "";
  const [ocorrencia, setOcorrencia] =
    useState<OcorrenciaCompletaResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [avaliando, setAvaliando] = useState(false);
  const [avaliacaoEnviada, setAvaliacaoEnviada] =
    useState<TipoAvaliacao | null>(null);
  const [erroCarga, setErroCarga] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mensagemRapida, setMensagemRapida] = useState("");
  const enviando = useRef(false);
  const historico = ocorrencia?.historicoAtualizacoes ?? [];
  const jaAvaliou =
    ocorrencia?.usuarioLogadoJaAvaliou === true || avaliacaoEnviada !== null;
  const tipoSelecionado = avaliacaoEnviada ?? ocorrencia?.tipoAvaliacao;
  const podeAvaliar = !!ocorrencia && !carregando && !avaliando && !erroCarga;
  const podeSelecionar = (tipo: TipoAvaliacao) =>
    podeAvaliar && tipoSelecionado !== tipo;

  useEffect(() => {
    if (!mensagemRapida) return;
    const timer = setTimeout(() => setMensagemRapida(""), 3500);
    return () => clearTimeout(timer);
  }, [mensagemRapida]);
  // Controle do Accordion
  const [historicoAberto, setHistoricoAberto] = useState(false);
  // =================================================
  // HABILITAR ANIMAÇÃO NO ANDROID
  // =================================================
  useEffect(() => {
    if (
      Platform.OS === "android" &&
      UIManager.setLayoutAnimationEnabledExperimental
    ) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);
  // =================================================
  // CARREGAR OCORRÊNCIA
  // =================================================
  useEffect(() => {
    setOcorrencia(null);
    setAvaliacaoEnviada(null);
    setHistoricoAberto(false);
    void carregarDetalhes();
  }, [ocorrenciaId]);

  const carregarDetalhes = async () => {
    setCarregando(true);
    setErroCarga("");
    try {
      if (!ocorrenciaId) {
        setErroCarga("Identificador da ocorrência não informado.");
        return;
      }
      const dados: OcorrenciaCompletaResponse =
        await buscarOcorrenciaPorId(ocorrenciaId);
      setOcorrencia(dados);
      setAvaliacaoEnviada(null);
    } catch (error: unknown) {
      setErroCarga(tratarErroApi(error).message);
    } finally {
      setCarregando(false);
    }
  };

  const handleAvaliar = async (tipo: TipoAvaliacao) => {
    if (!podeSelecionar(tipo) || enviando.current) return;
    enviando.current = true;
    setAvaliando(true);
    try {
      await avaliarOcorrencia(ocorrenciaId, tipo);
      setAvaliacaoEnviada(tipo);
      setMensagemRapida(
        jaAvaliou
          ? "Avaliação alterada com sucesso!"
          : "Avaliação registrada com sucesso!",
      );
      await carregarDetalhes();
    } catch (error: unknown) {
      setFeedback(tratarErroApi(error).message);
    } finally {
      enviando.current = false;
      setAvaliando(false);
    }
  };
  // =================================================
  // EXPANDIR / RECOLHER HISTÓRICO
  // =================================================
  const alternarHistorico = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setHistoricoAberto((estado) => !estado);
  };
  // =================================================
  // CORES DOS STATUS
  // =================================================
  const obterCorStatus = (status?: string | null) => {
    switch (normalizarStatus(status)) {
      case "PENDENTE":
        return colors.alerta;
      case "EM_ANDAMENTO":
        return colors.primario;
      case "CONCLUIDO":
      case "CONCLUIDA":
        return colors.sucesso;
      case "ARQUIVADO":
      case "ARQUIVADA":
        return colors.textoSecundario;
      default:
        return colors.textoSecundario;
    }
  };
  // =================================================
  // TELA
  // =================================================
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
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          🔍 Detalhes da Ocorrência
        </Text>
        {carregando ? (
          <ActivityIndicator
            size="large"
            color={colors.primario}
            style={{ marginTop: 20 }}
          />
        ) : erroCarga ? (
          <View style={{ gap: 12, marginTop: 20 }}>
            <Text style={{ color: colors.erro, textAlign: "center" }}>
              {erroCarga}
            </Text>
            {!!ocorrenciaId && (
              <TouchableOpacity
                style={[
                  styles.botaoVoltarLista,
                  { backgroundColor: colors.primario },
                ]}
                onPress={carregarDetalhes}
              >
                <Text
                  style={[
                    styles.textoBotaoVoltar,
                    { color: colors.textoPrimario },
                  ]}
                >
                  Tentar novamente
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => router.back()}>
              <Text
                style={{ color: colors.textoPrincipal, textAlign: "center" }}
              >
                Voltar
              </Text>
            </TouchableOpacity>
          </View>
        ) : ocorrencia ? (
          <>
            {/* =================================
                            CARD DE DETALHES
                        ================================= */}
            <View
              style={[
                styles.cardDetalhe,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              {/* CATEGORIA */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Categoria:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                {ocorrencia?.categoriaNome || "Categoria não informada"}
              </Text>
              {/* DESCRIÇÃO */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Descrição:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                {ocorrencia?.descricao || "Sem descrição"}
              </Text>
              {/* ENDEREÇO */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Endereço:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                {[
                  ocorrencia.localizacao?.logradouro,
                  ocorrencia.localizacao?.bairro,
                  ocorrencia.localizacao?.cidade,
                  ocorrencia.localizacao?.estado,
                ]
                  .filter(Boolean)
                  .join(", ") || "Endereço não informado"}
              </Text>
              {/* COORDENADAS */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Coordenadas:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                Lat: {ocorrencia?.localizacao?.latitude ?? "Não informado"} |
                Long: {ocorrencia?.localizacao?.longitude ?? "Não informado"}
              </Text>
              {/* STATUS ATUAL */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Status:
              </Text>
              <View style={styles.statusAtualContainer}>
                <View
                  style={[
                    styles.statusIndicador,
                    {
                      backgroundColor: obterCorStatus(
                        ocorrencia.statusOcorrencia,
                      ),
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.valor,
                    styles.statusAtualTexto,
                    {
                      color: obterCorStatus(ocorrencia.statusOcorrencia),
                    },
                  ]}
                >
                  {formatarStatus(ocorrencia.statusOcorrencia)}
                </Text>
              </View>
              {/* GRAU DE CRITICIDADE - SOMENTE VISUALIZAÇÃO */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Grau de criticidade:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                {ocorrencia?.grauCriticidade || "Não informado"}
              </Text>
              {/* PRAZO MÁXIMO - SOMENTE VISUALIZAÇÃO */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Prazo máximo:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                {formatarData(ocorrencia.prazoMaximo)}
              </Text>
              {/* FOTO ORIGINAL */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Foto Registrada:
              </Text>
              <View
                style={[
                  styles.boxFoto,
                  {
                    backgroundColor: colors.secundarioFundo,
                  },
                ]}
              >
                {ocorrencia?.urlFoto ? (
                  <Image
                    source={{ uri: ocorrencia.urlFoto }}
                    style={styles.imagemPreview}
                  />
                ) : (
                  <Text
                    style={[
                      styles.textoFoto,
                      { color: colors.textoSecundario },
                    ]}
                  >
                    [Sem imagem]
                  </Text>
                )}
              </View>
              {/* =================================
                                ACCORDION - HISTÓRICO
                            ================================= */}
              <TouchableOpacity
                style={[
                  styles.accordionHeader,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
                onPress={alternarHistorico}
                activeOpacity={0.7}
              >
                <View style={styles.accordionTituloContainer}>
                  <View style={styles.iconeHistorico}>
                    <Text style={{ fontSize: 19 }}>📋</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.tituloAccordion,
                        { color: colors.textoPrincipal },
                      ]}
                    >
                      Histórico de Atualizações
                    </Text>
                    <Text
                      style={[
                        styles.subtituloAccordion,
                        { color: colors.textoSecundario },
                      ]}
                    >
                      Acompanhe as ações realizadas
                    </Text>
                  </View>
                  <View style={styles.accordionDireita}>
                    <View
                      style={[
                        styles.contadorHistorico,
                        { backgroundColor: colors.primario },
                      ]}
                    >
                      <Text
                        style={[
                          styles.textoContador,
                          { color: colors.textoPrimario },
                        ]}
                      >
                        {historico.length}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: colors.textoSecundario,
                        fontSize: 17,
                      }}
                    >
                      {historicoAberto ? "▲" : "▼"}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              {/* CONTEÚDO EXPANSÍVEL */}
              {historicoAberto && (
                <View style={styles.historicoContainer}>
                  {historico.length === 0 && (
                    <Text
                      style={{
                        color: colors.textoSecundario,
                        textAlign: "center",
                      }}
                    >
                      Nenhum registro de histórico disponível.
                    </Text>
                  )}
                  {historico.map((item, index) => {
                    const corStatus = obterCorStatus(item.status);
                    return (
                      <View
                        key={`${item.dataEnvio}-${index}`}
                        style={styles.itemHistorico}
                      >
                        {/* LINHA DO TEMPO */}
                        <View style={styles.timeline}>
                          <View
                            style={[
                              styles.timelinePonto,
                              {
                                backgroundColor: corStatus,
                              },
                            ]}
                          />
                          {index !== historico.length - 1 && (
                            <View
                              style={[
                                styles.timelineLinha,
                                {
                                  backgroundColor: colors.borda,
                                },
                              ]}
                            />
                          )}
                        </View>
                        {/* CONTEÚDO */}
                        <View
                          style={[
                            styles.historicoConteudo,
                            {
                              backgroundColor: colors.secundarioFundo,
                              borderColor: colors.borda,
                            },
                          ]}
                        >
                          {/* STATUS E DATA */}
                          <View style={styles.historicoCabecalho}>
                            <View
                              style={[
                                styles.badgeStatusHistorico,
                                {
                                  backgroundColor: corStatus + "20",
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusHistorico,
                                  {
                                    color: corStatus,
                                  },
                                ]}
                              >
                                {formatarStatus(item.status)}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.dataHistorico,
                                {
                                  color: colors.textoSecundario,
                                },
                              ]}
                            >
                              {formatarData(item.dataEnvio)}
                            </Text>
                          </View>
                          {/* DESCRIÇÃO */}
                          <Text
                            style={[
                              styles.descricaoHistorico,
                              {
                                color: colors.textoPrincipal,
                              },
                            ]}
                          >
                            {item.descricao}
                          </Text>
                          {/* RESPONSÁVEL */}
                          <Text
                            style={[
                              styles.responsavelHistorico,
                              {
                                color: colors.textoSecundario,
                              },
                            ]}
                          >
                            👤{" "}
                            {item.responsavelNome ||
                              "Responsável não informado"}
                          </Text>
                          {/* FOTO OPCIONAL */}
                          {!!item.urlFoto && (
                            <View style={{ marginTop: 12 }}>
                              <Image
                                source={{ uri: item.urlFoto }}
                                style={styles.imagemHistorico}
                                resizeMode="cover"
                              />
                              <Text
                                style={[
                                  styles.legendaFotoHistorico,
                                  { color: colors.textoSecundario },
                                ]}
                              >
                                Foto da ação realizada
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
              {/* =================================
                                AVALIAÇÕES
                            ================================= */}
              <Text
                style={[
                  styles.label,
                  {
                    marginTop: 20,
                    textAlign: "center",
                    color: colors.textoSecundario,
                  },
                ]}
              >
                O problema já foi resolvido?
              </Text>
              <View style={styles.avaliacoesContainer}>
                <TouchableOpacity
                  style={[
                    styles.avaliacaoBox,
                    {
                      backgroundColor: colors.superficie,
                      borderColor:
                        jaAvaliou && tipoSelecionado === "POSITIVA"
                          ? colors.sucesso
                          : colors.borda,
                    },
                  ]}
                  onPress={() => handleAvaliar("POSITIVA")}
                  disabled={!podeSelecionar("POSITIVA")}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: !podeSelecionar("POSITIVA"),
                    selected: jaAvaliou && tipoSelecionado === "POSITIVA",
                  }}
                >
                  <Text style={{ fontSize: 20 }}>👍</Text>
                  <Text
                    style={[styles.textoResolvido, { color: colors.sucesso }]}
                  >
                    Já foi resolvido
                  </Text>
                  <Text
                    style={[styles.negrito, { color: colors.textoPrincipal }]}
                  >
                    {ocorrencia.avaliacoesPositivas ?? "—"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.avaliacaoBox,
                    {
                      backgroundColor: colors.superficie,
                      borderColor:
                        jaAvaliou && tipoSelecionado === "NEGATIVA"
                          ? colors.erro
                          : colors.borda,
                    },
                  ]}
                  onPress={() => handleAvaliar("NEGATIVA")}
                  disabled={!podeSelecionar("NEGATIVA")}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: !podeSelecionar("NEGATIVA"),
                    selected: jaAvaliou && tipoSelecionado === "NEGATIVA",
                  }}
                >
                  <Text style={{ fontSize: 20 }}>👎</Text>
                  <Text
                    style={[styles.textoNaoResolvido, { color: colors.erro }]}
                  >
                    Ainda não foi resolvido
                  </Text>
                  <Text
                    style={[styles.negrito, { color: colors.textoPrincipal }]}
                  >
                    {ocorrencia.avaliacoesNegativas ?? "—"}
                  </Text>
                </TouchableOpacity>
              </View>
              {avaliando ? (
                <ActivityIndicator
                  color={colors.primario}
                  style={{ marginTop: 12 }}
                />
              ) : jaAvaliou ? (
                <Text
                  style={{
                    color: colors.textoSecundario,
                    textAlign: "center",
                    marginTop: 10,
                  }}
                >
                  Você já avaliou esta ocorrência. Para alterar sua avaliação,
                  selecione a outra opção.
                </Text>
              ) : null}
            </View>
            {/* =================================
                            BOTÃO VOLTAR
                        ================================= */}
            <TouchableOpacity
              style={[
                styles.botaoVoltarLista,
                { backgroundColor: colors.primario },
              ]}
              onPress={() => router.back()}
            >
              <Text
                style={[
                  styles.textoBotaoVoltar,
                  { color: colors.textoPrimario },
                ]}
              >
                Voltar para Lista
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text
            style={{
              textAlign: "center",
              marginTop: 20,
              color: colors.textoSecundario,
            }}
          >
            Não foi possível encontrar esta ocorrência.
          </Text>
        )}
      </ScrollView>
      {!!mensagemRapida && (
        <View accessibilityLiveRegion="polite" style={styles.snackbar}>
          <Text style={{ color: "#FFFFFF", flex: 1 }}>{mensagemRapida}</Text>
          <TouchableOpacity
            onPress={() => setMensagemRapida("")}
            accessibilityLabel="Fechar mensagem"
          >
            <Text style={{ color: "#FFFFFF", fontSize: 20 }}>×</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
// =====================================================
// ESTILOS
// =====================================================
const styles = StyleSheet.create({
  imagemHistorico: { width: "100%", height: 150, borderRadius: 8 },
  snackbar: {
    backgroundColor: "#166534",
    margin: 12,
    padding: 14,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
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
  cardDetalhe: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
    marginBottom: 2,
    fontWeight: "bold",
  },
  valor: {
    fontSize: 15,
    marginBottom: 14,
  },
  statusAtualContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIndicador: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 7,
    marginBottom: 14,
  },
  statusAtualTexto: {
    fontWeight: "bold",
  },
  boxFoto: {
    width: "100%",
    height: 180,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
    overflow: "hidden",
  },
  textoFoto: {
    fontStyle: "italic",
  },
  imagemPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  // ACCORDION
  accordionHeader: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginTop: 22,
    marginBottom: 10,
  },
  accordionTituloContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconeHistorico: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: "rgba(128,128,128,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  tituloAccordion: {
    fontSize: 14,
    fontWeight: "bold",
  },
  subtituloAccordion: {
    fontSize: 11,
    marginTop: 3,
  },
  accordionDireita: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  contadorHistorico: {
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  textoContador: {
    fontSize: 11,
    fontWeight: "bold",
  },
  // HISTÓRICO
  historicoContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  itemHistorico: {
    flexDirection: "row",
    minHeight: 100,
  },
  timeline: {
    width: 24,
    alignItems: "center",
  },
  timelinePonto: {
    width: 13,
    height: 13,
    borderRadius: 7,
    marginTop: 15,
    zIndex: 1,
  },
  timelineLinha: {
    width: 2,
    flex: 1,
    marginTop: -1,
  },
  historicoConteudo: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  historicoCabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 10,
  },
  badgeStatusHistorico: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  statusHistorico: {
    fontSize: 11,
    fontWeight: "bold",
  },
  dataHistorico: {
    fontSize: 10,
  },
  descricaoHistorico: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },
  responsavelHistorico: {
    fontSize: 11,
    fontWeight: "500",
  },
  legendaFotoHistorico: {
    fontSize: 10,
    marginTop: 3,
  },
  // AVALIAÇÕES
  avaliacoesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  avaliacaoBox: {
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    borderRadius: 8,
    minWidth: 100,
  },
  textoResolvido: {
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 2,
  },
  textoNaoResolvido: {
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 2,
  },
  negrito: {
    fontWeight: "bold",
    marginTop: 2,
  },
  // BOTÃO VOLTAR
  botaoVoltarLista: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoVoltar: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
