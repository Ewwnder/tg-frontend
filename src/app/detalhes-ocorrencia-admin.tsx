import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback, { type TipoFeedback } from "@/components/ModalFeedback";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { tratarErroApi } from "../services/api";
import {
  atualizarGrauCriticidadeOcorrencia,
  atualizarOcorrencia,
  buscarOcorrenciaPorId,
} from "../services/ocorrenciaService";
// =====================================================
// TIPOS E DTOs DO BACK-END
// =====================================================
type StatusOcorrencia = "PENDENTE" | "EM_ANDAMENTO" | "CONCLUIDO" | "ARQUIVADO";
type GrauCriticidade = "BAIXA" | "MEDIA" | "ALTA" | "URGENTE";
const normalizarCriticidade = (valor?: string): GrauCriticidade => {
  const normalizado = (valor || "MEDIA")
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (["BAIXA", "MEDIA", "ALTA", "URGENTE"].includes(normalizado)) {
    return normalizado as GrauCriticidade;
  }
  return "MEDIA";
};
interface HistoricoAtualizacaoResponse {
  status: StatusOcorrencia;
  descricao: string;
  urlFoto: string | null;
  responsavelNome: string;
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
    latitude?: number;
    longitude?: number;
  };
  avaliacoesPositivas: number;
  avaliacoesNegativas: number;
  statusOcorrencia: StatusOcorrencia;
  grauCriticidade: GrauCriticidade;
  prazoMaximo: string | null;
  historicoAtualizacoes: HistoricoAtualizacaoResponse[];
  usuarioLogadoJaAvaliou: boolean;
  tipoAvaliacao: string | null;
}

