import HeaderComLogout from "@/components/HeaderComLogout";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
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
import {
  avaliarOcorrencia,
  buscarOcorrenciaPorId,
} from "../services/ocorrenciaService";
// =====================================================
// DADOS FICTÍCIOS DO HISTÓRICO
// Posteriormente serão substituídos pela resposta da API
// =====================================================
const historicoFake = [
  {
    id: "1",
    status: "PENDENTE",
    descricao:
      "Ocorrência registrada com sucesso e encaminhada para análise da equipe responsável.",
    responsavel: "Sistema",
    data: "10/11/2026",
    horario: "09:15",
    foto: false,
  },
  {
    id: "2",
    status: "EM ANDAMENTO",
    descricao:
      "Uma equipe de manutenção foi direcionada ao local para avaliar o problema e iniciar os reparos necessários.",
    responsavel: "Administrador",
    data: "10/11/2026",
    horario: "11:30",
    foto: true,
  },
  {
    id: "3",
    status: "CONCLUIDO",
    descricao:
      "O serviço foi concluído. A equipe realizou os reparos necessários e verificou as condições do local.",
    responsavel: "Administrador",
    data: "10/11/2026",
    horario: "15:45",
    foto: true,
  },
];
// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================
const PRAZOS_CRITICIDADE: Record<string, number> = {
  BAIXO: 30,
  MEDIO: 14,
  ALTO: 7,
  URGENTE: 3,
};

 const formatarData = (dataIso: Date) => {
    if (!dataIso) return "Prazo máximo não definido"; // Fallback caso venha nulo

    const data = new Date(dataIso);
    
    // Verifica se a data é válida
    if (isNaN(data.getTime())) return dataIso;

    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(data);
  };

const normalizarCriticidade = (valor?: string) =>
  (valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
const calcularPrazoMaximo = (dataOcorrencia?: string, grau?: string) => {
  const dias = PRAZOS_CRITICIDADE[normalizarCriticidade(grau)];
  if (!dataOcorrencia || !dias) return "Não informado";
  let dataBase: Date;
  const dataBR = dataOcorrencia.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dataBR) {
    dataBase = new Date(Number(dataBR[3]), Number(dataBR[2]) - 1, Number(dataBR[1]));
  } else {
    dataBase = new Date(dataOcorrencia);
  }
  if (Number.isNaN(dataBase.getTime())) return "Não informado";
  dataBase.setDate(dataBase.getDate() + dias);
  return dataBase.toLocaleDateString("pt-BR");
};
export default function DetalhesOcorrenciaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();
  const ocorrenciaId = (params.id as string) || "";
  const [ocorrencia, setOcorrencia] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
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
    if (ocorrenciaId) {
      carregarDetalhes();
    } else {
      setCarregando(false);
    }
  }, [ocorrenciaId]);
  const carregarDetalhes = async () => {
    try {
      const dados = await buscarOcorrenciaPorId(ocorrenciaId);
      setOcorrencia(dados);
    } catch (error: any) {
      alert(error.message || "Erro ao carregar detalhes da ocorrência.");
    } finally {
      setCarregando(false);
    }
  };
  // =================================================
  // AVALIAR OCORRÊNCIA
  // =================================================
  const handleAvaliar = async (tipo: "POSITIVA" | "NEGATIVA") => {
    try {
      await avaliarOcorrencia(ocorrenciaId, tipo);
      alert("Avaliação registrada com sucesso!");
      carregarDetalhes();
    } catch (error: any) {
      alert(error.message || "Erro ao avaliar ocorrência.");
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
  const obterCorStatus = (status: string) => {
    switch (status) {
      case "PENDENTE":
        return colors.alerta;
      case "EM ANDAMENTO":
        return colors.primario;
      case "CONCLUIDO":
        return colors.sucesso;
      case "ARQUIVADO":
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
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          🔍 Detalhes da Ocorrência
        </Text>
        {carregando ? (
          <Text
            style={{
              textAlign: "center",
              marginTop: 20,
              color: colors.textoSecundario,
            }}
          >
            Carregando...
          </Text>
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
                {ocorrencia?.localizacao?.logradouro ||
                  "Endereço não informado"}
              </Text>
              {/* COORDENADAS */}
              <Text style={[styles.label, { color: colors.textoSecundario }]}>
                Coordenadas:
              </Text>
              <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                Lat: {ocorrencia?.localizacao?.latitude ?? "0"} | Long:{" "}
                {ocorrencia?.localizacao?.longitude ?? "0"}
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
                        ocorrencia?.statusOcorrencia || "PENDENTE",
                      ),
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.valor,
                    styles.statusAtualTexto,
                    {
                      color: obterCorStatus(
                        ocorrencia?.statusOcorrencia || "PENDENTE",
                      ),
                    },
                  ]}
                >
                  {ocorrencia?.statusOcorrencia || "PENDENTE"}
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
                {formatarData(ocorrencia.prazoMaximo).toString()}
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
                        {historicoFake.length}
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
                  {historicoFake.map((item, index) => {
                    const corStatus = obterCorStatus(item.status);
                    return (
                      <View key={item.id} style={styles.itemHistorico}>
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
                          {index !== historicoFake.length - 1 && (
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
                                {item.status}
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
                              {item.data} • {item.horario}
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
                            👤 {item.responsavel}
                          </Text>
                          {/* FOTO OPCIONAL */}
                          {item.foto && (
                            <View
                              style={[
                                styles.fotoHistorico,
                                {
                                  backgroundColor: colors.superficie,
                                  borderColor: colors.borda,
                                },
                              ]}
                            >
                              <Text style={{ fontSize: 28 }}>📷</Text>
                              <Text
                                style={[
                                  styles.textoFotoHistorico,
                                  {
                                    color: colors.textoSecundario,
                                  },
                                ]}
                              >
                                Foto da ação realizada
                              </Text>
                              <Text
                                style={[
                                  styles.legendaFotoHistorico,
                                  {
                                    color: colors.textoSecundario,
                                  },
                                ]}
                              >
                                Imagem ilustrativa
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
                      borderColor: colors.borda,
                    },
                  ]}
                  onPress={() => handleAvaliar("POSITIVA")}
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
                    {ocorrencia?.avaliacoesPositivas || 0}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.avaliacaoBox,
                    {
                      backgroundColor: colors.superficie,
                      borderColor: colors.borda,
                    },
                  ]}
                  onPress={() => handleAvaliar("NEGATIVA")}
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
                    {ocorrencia?.avaliacoesNegativas || 0}
                  </Text>
                </TouchableOpacity>
              </View>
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
    </SafeAreaView>
  );
}
// =====================================================
// ESTILOS
// =====================================================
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
  fotoHistorico: {
    marginTop: 12,
    height: 130,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  textoFotoHistorico: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 5,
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
