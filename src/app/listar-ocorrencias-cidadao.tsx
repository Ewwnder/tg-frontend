import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { listarCategorias } from "../services/categoriaService";
import { listarOcorrencias } from "../services/ocorrenciaService";

// Ajuste os campos conforme o DTO do backend
interface Ocorrencia {
  codigoOcorrencia: string;
  categoriaNome: string;
  nomeRua: string;
  dataOcorrencia: string;
  status: string;
}

interface Categoria {
  id: string;
  nome: string;
}

export default function ListarOcorrenciasScreen() {
  const router = useRouter();

  const [lista, setLista] = useState<Ocorrencia[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [totalElementos, setTotalElementos] = useState(0);

  const [status, setStatus] = useState("");
  const [categoria, setCategoria] = useState("");
  const [feitosPorMim, setFeitosPorMim] = useState(false);
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  // Navega para a tela de detalhes conforme o perfil
  const abrirDetalhesOcorrencia = async (id: string) => {
    try {
      const storedRole = await AsyncStorage.getItem("@avisa_ai_role");

      const pathname =
        storedRole === "ADMIN"
          ? "/detalhes-ocorrencia-admin"
          : "/detalhes-ocorrencia";

      router.push({
        pathname: pathname as any,
        params: { id },
      });
    } catch (error) {
      Alert.alert("Erro", "Não foi possível identificar seu perfil.");
    }
  };

  // Carrega as categorias disponíveis
  useEffect(() => {
    let ativo = true;

    const carregarCategorias = async () => {
      try {
        const resposta = await listarCategorias();

        const categoriasAtivas = resposta.filter((cat) => cat.status === true);

        if (ativo) {
          setCategorias(categoriasAtivas);
        }
      } catch (error: any) {
        if (ativo) {
          Alert.alert(error.message || "Erro ao carregar categorias");
        }
      }
    };

    carregarCategorias();

    return () => {
      ativo = false;
    };
  }, []);

  // Atualiza a listagem ao voltar para a tela,
  // trocar de página ou alterar filtros.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarLista() {
        setCarregando(true);

        try {
          const dados = await listarOcorrencias({
            status: status || undefined,
            categoria: categoria || undefined,
            feitosPorMim,
            page: pagina,
            size: 5,
          });

          if (ativo) {
            setLista(dados.content);
            setTotalPaginas(dados.totalPages);
            setTotalElementos(dados.totalElements);
          }
        } catch (error: any) {
          if (ativo) {
            Alert.alert(
              "Erro",
              error.message || "Erro ao carregar ocorrências.",
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarLista();

      return () => {
        ativo = false;
      };
    }, [pagina, status, categoria, feitosPorMim]),
  );

  const limparFiltros = () => {
    setStatus("");
    setCategoria("");
    setFeitosPorMim(false);
    setPagina(0);
  };

  const formatarData = (data: string) => {
    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
      return "Data não informada";
    }

    return valor.toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatarStatus = (valor: string) => {
    switch (valor?.toUpperCase()) {
      case "PENDENTE":
        return "Pendente";
      case "EM_ANDAMENTO":
        return "Em andamento";
      case "CONCLUIDA":
      case "CONCLUIDO":
      case "RESOLVIDA":
        return "Concluída";
      default:
        return valor || "Pendente";
    }
  };

  const corStatus = (valor: string) => {
    switch (valor?.toUpperCase()) {
      case "PENDENTE":
        return "#C62828";
      case "EM_ANDAMENTO":
        return "#E6A700";
      case "CONCLUIDA":
      case "CONCLUIDO":
      case "RESOLVIDA":
        return "#008018";
      default:
        return "#666666";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.botaoVoltar}
        >
          <Text style={styles.textoVoltar}>⏻</Text>
        </TouchableOpacity>

        <Text style={styles.tituloHeader}>Avisa Aí</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.tituloSecao}>Lista de Ocorrências</Text>

        {/* Botão de filtros */}
        <TouchableOpacity
          style={styles.botaoFiltro}
          onPress={() => setMostrarFiltros(!mostrarFiltros)}
        >
          <Text style={styles.textoFiltro}>
            ⚙️ Filtros {mostrarFiltros ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {/* Painel de filtros */}
        {mostrarFiltros && (
          <View style={styles.containerFiltros}>
            <Text style={styles.labelFiltro}>Status</Text>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={status}
                onValueChange={(valor) => {
                  setStatus(valor);
                  setPagina(0);
                }}
              >
                <Picker.Item label="Todos" value="" />
                <Picker.Item label="Pendente" value="PENDENTE" />
                <Picker.Item label="Em andamento" value="EM_ANDAMENTO" />
                <Picker.Item label="Concluída" value="CONCLUIDA" />
              </Picker>
            </View>

            <Text style={styles.labelFiltro}>Categoria da ocorrência</Text>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={categoria}
                onValueChange={(valor) => {
                  setCategoria(valor);
                  setPagina(0);
                }}
              >
                <Picker.Item label="Todas" value="" />

                {categorias.map((cat) => (
                  <Picker.Item key={cat.id} label={cat.nome} value={cat.nome} />
                ))}
              </Picker>
            </View>

            <View style={styles.linhaSwitch}>
              <Text style={styles.labelFiltro}>Apenas minhas ocorrências</Text>

              <Switch
                value={feitosPorMim}
                onValueChange={(valor) => {
                  setFeitosPorMim(valor);
                  setPagina(0);
                }}
                trackColor={{
                  false: "#CCCCCC",
                  true: "#81C784",
                }}
                thumbColor={feitosPorMim ? "#008018" : "#F4F3F4"}
              />
            </View>

            <TouchableOpacity
              style={styles.botaoLimpar}
              onPress={limparFiltros}
            >
              <Text style={styles.textoLimpar}>Limpar filtros</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quantidade de resultados */}
        {!carregando && (
          <Text style={styles.totalOcorrencias}>
            {totalElementos} ocorrência(s) encontrada(s)
          </Text>
        )}

        {/* Listagem */}
        {carregando ? (
          <View style={styles.carregamento}>
            <ActivityIndicator size="large" color="#C62828" />
            <Text style={styles.textoCarregando}>
              Carregando ocorrências...
            </Text>
          </View>
        ) : lista.length === 0 ? (
          <Text style={styles.mensagemVazia}>
            Nenhuma ocorrência encontrada.
          </Text>
        ) : (
          lista.map((item) => (
            <TouchableOpacity
              key={item.codigoOcorrencia}
              style={styles.cardOcorrencia}
              onPress={() => abrirDetalhesOcorrencia(item.codigoOcorrencia)}
            >
              <View style={styles.cardConteudo}>
                <View style={styles.cardInformacoes}>
                  <Text style={styles.tituloCard}>
                    {item.categoriaNome || "Ocorrência"}
                  </Text>

                  <Text style={styles.textoCard}>
                    {item.nomeRua || "Endereço não informado"}
                  </Text>

                  <Text style={styles.textoCard}>
                    {formatarData(item.dataOcorrencia)}
                  </Text>
                </View>

                <View style={styles.areaStatus}>
                  <View
                    style={[
                      styles.indicadorStatus,
                      {
                        backgroundColor: corStatus(item.status),
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.textoStatus,
                      {
                        color: corStatus(item.status),
                      },
                    ]}
                  >
                    {formatarStatus(item.status)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}

        {/* Paginação */}
        {!carregando && totalPaginas > 0 && (
          <View style={styles.paginacao}>
            <TouchableOpacity
              disabled={pagina === 0}
              onPress={() => setPagina((p) => Math.max(0, p - 1))}
              style={[
                styles.botaoPagina,
                pagina === 0 && styles.botaoDesabilitado,
              ]}
            >
              <Text style={styles.textoPagina}>◀ Anterior</Text>
            </TouchableOpacity>

            <Text style={styles.indicadorPagina}>
              {pagina + 1} de {totalPaginas}
            </Text>

            <TouchableOpacity
              disabled={pagina >= totalPaginas - 1}
              onPress={() =>
                setPagina((p) => Math.min(totalPaginas - 1, p + 1))
              }
              style={[
                styles.botaoPagina,
                pagina >= totalPaginas - 1 && styles.botaoDesabilitado,
              ]}
            >
              <Text style={styles.textoPagina}>Próxima ▶</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Rodapé */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={styles.labelFooter}>Meu perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/tela-geral" as any)}
        >
          <Text style={styles.iconeFooter}>🗺️</Text>
          <Text style={styles.labelFooter}>Mapa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/notificacoes" as any)}
        >
          <Text style={styles.iconeFooter}>🔔</Text>
          <Text style={styles.labelFooter}>Notificações</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    height: 60,
    backgroundColor: "#C62828",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  botaoVoltar: {
    position: "absolute",
    left: 16,
  },
  textoVoltar: {
    fontSize: 22,
    color: "#FFFFFF",
  },
  tituloHeader: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    fontStyle: "italic",
  },
  scroll: {
    padding: 16,
    paddingBottom: 30,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#000000",
  },
  botaoFiltro: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  textoFiltro: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333333",
  },
  containerFiltros: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    padding: 12,
    marginBottom: 16,
  },
  labelFiltro: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 6,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    marginBottom: 14,
    overflow: "hidden",
  },
  linhaSwitch: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 12,
  },
  botaoLimpar: {
    borderWidth: 1,
    borderColor: "#C62828",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    marginTop: 8,
  },
  textoLimpar: {
    color: "#C62828",
    fontWeight: "bold",
  },
  totalOcorrencias: {
    fontSize: 12,
    color: "#666666",
    marginBottom: 12,
  },
  carregamento: {
    alignItems: "center",
    marginTop: 30,
    gap: 12,
  },
  textoCarregando: {
    color: "#666666",
    fontSize: 14,
  },
  mensagemVazia: {
    textAlign: "center",
    color: "#666666",
    marginVertical: 30,
  },
  cardOcorrencia: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DDDDDD",
  },
  cardConteudo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardInformacoes: {
    flex: 1,
    paddingRight: 10,
  },
  tituloCard: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 4,
  },
  textoCard: {
    fontSize: 14,
    color: "#666666",
    marginBottom: 8,
  },
  areaStatus: {
    alignItems: "center",
    width: 90,
    gap: 6,
  },
  indicadorStatus: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  textoStatus: {
    fontSize: 11,
    fontWeight: "bold",
    textAlign: "center",
  },
  paginacao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  botaoPagina: {
    backgroundColor: "#C62828",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  botaoDesabilitado: {
    backgroundColor: "#CCCCCC",
  },
  textoPagina: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  indicadorPagina: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333333",
  },
  footer: {
    height: 60,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#DDDDDD",
  },
  itemFooter: {
    alignItems: "center",
  },
  iconeFooter: {
    fontSize: 18,
  },
  labelFooter: {
    fontSize: 11,
    color: "#000000",
    marginTop: 2,
  },
});
