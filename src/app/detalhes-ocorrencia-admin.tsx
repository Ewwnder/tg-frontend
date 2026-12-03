import HeaderComLogout from "@/components/HeaderComLogout";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  LayoutAnimation,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import {
  atualizarGrauCriticidadeOcorrencia,
  atualizarOcorrencia,
  buscarOcorrenciaPorId
} from "../services/ocorrenciaService";
// =====================================================
// TIPOS E DADOS FICTÍCIOS
// =====================================================
type StatusOcorrencia = "PENDENTE" | "EM_ANDAMENTO" | "CONCLUIDO" | "ARQUIVADO";
type GrauCriticidade = "BAIXO" | "MEDIO" | "ALTO" | "URGENTE";
const PRAZOS_CRITICIDADE: Record<GrauCriticidade, number> = {
  BAIXO: 30,
  MEDIO: 14,
  ALTO: 7,
  URGENTE: 3,
};
const normalizarCriticidade = (valor?: string): GrauCriticidade => {
  const normalizado = (valor || "MEDIO").trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (["BAIXO", "MEDIO", "ALTO", "URGENTE"].includes(normalizado)) {
    return normalizado as GrauCriticidade;
  }
  return "MEDIO";
};
const calcularDataPrazo = (dataOcorrencia?: string, dias = 14): string => {
  if (!dataOcorrencia) return "Data indisponível";
  let dataBase: Date;
  const brasileira = dataOcorrencia.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (brasileira) {
    dataBase = new Date(Number(brasileira[3]), Number(brasileira[2]) - 1, Number(brasileira[1]));
  } else {
    dataBase = new Date(dataOcorrencia);
  }
  if (Number.isNaN(dataBase.getTime())) return "Data indisponível";
  dataBase.setDate(dataBase.getDate() + dias);
  return dataBase.toLocaleDateString("pt-BR");
};
type HistoricoItem = {
  id: string;
  status: StatusOcorrencia;
  descricao: string;
  responsavel: string;
  data: string;
  horario: string;
  foto: string | null;
};
const historicoInicial: HistoricoItem[] = [
  {
    id: "1",
    status: "PENDENTE",
    descricao:
      "Ocorrência registrada com sucesso e encaminhada para análise da equipe responsável.",
    responsavel: "Sistema",
    data: "10/11/2026",
    horario: "09:15",
    foto: null,
  },
  {
    id: "2",
    status: "EM_ANDAMENTO",
    descricao:
      "Uma equipe de manutenção foi direcionada ao local para avaliar o problema e iniciar os reparos necessários.",
    responsavel: "Administrador",
    data: "10/11/2026",
    horario: "11:30",
    foto: null,
  },
];
// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================
export default function DetalhesOcorrenciaAdminScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();
  const ocorrenciaId = (params.id as string) || "1";
  const [ocorrencia, setOcorrencia] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  const [grauCriticidade, setGrauCriticidade] = useState<GrauCriticidade>("BAIXO");
  // Histórico
  const [historico, setHistorico] = useState<HistoricoItem[]>(historicoInicial);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  // Modal de atualização
  const [modalAtualizacaoVisivel, setModalAtualizacaoVisivel] = useState(false);
  const [novoStatus, setNovoStatus] = useState<StatusOcorrencia>("PENDENTE");
  const [descricaoAtualizacao, setDescricaoAtualizacao] = useState("");
  const [imagemAtualizacao, setImagemAtualizacao] = useState<string | null>(
    null,
  );
  const [salvando, setSalvando] = useState(false);
  // =================================================
  // ANIMAÇÃO ANDROID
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
    carregarDetalhes();
  }, [ocorrenciaId]);
  const carregarDetalhes = async () => {
    try {
      const dados = await buscarOcorrenciaPorId(ocorrenciaId);
      setOcorrencia(dados);
      setNovoStatus(normalizarStatus(dados?.statusOcorrencia || "PENDENTE"));
      setGrauCriticidade(normalizarCriticidade(dados?.grauCriticidade));
    } catch (error: any) {
      alert(error.message || "Erro ao carregar detalhes da ocorrência.");
    } finally {
      setCarregando(false);
    }
  };
  // =================================================
  // NORMALIZAR STATUS
  // =================================================
  const normalizarStatus = (status: string): StatusOcorrencia => {
    const statusNormalizado = status.trim().toUpperCase().replace(/ /g, "_");
    if (
      statusNormalizado === "PENDENTE" ||
      statusNormalizado === "EM_ANDAMENTO" ||
      statusNormalizado === "CONCLUIDO" ||
      statusNormalizado === "ARQUIVADO"
    ) {
      return statusNormalizado;
    }
    return "PENDENTE";
  };

  const handleGrauCriticidade = async (grau: GrauCriticidade) => {
  if (!ocorrencia?.codigoOcorrencia) return;

  try {
    await atualizarGrauCriticidadeOcorrencia(ocorrencia.codigoOcorrencia, grau);
  } catch (error) {
    console.error("Erro ao atualizar grau de criticidade:", error);
  }
};

  const formatarStatus = (status: string) => {
    switch (status) {
      case "PENDENTE":
        return "Pendente";
      case "EM_ANDAMENTO":
        return "Em andamento";
      case "CONCLUIDO":
        return "Concluído";
      case "ARQUIVADO":
        return "Arquivado";
      default:
        return status;
    }
  };
  // =================================================
  // CORES DOS STATUS
  // =================================================
  const obterCorStatus = (status: string) => {
    switch (normalizarStatus(status)) {
      case "PENDENTE":
        return colors.alerta;
      case "EM_ANDAMENTO":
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
  // ABRIR MODAL DE ATUALIZAÇÃO
  // =================================================
  const abrirModalAtualizacao = () => {
    setNovoStatus(normalizarStatus(ocorrencia?.statusOcorrencia || "PENDENTE"));
    setDescricaoAtualizacao("");
    setImagemAtualizacao(null);
    setModalAtualizacaoVisivel(true);
  };
  const fecharModalAtualizacao = () => {
    if (salvando) return;
    setModalAtualizacaoVisivel(false);
  };
  // =================================================
  // SELECIONAR FOTO DA GALERIA
  // =================================================
  const selecionarImagem = async () => {
    try {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissao.granted) {
        Alert.alert(
          "Permissão necessária",
          "Precisamos de acesso à galeria para selecionar uma foto.",
        );
        return;
      }
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!resultado.canceled && resultado.assets.length > 0) {
        setImagemAtualizacao(resultado.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível selecionar a imagem.");
    }
  };
  const formatarData = (dataIso: Date) => {
    if (!dataIso) return "11/04/2025, 11:39"; // Fallback caso venha nulo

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

  // =================================================
  // REGISTRAR ATUALIZAÇÃO
  // =================================================
  const registrarAtualizacao = async () => {
    if (!descricaoAtualizacao.trim()) {
      Alert.alert(
        "Descrição obrigatória",
        "Informe uma descrição para registrar a atualização.",
      );
      return;
    }
    if (
      normalizarStatus(ocorrencia?.statusOcorrencia || "PENDENTE") ===
      novoStatus
    ) {
      Alert.alert(
        "Status não alterado",
        "Selecione um status diferente do status atual da ocorrência.",
      );
      return;
    }
    try {
      setSalvando(true);
      // Mantém a integração com o serviço existente.
      // Atualmente, ele recebe somente o novo status.
      await atualizarOcorrencia(ocorrenciaId, novoStatus);
      // Data e horário locais
      const agora = new Date();
      const data = agora.toLocaleDateString("pt-BR");
      const horario = agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      // Cria registro local para simular o histórico.
      const novaAtualizacao: HistoricoItem = {
        id: `${Date.now()}`,
        status: novoStatus,
        descricao: descricaoAtualizacao.trim(),
        responsavel: "Administrador",
        data,
        horario,
        foto: imagemAtualizacao,
      };
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHistorico((atual) => [...atual, novaAtualizacao]);
      // Atualiza o status visualmente sem depender de novo carregamento.
      setOcorrencia((atual: any) => ({
        ...atual,
        statusOcorrencia: novoStatus,
      }));
      setHistoricoAberto(true);
      setModalAtualizacaoVisivel(false);
      setDescricaoAtualizacao("");
      setImagemAtualizacao(null);
      Alert.alert(
        "Atualização registrada!",
        "O status foi atualizado e a nova entrada foi adicionada ao histórico visual.",
      );
      // Atualiza os dados da ocorrência vindos do backend.
      carregarDetalhes();
    } catch (error: any) {
      Alert.alert(
        "Erro",
        error.message || "Não foi possível atualizar a ocorrência.",
      );
    } finally {
      setSalvando(false);
    }
  };
  // =================================================
  // ACCORDION
  // =================================================
  const alternarHistorico = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setHistoricoAberto((estado) => !estado);
  };
  // =================================================
  // RENDERIZAÇÃO
  // =================================================
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          ℹ️ Detalhes da Ocorrência
        </Text>
        {carregando ? (
          <ActivityIndicator
            size="large"
            color={colors.primario}
            style={{ marginTop: 30 }}
          />
        ) : ocorrencia ? (
          <>
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              {/* INFORMAÇÕES */}
              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Código:
                </Text>{" "}
                #{ocorrencia.codigoOcorrencia.substring(0, 5) || "01246"}{" "}
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Categoria:
                </Text>{" "}
                {ocorrencia?.categoriaNome || "Buraco"}
              </Text>
              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Data de Envio:
                </Text>{" "}
                {formatarData(ocorrencia?.dataOcorrencia).toString()}
              </Text>
              {/* GRAU DE CRITICIDADE - EDITÁVEL */}
              <Text style={[styles.labelFoto, { color: colors.textoPrincipal }]}>Grau de criticidade:</Text>
              <View
                style={[
                  styles.pickerContainer,
                  { backgroundColor: colors.secundarioFundo, borderColor: colors.borda },
                ]}
              >
                <Picker
                  selectedValue={grauCriticidade}
                  onValueChange={(valor) => {
                    const novoGrau = valor as GrauCriticidade;
                    setGrauCriticidade(novoGrau);
                    handleGrauCriticidade(novoGrau);
                  }}
                  style={{ flex: 1, color: colors.textoPrincipal }}
                  dropdownIconColor={colors.textoPrincipal}
                >
                  <Picker.Item label="Baixo" value="BAIXO" color={colors.textoPrincipal} />
                  <Picker.Item label="Médio" value="MEDIO" color={colors.textoPrincipal} />
                  <Picker.Item label="Alto" value="ALTO" color={colors.textoPrincipal} />
                  <Picker.Item label="Urgente" value="URGENTE" color={colors.textoPrincipal} />
                </Picker>
              </View>
              {/* PRAZO MÁXIMO - SOMENTE LEITURA */}
              <Text style={[styles.labelFoto, { color: colors.textoPrincipal }]}>Prazo máximo (não editável):</Text>
              <View
                style={[
                  styles.prazoContainer,
                  { backgroundColor: colors.secundarioFundo, borderColor: colors.borda },
                ]}
              >
                <Text style={[styles.prazoTexto, { color: colors.textoPrincipal }]}>
                  {calcularDataPrazo(ocorrencia?.dataOcorrencia, PRAZOS_CRITICIDADE[grauCriticidade])}
                </Text>
                <Text style={[styles.prazoAjuda, { color: colors.textoSecundario }]}>
                  {PRAZOS_CRITICIDADE[grauCriticidade]} dias após a data de envio
                </Text>
              </View>
              {/* STATUS ATUAL */}
              <Text
                style={[styles.labelFoto, { color: colors.textoPrincipal }]}
              >
                Status atual:
              </Text>
              <View style={styles.statusAtualContainer}>
                <View
                  style={[
                    styles.statusPonto,
                    {
                      backgroundColor: obterCorStatus(
                        ocorrencia?.statusOcorrencia || "PENDENTE",
                      ),
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusAtualTexto,
                    {
                      color: obterCorStatus(
                        ocorrencia?.statusOcorrencia || "PENDENTE",
                      ),
                    },
                  ]}
                >
                  {formatarStatus(ocorrencia?.statusOcorrencia || "PENDENTE")}
                </Text>
              </View>
              {/* BOTÃO ATUALIZAR STATUS */}
              <TouchableOpacity
                style={[
                  styles.botaoAtualizar,
                  { backgroundColor: colors.primario },
                ]}
                onPress={abrirModalAtualizacao}
                activeOpacity={0.8}
              >
                <Text style={styles.iconeBotaoAtualizar}>✏️</Text>
                <Text
                  style={[
                    styles.textoBotaoAtualizar,
                    { color: colors.textoPrimario },
                  ]}
                >
                  Atualizar status
                </Text>
              </TouchableOpacity>
              {/* LOCALIZAÇÃO */}
              <Text
                style={[
                  styles.textoInfo,
                  {
                    color: colors.textoSecundario,
                    marginTop: 15,
                  },
                ]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Rua:
                </Text>{" "}
                {ocorrencia?.localizacao?.logradouro || "Avenida Tiradentes"}
              </Text>
              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Latitude:
                </Text>{" "}
                {ocorrencia?.localizacao?.latitude || "-23.290938"}{" "}
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Longitude:
                </Text>{" "}
                {ocorrencia?.localizacao?.longitude || "-47.298299"}
              </Text>
              {/* FOTO ORIGINAL */}
              <Text
                style={[styles.labelFoto, { color: colors.textoPrincipal }]}
              >
                Foto da Ocorrência:
              </Text>
              <View
                style={[
                  styles.boxFoto,
                  { backgroundColor: colors.secundarioFundo },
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
              {/* =====================================
                  ACCORDION - HISTÓRICO
              ===================================== */}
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
              {/* CONTEÚDO DO HISTÓRICO */}
              {historicoAberto && (
                <View style={styles.historicoContainer}>
                  {historico.map((item, index) => {
                    const corStatus = obterCorStatus(item.status);
                    return (
                      <View key={item.id} style={styles.itemHistorico}>
                        <View style={styles.timeline}>
                          <View
                            style={[
                              styles.timelinePonto,
                              { backgroundColor: corStatus },
                            ]}
                          />
                          {index !== historico.length - 1 && (
                            <View
                              style={[
                                styles.timelineLinha,
                                { backgroundColor: colors.borda },
                              ]}
                            />
                          )}
                        </View>
                        <View
                          style={[
                            styles.historicoConteudo,
                            {
                              backgroundColor: colors.secundarioFundo,
                              borderColor: colors.borda,
                            },
                          ]}
                        >
                          <View style={styles.historicoCabecalho}>
                            <View
                              style={[
                                styles.badgeStatusHistorico,
                                { backgroundColor: corStatus + "20" },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusHistorico,
                                  { color: corStatus },
                                ]}
                              >
                                {formatarStatus(item.status)}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.dataHistorico,
                                { color: colors.textoSecundario },
                              ]}
                            >
                              {item.data} • {item.horario}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.descricaoHistorico,
                              { color: colors.textoPrincipal },
                            ]}
                          >
                            {item.descricao}
                          </Text>
                          <Text
                            style={[
                              styles.responsavelHistorico,
                              { color: colors.textoSecundario },
                            ]}
                          >
                            👤 {item.responsavel}
                          </Text>
                          {item.foto && (
                            <View style={styles.fotoHistoricoContainer}>
                              <Image
                                source={{ uri: item.foto }}
                                style={styles.fotoHistorico}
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
              {/* AVALIAÇÕES */}
              <Text
                style={[
                  styles.labelAvaliacoes,
                  { color: colors.textoPrincipal },
                ]}
              >
                Avaliações dos cidadãos
              </Text>
              <View style={styles.avaliacoesContainer}>
                <View style={styles.avaliacaoBox}>
                  <Text>👍</Text>
                  <Text
                    style={[styles.textoResolvido, { color: colors.sucesso }]}
                  >
                    Resolvido
                  </Text>
                  <Text
                    style={[styles.negrito, { color: colors.textoPrincipal }]}
                  >
                    {ocorrencia?.avaliacoesPositivas ?? 2}
                  </Text>
                </View>
                <View style={styles.avaliacaoBox}>
                  <Text>👎</Text>
                  <Text
                    style={[styles.textoNaoResolvido, { color: colors.erro }]}
                  >
                    Ainda não
                  </Text>
                  <Text
                    style={[styles.negrito, { color: colors.textoPrincipal }]}
                  >
                    {ocorrencia?.avaliacoesNegativas ?? 327}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <Text
            style={{
              color: colors.textoSecundario,
              textAlign: "center",
              marginTop: 30,
            }}
          >
            Ocorrência não encontrada.
          </Text>
        )}
      </ScrollView>
      {/* =============================================
          FOOTER
      ============================================= */}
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
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Ocorrências
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-categorias-admin" as any)}
        >
          <Text style={styles.iconeFooter}>🗂️</Text>
          <Text
            style={[
              styles.labelFooter,
              styles.ativoFooter,
              { color: colors.primario },
            ]}
          >
            Categorias
          </Text>
        </TouchableOpacity>
      </View>
      {/* =============================================
          MODAL - REGISTRAR ATUALIZAÇÃO
      ============================================= */}
      <Modal
        visible={modalAtualizacaoVisivel}
        transparent
        animationType="slide"
        onRequestClose={fecharModalAtualizacao}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContainer,
              { backgroundColor: colors.superficie },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* CABEÇALHO DO MODAL */}
              <View style={styles.modalCabecalho}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.modalTitulo,
                      { color: colors.textoPrincipal },
                    ]}
                  >
                    Registrar atualização
                  </Text>
                  <Text
                    style={[
                      styles.modalSubtitulo,
                      { color: colors.textoSecundario },
                    ]}
                  >
                    Informe as informações da ação realizada.
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={fecharModalAtualizacao}
                  disabled={salvando}
                  style={styles.botaoFecharModal}
                >
                  <Text
                    style={{
                      color: colors.textoSecundario,
                      fontSize: 23,
                    }}
                  >
                    ×
                  </Text>
                </TouchableOpacity>
              </View>
              {/* SELEÇÃO DE STATUS */}
              <Text
                style={[styles.labelModal, { color: colors.textoPrincipal }]}
              >
                Novo status
              </Text>
              <View
                style={[
                  styles.pickerContainer,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <Picker
                  selectedValue={novoStatus}
                  onValueChange={(valor) =>
                    setNovoStatus(valor as StatusOcorrencia)
                  }
                  style={{
                    flex: 1,
                    color: colors.textoPrincipal,
                  }}
                  dropdownIconColor={colors.textoPrincipal}
                  enabled={!salvando}
                >
                  <Picker.Item
                    label="Pendente"
                    value="PENDENTE"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Em andamento"
                    value="EM_ANDAMENTO"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Concluído"
                    value="CONCLUIDO"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Arquivado"
                    value="ARQUIVADO"
                    color={colors.textoPrincipal}
                  />
                </Picker>
              </View>
              {/* DESCRIÇÃO */}
              <Text
                style={[styles.labelModal, { color: colors.textoPrincipal }]}
              >
                Descrição da atualização
              </Text>
              <TextInput
                style={[
                  styles.inputDescricao,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                    color: colors.textoPrincipal,
                  },
                ]}
                placeholder="Descreva o que está sendo feito ou o que foi realizado..."
                placeholderTextColor={colors.textoSecundario}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                value={descricaoAtualizacao}
                onChangeText={setDescricaoAtualizacao}
                editable={!salvando}
                maxLength={1000}
              />
              <Text
                style={[
                  styles.contadorCaracteres,
                  { color: colors.textoSecundario },
                ]}
              >
                {descricaoAtualizacao.length}/1000
              </Text>
              {/* FOTO OPCIONAL */}
              <Text
                style={[styles.labelModal, { color: colors.textoPrincipal }]}
              >
                Foto da ação{" "}
                <Text
                  style={{
                    color: colors.textoSecundario,
                    fontWeight: "normal",
                  }}
                >
                  (opcional)
                </Text>
              </Text>
              {imagemAtualizacao ? (
                <View style={styles.previewFotoContainer}>
                  <Image
                    source={{ uri: imagemAtualizacao }}
                    style={styles.previewFoto}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    style={styles.removerFoto}
                    onPress={() => setImagemAtualizacao(null)}
                    disabled={salvando}
                  >
                    <Text style={styles.textoRemoverFoto}>Remover foto ×</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.botaoSelecionarFoto,
                    {
                      backgroundColor: colors.secundarioFundo,
                      borderColor: colors.borda,
                    },
                  ]}
                  onPress={selecionarImagem}
                  disabled={salvando}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 30 }}>📷</Text>
                  <Text
                    style={[
                      styles.textoSelecionarFoto,
                      { color: colors.textoPrincipal },
                    ]}
                  >
                    Selecionar foto
                  </Text>
                  <Text
                    style={[
                      styles.ajudaFoto,
                      { color: colors.textoSecundario },
                    ]}
                  >
                    Adicione uma imagem da ação realizada.
                  </Text>
                </TouchableOpacity>
              )}
              {/* BOTÕES */}
              <TouchableOpacity
                style={[
                  styles.botaoSalvar,
                  { backgroundColor: colors.primario },
                  salvando && { opacity: 0.7 },
                ]}
                onPress={registrarAtualizacao}
                disabled={salvando}
              >
                {salvando ? (
                  <ActivityIndicator color={colors.textoPrimario} />
                ) : (
                  <Text
                    style={[
                      styles.textoBotaoSalvar,
                      { color: colors.textoPrimario },
                    ]}
                  >
                    Registrar atualização
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={fecharModalAtualizacao}
                disabled={salvando}
              >
                <Text
                  style={[
                    styles.textoCancelar,
                    { color: colors.textoSecundario },
                  ]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  textoInfo: {
    fontSize: 13,
    marginBottom: 6,
  },
  negrito: {
    fontWeight: "bold",
  },
  labelFoto: {
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 5,
  },
  statusAtualContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  statusPonto: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusAtualTexto: {
    fontSize: 14,
    fontWeight: "bold",
  },
  botaoAtualizar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingVertical: 13,
    marginTop: 8,
    gap: 8,
  },
  iconeBotaoAtualizar: {
    fontSize: 16,
  },
  textoBotaoAtualizar: {
    fontSize: 14,
    fontWeight: "bold",
  },
  boxFoto: {
    width: "100%",
    height: 140,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
    overflow: "hidden",
  },
  textoFoto: {
    fontStyle: "italic",
    fontSize: 12,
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
  // TIMELINE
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
  fotoHistoricoContainer: {
    marginTop: 12,
  },
  fotoHistorico: {
    width: "100%",
    height: 150,
    borderRadius: 8,
  },
  legendaFotoHistorico: {
    fontSize: 10,
    marginTop: 5,
  },
  // AVALIAÇÕES
  labelAvaliacoes: {
    fontWeight: "bold",
    marginTop: 20,
    textAlign: "center",
  },
  avaliacoesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  avaliacaoBox: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  textoResolvido: {
    fontSize: 11,
    fontWeight: "bold",
  },
  textoNaoResolvido: {
    fontSize: 11,
    fontWeight: "bold",
  },
  // FOOTER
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
  // PICKER
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 5,
  },
  prazoContainer: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginTop: 5,
  },
  prazoTexto: {
    fontSize: 14,
    fontWeight: "bold",
  },
  prazoAjuda: {
    fontSize: 11,
    marginTop: 4,
  },
  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 18,
  },
  modalContainer: {
    borderRadius: 16,
    padding: 20,
    maxHeight: "90%",
  },
  modalCabecalho: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 22,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "bold",
  },
  modalSubtitulo: {
    fontSize: 12,
    marginTop: 5,
  },
  botaoFecharModal: {
    paddingHorizontal: 5,
    marginLeft: 10,
  },
  labelModal: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 7,
    marginTop: 12,
  },
  inputDescricao: {
    borderWidth: 1,
    borderRadius: 9,
    padding: 12,
    minHeight: 115,
    fontSize: 13,
  },
  contadorCaracteres: {
    textAlign: "right",
    fontSize: 10,
    marginTop: 5,
  },
  // FOTO DO MODAL
  botaoSelecionarFoto: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    marginTop: 5,
  },
  textoSelecionarFoto: {
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 8,
  },
  ajudaFoto: {
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
  },
  previewFotoContainer: {
    marginTop: 5,
  },
  previewFoto: {
    width: "100%",
    height: 180,
    borderRadius: 9,
  },
  removerFoto: {
    alignSelf: "flex-end",
    paddingVertical: 9,
  },
  textoRemoverFoto: {
    color: "#D9534F",
    fontSize: 12,
    fontWeight: "bold",
  },
  // BOTÕES DO MODAL
  botaoSalvar: {
    borderRadius: 9,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  textoBotaoSalvar: {
    fontSize: 14,
    fontWeight: "bold",
  },
  botaoCancelar: {
    alignItems: "center",
    paddingVertical: 13,
    marginBottom: 5,
  },
  textoCancelar: {
    fontSize: 13,
    fontWeight: "bold",
  },
});
