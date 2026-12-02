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
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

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
  const { colors } = useTheme();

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
    } catch {
      Alert.alert("Erro", "Não foi possível identificar seu perfil.");
    }
  };

  useEffect(() => {
    let ativo = true;

    const carregarCategorias = async () => {
      try {
        const resposta = await listarCategorias();
        const categoriasAtivas = resposta.filter((cat: any) => cat.status === true);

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
        return colors.erro;
      case "EM_ANDAMENTO":
        return colors.alerta;
      case "CONCLUIDA":
      case "CONCLUIDO":
      case "RESOLVIDA":
        return colors.sucesso;
      default:
        return colors.textoSecundario;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Lista de Ocorrências
        </Text>

        <TouchableOpacity
          style={[
            styles.botaoFiltro,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
          onPress={() => setMostrarFiltros(!mostrarFiltros)}
        >
          <Text style={[styles.textoFiltro, { color: colors.textoPrincipal }]}>
            ⚙️ Filtros {mostrarFiltros ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {mostrarFiltros && (
          <View
            style={[
              styles.containerFiltros,
              { backgroundColor: colors.superficie, borderColor: colors.borda },
            ]}
          >
            <Text style={[styles.labelFiltro, { color: colors.textoPrincipal }]}>
              Status
            </Text>

            <View
              style={[
                styles.pickerContainer,
                { borderColor: colors.borda, backgroundColor: colors.superficie },
              ]}
            >
              <Picker
                selectedValue={status}
                onValueChange={(valor) => {
                  setStatus(valor);
                  setPagina(0);
                }}
                style={{ color: colors.textoPrincipal }}
                dropdownIconColor={colors.textoPrincipal}
              >
                <Picker.Item label="Todos" value="" color={colors.textoPrincipal} />
                <Picker.Item label="Pendente" value="PENDENTE" color={colors.textoPrincipal} />
                <Picker.Item label="Em andamento" value="EM_ANDAMENTO" color={colors.textoPrincipal} />
                <Picker.Item label="Concluída" value="CONCLUIDA" color={colors.textoPrincipal} />
              </Picker>
            </View>

            <Text style={[styles.labelFiltro, { color: colors.textoPrincipal }]}>
              Categoria da ocorrência
            </Text>

            <View
              style={[
                styles.pickerContainer,
                { borderColor: colors.borda, backgroundColor: colors.superficie },
              ]}
            >
              <Picker
                selectedValue={categoria}
                onValueChange={(valor) => {
                  setCategoria(valor);
                  setPagina(0);
                }}
                style={{ color: colors.textoPrincipal }}
                dropdownIconColor={colors.textoPrincipal}
              >
                <Picker.Item label="Todas" value="" color={colors.textoPrincipal} />
                {categorias.map((cat) => (
                  <Picker.Item
                    key={cat.id}
                    label={cat.nome}
                    value={cat.nome}
                    color={colors.textoPrincipal}
                  />
                ))}
              </Picker>
            </View>

            <View style={styles.switchLinha}>
              <Text
                style={[
                  styles.labelFiltro,
                  { color: colors.textoPrincipal, marginBottom: 0 },
                ]}
              >
                Apenas ocorrências feitas por mim
              </Text>
              <Switch
                value={feitosPorMim}
                onValueChange={(valor) => {
                  setFeitosPorMim(valor);
                  setPagina(0);
                }}
                trackColor={{ false: colors.borda, true: colors.primario }}
                thumbColor={colors.textoPrimario}
              />
            </View>

            <TouchableOpacity
              style={[styles.botaoLimpar, { borderColor: colors.erro }]}
              onPress={limparFiltros}
            >
              <Text style={[styles.textoLimpar, { color: colors.erro }]}>
                Limpar filtros
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!carregando && (
          <Text style={[styles.totalOcorrencias, { color: colors.textoSecundario }]}>
            {totalElementos} ocorrência(s) encontrada(s)
          </Text>
        )}

        {carregando ? (
          <View style={styles.carregamento}>
            <ActivityIndicator size="large" color={colors.primario} />
            <Text style={[styles.textoCarregando, { color: colors.textoSecundario }]}>
              Carregando ocorrências...
            </Text>
          </View>
        ) : lista.length === 0 ? (
          <Text style={[styles.mensagemVazia, { color: colors.textoSecundario }]}>
            Nenhuma ocorrência encontrada.
          </Text>
        ) : (
          lista.map((item) => (
            <TouchableOpacity
              key={item.codigoOcorrencia}
              style={[
                styles.cardOcorrencia,
                { backgroundColor: colors.superficie, borderColor: colors.borda },
              ]}
              onPress={() => abrirDetalhesOcorrencia(item.codigoOcorrencia)}
            >
              <View style={styles.cardConteudo}>
                <View style={styles.cardInformacoes}>
                  <Text style={[styles.tituloCard, { color: colors.textoPrincipal }]}>
                    {item.categoriaNome || "Ocorrência"}
                  </Text>

                  <Text style={[styles.textoCard, { color: colors.textoSecundario }]}>
                    {item.nomeRua || "Endereço não informado"}
                  </Text>

                  <Text style={[styles.textoCard, { color: colors.textoSecundario }]}>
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

        {!carregando && totalPaginas > 0 && (
          <View style={styles.paginacao}>
            <TouchableOpacity
              disabled={pagina === 0}
              onPress={() => setPagina((p) => Math.max(0, p - 1))}
              style={[
                styles.botaoPagina,
                { backgroundColor: colors.primario },
                pagina === 0 && {
                  backgroundColor: colors.secundarioFundo,
                  opacity: 0.5,
                },
              ]}
            >
              <Text style={[styles.textoPagina, { color: colors.textoPrimario }]}>
                ◀ Anterior
              </Text>
            </TouchableOpacity>

            <Text style={[styles.indicadorPagina, { color: colors.textoPrincipal }]}>
              {pagina + 1} de {totalPaginas}
            </Text>

            <TouchableOpacity
              disabled={pagina >= totalPaginas - 1}
              onPress={() =>
                setPagina((p) => Math.min(totalPaginas - 1, p + 1))
              }
              style={[
                styles.botaoPagina,
                { backgroundColor: colors.primario },
                pagina >= totalPaginas - 1 && {
                  backgroundColor: colors.secundarioFundo,
                  opacity: 0.5,
                },
              ]}
            >
              <Text style={[styles.textoPagina, { color: colors.textoPrimario }]}>
                Próxima ▶
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.superficie, borderTopColor: colors.borda },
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
          onPress={() => router.push("/tela-geral" as any)}
        >
          <Text style={styles.iconeFooter}>🗺️</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Mapa
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/notificacoes" as any)}
        >
          <Text style={styles.iconeFooter}>🔔</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Notificações
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 30 },
  tituloSecao: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  botaoFiltro: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  textoFiltro: { fontSize: 14, fontWeight: "bold" },
  containerFiltros: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  labelFiltro: { fontSize: 14, fontWeight: "bold", marginBottom: 6 },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 14,
    overflow: "hidden",
  },
  switchLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingVertical: 4,
  },
  botaoLimpar: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    marginTop: 8,
  },
  textoLimpar: { fontWeight: "bold" },
  totalOcorrencias: { fontSize: 12, marginBottom: 12 },
  carregamento: { alignItems: "center", marginTop: 30, gap: 12 },
  textoCarregando: { fontSize: 14 },
  mensagemVazia: { textAlign: "center", marginVertical: 30 },
  cardOcorrencia: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardConteudo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardInformacoes: { flex: 1, paddingRight: 10 },
  tituloCard: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  textoCard: { fontSize: 14, marginBottom: 8 },
  areaStatus: { alignItems: "center", width: 90, gap: 6 },
  indicadorStatus: { width: 20, height: 20, borderRadius: 10 },
  textoStatus: { fontSize: 11, fontWeight: "bold", textAlign: "center" },
  paginacao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  botaoPagina: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  textoPagina: { fontSize: 12, fontWeight: "bold" },
  indicadorPagina: { fontSize: 14, fontWeight: "bold" },
  footer: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: { alignItems: "center" },
  iconeFooter: { fontSize: 18 },
  labelFooter: { fontSize: 11, marginTop: 2 },
});