type HistoricoItem = {
  id: string;
  status: StatusOcorrencia;
  descricao: string;
  responsavel: string;
  data: string;
  horario: string;
  foto: string | null;
};
// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================
export default function DetalhesOcorrenciaAdminScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();
  const ocorrenciaId = typeof params.id === "string" ? params.id : "";
  const [ocorrencia, setOcorrencia] =
    useState<OcorrenciaCompletaResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [grauCriticidade, setGrauCriticidade] =
    useState<GrauCriticidade>("BAIXA");
  // Histórico
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  // Modal de atualização
  const [modalAtualizacaoVisivel, setModalAtualizacaoVisivel] = useState(false);
  const [novoStatus, setNovoStatus] = useState<StatusOcorrencia>("PENDENTE");
  const [descricaoAtualizacao, setDescricaoAtualizacao] = useState("");
  const [imagemAtualizacao, setImagemAtualizacao] = useState<string | null>(
    null,
  );
  const [salvando, setSalvando] = useState(false);
  const [escolhendoOrigem, setEscolhendoOrigem] = useState(false);
  const [selecionandoFoto, setSelecionandoFoto] = useState(false);
  const selecionandoFotoRef = useRef(false);
  const [alterandoGrau, setAlterandoGrau] = useState(false);
  const ocupada = useRef(false);
  const [feedback, setFeedback] = useState<{
    tipo: TipoFeedback;
    mensagem: string;
    titulo?: string;
    aoConfirmar?: () => void;
  } | null>(null);
  const [erroDescricao, setErroDescricao] = useState("");
  const [erroStatus, setErroStatus] = useState("");
  const [erroCarga, setErroCarga] = useState("");
  const [mensagemRapida, setMensagemRapida] = useState("");
  useEffect(() => {
    if (!mensagemRapida) return;
    const timer = setTimeout(() => setMensagemRapida(""), 3500);
    return () => clearTimeout(timer);
  }, [mensagemRapida]);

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
  const carregarDetalhes = async (inicial = true) => {
    if (inicial) {
      setCarregando(true);
      setOcorrencia(null);
      setHistorico([]);
    }
    setErroCarga("");
    try {
      if (!ocorrenciaId)
        throw { status: 0, message: "Código da ocorrência não informado." };
      const dados: OcorrenciaCompletaResponse =
        await buscarOcorrenciaPorId(ocorrenciaId);
      setOcorrencia(dados);
      setNovoStatus(normalizarStatus(dados?.statusOcorrencia || "PENDENTE"));
      setGrauCriticidade(normalizarCriticidade(dados?.grauCriticidade));
      const registros: HistoricoAtualizacaoResponse[] =
        dados.historicoAtualizacoes ?? [];
      setHistorico(
        registros.map((item, index) => {
          const data = new Date(item.dataEnvio);
          const valida = !Number.isNaN(data.getTime());
          return {
            id: `${item.dataEnvio}-${index}`,
            status: item.status,
            descricao: item.descricao,
            responsavel: item.responsavelNome || "Não informado",
            data: valida
              ? data.toLocaleDateString("pt-BR")
              : "Data indisponível",
            horario: valida
              ? data.toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
            foto: item.urlFoto || null,
          };
        }),
      );
    } catch (error: unknown) {
      const mensagem = tratarErroApi(error).message;
      setErroCarga(mensagem);
      if (!inicial)
        setFeedback({
          tipo: "aviso",
          mensagem:
            "Alteração salva, mas não foi possível recarregar os detalhes. " +
            mensagem,
        });
    } finally {
      setCarregando(false);
    }
  };
  // =================================================
  // NORMALIZAR STATUS
  // =================================================
  const normalizarStatus = (status: string): StatusOcorrencia => {
    const statusNormalizado = status
      .trim()
      .toUpperCase()
      .replace(/ /g, "_")
      .replace(/^CONCLUIDA$/, "CONCLUIDO")
      .replace(/^ARQUIVADA$/, "ARQUIVADO");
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
    if (!ocorrenciaId || grau === grauCriticidade || ocupada.current) return;
    ocupada.current = true;
    setAlterandoGrau(true);
    try {
      await atualizarGrauCriticidadeOcorrencia(ocorrenciaId, grau);
      setGrauCriticidade(grau);
      setMensagemRapida("Grau de criticidade atualizado.");
      await carregarDetalhes(false);
    } catch (error: unknown) {
      setFeedback({ tipo: "erro", mensagem: tratarErroApi(error).message });
    } finally {
      ocupada.current = false;
      setAlterandoGrau(false);
    }
  };

  const formatarStatus = (status: string) => {
    switch (normalizarStatus(status)) {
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
    setErroDescricao("");
    setErroStatus("");
    setEscolhendoOrigem(false);
    setModalAtualizacaoVisivel(true);
  };
  const fecharModalAtualizacao = () => {
    if (salvando || selecionandoFotoRef.current) return;
    if (escolhendoOrigem) {
      setEscolhendoOrigem(false);
      return;
    }
    setModalAtualizacaoVisivel(false);
  };
  // =================================================
  // SELECIONAR FOTO OPCIONAL: CÂMERA OU GALERIA
  // =================================================
  const selecionarImagem = async (origem: "camera" | "galeria") => {
    if (ocupada.current || selecionandoFotoRef.current) return;
    setEscolhendoOrigem(false);
    selecionandoFotoRef.current = true;
    setSelecionandoFoto(true);
    try {
      const permissao =
        origem === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissao.granted) {
        setFeedback({
          tipo: "aviso",
          titulo: "Permissão necessária",
          mensagem:
            origem === "camera"
              ? "Autorize o acesso à câmera para tirar uma foto. Você também pode continuar sem foto."
              : "Autorize o acesso à galeria para selecionar uma foto. Você também pode continuar sem foto.",
        });
        return;
      }
      const opcoes: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      };
      const resultado =
        origem === "camera"
          ? await ImagePicker.launchCameraAsync(opcoes)
          : await ImagePicker.launchImageLibraryAsync(opcoes);
      if (!resultado.canceled && resultado.assets.length > 0) {
        setImagemAtualizacao(resultado.assets[0].uri);
      }
    } catch {
      setFeedback({
        tipo: "erro",
        mensagem:
          origem === "camera"
            ? "Não foi possível tirar a foto."
            : "Não foi possível selecionar a imagem.",
      });
    } finally {
      selecionandoFotoRef.current = false;
      setSelecionandoFoto(false);
    }
  };
  const formatarData = (dataIso?: string | null) => {
    if (!dataIso) return "Data indisponível";

    const data = new Date(dataIso);

    // Verifica se a data é válida
    if (isNaN(data.getTime())) return "Data indisponível";

    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(data);
  };

  // =================================================
  // REGISTRAR ATUALIZAÇÃO
  // =================================================
  const salvarAtualizacao = async () => {
    if (ocupada.current || selecionandoFotoRef.current) return;
    ocupada.current = true;
    setSalvando(true);
    try {
      await atualizarOcorrencia(ocorrenciaId, {
        novoStatus,
        descricaoAtualizacao: descricaoAtualizacao.trim(),
        fotoUri: imagemAtualizacao ?? undefined,
      });
      setOcorrencia((atual) =>
        atual ? { ...atual, statusOcorrencia: novoStatus } : atual,
      );
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHistoricoAberto(true);
      setModalAtualizacaoVisivel(false);
      setDescricaoAtualizacao("");
      setImagemAtualizacao(null);
      setMensagemRapida("Atualização registrada com sucesso.");
      await carregarDetalhes(false);
    } catch (error: unknown) {
      setFeedback({ tipo: "erro", mensagem: tratarErroApi(error).message });
    } finally {
      ocupada.current = false;
      setSalvando(false);
    }
  };

  const registrarAtualizacao = () => {
    if (ocupada.current || feedback || selecionandoFotoRef.current) return;
    const descricaoErro =
      descricaoAtualizacao.trim().length < 10
        ? "A descrição da atualização deve ter no mínimo 10 caracteres."
        : "";
    const statusErro =
      normalizarStatus(ocorrencia?.statusOcorrencia || "PENDENTE") ===
      novoStatus
        ? "Selecione um status diferente do atual."
        : "";
    setErroDescricao(descricaoErro);
    setErroStatus(statusErro);
    if (descricaoErro || statusErro) return;
    if (novoStatus === "ARQUIVADO" || novoStatus === "CONCLUIDO") {
      setFeedback({
        tipo: "confirmacao",
        titulo:
          novoStatus === "ARQUIVADO"
            ? "Arquivar ocorrência?"
            : "Concluir ocorrência?",
        mensagem:
          "Confirme a finalização desta ocorrência com o status selecionado.",
        aoConfirmar: () => {
          setFeedback(null);
          void salvarAtualizacao();
        },
      });
      return;
    }
    void salvarAtualizacao();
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
                #{ocorrencia.codigoOcorrencia?.substring(0, 5) || "—"}{" "}
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Categoria:
                </Text>{" "}
                {ocorrencia?.categoriaNome || "Não informada"}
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
              <Text
                style={[styles.labelFoto, { color: colors.textoPrincipal }]}
              >
                Descrição da ocorrência:
              </Text>
              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                {ocorrencia.descricao || "Não informada"}
              </Text>
              {/* GRAU DE CRITICIDADE - EDITÁVEL */}
              <Text
                style={[styles.labelFoto, { color: colors.textoPrincipal }]}
              >
                Grau de criticidade:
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
                  selectedValue={grauCriticidade}
                  enabled={!alterandoGrau && !salvando}
                  onValueChange={(valor) => {
                    const novoGrau = valor as GrauCriticidade;
                    void handleGrauCriticidade(novoGrau);
                  }}
                  style={{ flex: 1, color: colors.textoPrincipal }}
                  dropdownIconColor={colors.textoPrincipal}
                >
                  <Picker.Item
                    label="Baixa"
                    value="BAIXA"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Média"
                    value="MEDIA"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Alta"
                    value="ALTA"
                    color={colors.textoPrincipal}
                  />
                  <Picker.Item
                    label="Urgente"
                    value="URGENTE"
                    color={colors.textoPrincipal}
                  />
                </Picker>
              </View>
              {/* PRAZO MÁXIMO - SOMENTE LEITURA */}
              <Text
                style={[styles.labelFoto, { color: colors.textoPrincipal }]}
              >
                Prazo máximo (não editável):
              </Text>
              <View
                style={[
                  styles.prazoContainer,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <Text
                  style={[styles.prazoTexto, { color: colors.textoPrincipal }]}
                >
                  {formatarData(ocorrencia.prazoMaximo)}
                </Text>
                <Text
                  style={[styles.prazoAjuda, { color: colors.textoSecundario }]}
                >
                  Prazo informado pelo sistema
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
                disabled={alterandoGrau || salvando}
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
                {ocorrencia?.localizacao?.logradouro || "Não informado"}
              </Text>
              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Latitude:
                </Text>{" "}
                {ocorrencia?.localizacao?.latitude ?? "Não informada"}{" "}
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Longitude:
                </Text>{" "}
                {ocorrencia?.localizacao?.longitude ?? "Não informada"}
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
                  {historico.length === 0 && (
                    <Text style={{ color: colors.textoSecundario }}>
                      Nenhum registro de histórico disponível.
                    </Text>
                  )}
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
                    {ocorrencia?.avaliacoesPositivas ?? "—"}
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
                    {ocorrencia?.avaliacoesNegativas ?? "—"}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <View style={{ marginTop: 30, gap: 12 }}>
            <Text
              style={{ color: colors.textoSecundario, textAlign: "center" }}
            >
              {erroCarga || "Ocorrência não encontrada."}
            </Text>
            <TouchableOpacity
              onPress={() => void carregarDetalhes()}
              style={[styles.botaoSalvar, { backgroundColor: colors.primario }]}
            >
              <Text style={{ color: colors.textoPrimario }}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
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
        visible={modalAtualizacaoVisivel && !feedback}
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
                  disabled={salvando || selecionandoFoto}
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
                  onValueChange={(valor) => {
                    setNovoStatus(valor as StatusOcorrencia);
                    setErroStatus("");
                  }}
                  style={{
                    flex: 1,
                    color: colors.textoPrincipal,
                  }}
                  dropdownIconColor={colors.textoPrincipal}
                  enabled={!salvando && !selecionandoFoto}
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
              {erroStatus ? (
                <Text style={{ color: colors.erro, marginTop: 4 }}>
                  {erroStatus}
                </Text>
              ) : null}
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
                    borderColor: erroDescricao ? colors.erro : colors.borda,
                    color: colors.textoPrincipal,
                  },
                ]}
                placeholder="Descreva o que está sendo feito ou o que foi realizado..."
                placeholderTextColor={colors.textoSecundario}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                value={descricaoAtualizacao}
                onChangeText={(texto) => {
                  setDescricaoAtualizacao(texto);
                  setErroDescricao("");
                }}
                editable={!salvando && !selecionandoFoto}
              />
              {erroDescricao ? (
                <Text style={{ color: colors.erro, marginTop: 4 }}>
                  {erroDescricao}
                </Text>
              ) : null}
              <Text
                style={[
                  styles.contadorCaracteres,
                  { color: colors.textoSecundario },
                ]}
              >
                {descricaoAtualizacao.trim().length} caracteres (mínimo 10)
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
              {imagemAtualizacao && (
                <View style={styles.previewFotoContainer}>
                  <Image
                    source={{ uri: imagemAtualizacao }}
                    style={styles.previewFoto}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    style={styles.removerFoto}
                    onPress={() => setImagemAtualizacao(null)}
                    disabled={salvando || selecionandoFoto}
                  >
                    <Text style={styles.textoRemoverFoto}>Remover foto ×</Text>
                  </TouchableOpacity>
                </View>
              )}
              <TouchableOpacity
                style={[
                  styles.botaoSelecionarFoto,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
                onPress={() => setEscolhendoOrigem(true)}
                disabled={salvando || selecionandoFoto}
                accessibilityRole="button"
                activeOpacity={0.75}
              >
                {selecionandoFoto ? (
                  <ActivityIndicator color={colors.primario} />
                ) : (
                  <Ionicons
                    name="camera"
                    size={28}
                    color={colors.textoPrincipal}
                  />
                )}
                <Text
                  style={[
                    styles.textoSelecionarFoto,
                    { color: colors.textoPrincipal },
                  ]}
                >
                  {selecionandoFoto
                    ? "Abrindo imagem..."
                    : imagemAtualizacao
                      ? "Substituir foto"
                      : "Selecionar foto"}
                </Text>
                <Text
                  style={[styles.ajudaFoto, { color: colors.textoSecundario }]}
                >
                  Adicione uma imagem da ação realizada.
                </Text>
              </TouchableOpacity>
              {/* BOTÕES */}
              <TouchableOpacity
                style={[
                  styles.botaoSalvar,
                  { backgroundColor: colors.primario },
                  salvando && { opacity: 0.7 },
                ]}
                onPress={registrarAtualizacao}
                disabled={salvando || selecionandoFoto}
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
                disabled={salvando || selecionandoFoto}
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
          {escolhendoOrigem && (
            <View style={styles.origemOverlay}>
              <View
                accessibilityViewIsModal
                style={[
                  styles.origemCard,
                  {
                    backgroundColor: colors.superficie,
                    borderColor: colors.borda,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.origemTitulo,
                    { color: colors.textoPrincipal },
                  ]}
                >
                  Selecionar foto
                </Text>
                <Text
                  style={[
                    styles.modalSubtitulo,
                    { color: colors.textoSecundario, marginBottom: 12 },
                  ]}
                >
                  Escolha de onde deseja adicionar a imagem.
                </Text>
                {(["camera", "galeria"] as const).map((origem) => (
                  <TouchableOpacity
                    key={origem}
                    accessibilityRole="button"
                    style={[
                      styles.origemOpcao,
                      {
                        backgroundColor: colors.secundarioFundo,
                        borderColor: colors.borda,
                      },
                    ]}
                    onPress={() => void selecionarImagem(origem)}
                  >
                    <Ionicons
                      name={
                        origem === "camera"
                          ? "camera-outline"
                          : "images-outline"
                      }
                      size={24}
                      color={colors.primario}
                    />
                    <Text
                      style={[
                        styles.origemTexto,
                        { color: colors.textoPrincipal },
                      ]}
                    >
                      {origem === "camera"
                        ? "Tirar foto"
                        : "Escolher da galeria"}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.textoSecundario}
                    />
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.botaoCancelar}
                  onPress={() => setEscolhendoOrigem(false)}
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
              </View>
            </View>
          )}
        </View>
      </Modal>
      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        destrutivo={
          feedback?.tipo === "confirmacao" && novoStatus === "ARQUIVADO"
        }
        aoFechar={() => setFeedback(null)}
        aoConfirmar={feedback?.aoConfirmar}
      />
      {!!mensagemRapida && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            position: "absolute",
            bottom: 72,
            left: 16,
            right: 16,
            backgroundColor: "#166534",
            padding: 14,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 14 }}>
            {mensagemRapida}
          </Text>
        </View>
      )}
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
    borderRadius: 14,
    padding: 16,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    maxHeight: "90%",
  },
  modalCabecalho: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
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
  origemOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    zIndex: 10,
  },
  origemCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  origemTitulo: { fontSize: 18, fontWeight: "bold" },
  origemOpcao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 9,
    padding: 14,
    marginBottom: 8,
  },
  origemTexto: { flex: 1, fontSize: 14, fontWeight: "600" },
  // FOTO DO MODAL
  botaoSelecionarFoto: {
    borderWidth: 1,
    borderRadius: 9,
    padding: 16,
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
