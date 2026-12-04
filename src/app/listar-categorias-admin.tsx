import HeaderComLogout from "@/components/HeaderComLogout";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";
import {
  CategoriaListagemResponse,
  buscarCategoriasAdmin,
} from "../services/categoriaService";

export default function CategoriasScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [categorias, setCategorias] = useState<CategoriaListagemResponse[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState("");

  const [busca, setBusca] = useState("");
  const [cadastradasPorMim, setCadastradasPorMim] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const versaoCarga = useRef(0);
  const ultimaBusca = useRef<string | null>(null);

  const alterarBusca = (texto: string) => {
    versaoCarga.current++;
    setCarregando(true);
    setErroCarga("");
    setBusca(texto);
  };

  const alterarFiltro = (valor: boolean) => {
    versaoCarga.current++;
    setCarregando(true);
    setErroCarga("");
    setCadastradasPorMim(valor);
  };

  const carregarCategorias = () => setTentativa((valor) => valor + 1);

  useFocusEffect(
    useCallback(() => {
      const versao = ++versaoCarga.current;
      const mudouBusca =
        ultimaBusca.current !== null && ultimaBusca.current !== busca;
      ultimaBusca.current = busca;
      setCarregando(true);
      setErroCarga("");

      const timer = setTimeout(
        async () => {
          try {
            const dados = await buscarCategoriasAdmin(busca, cadastradasPorMim);
            if (versao === versaoCarga.current) setCategorias(dados);
          } catch (error: unknown) {
            if (versao === versaoCarga.current) {
              setCategorias([]);
              setErroCarga(tratarErroApi(error).message);
            }
          } finally {
            if (versao === versaoCarga.current) setCarregando(false);
          }
        },
        mudouBusca ? 400 : 0,
      );

      return () => {
        clearTimeout(timer);
        versaoCarga.current++;
      };
    }, [busca, cadastradasPorMim, tentativa]),
  );

  const formatarData = (valor?: string) => {
    if (!valor) return "N/D";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
      return "N/D";
    }

    return data.toLocaleDateString("pt-BR");
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Categorias
        </Text>

        <TouchableOpacity
          style={[
            styles.botaoNovaCategoria,
            { backgroundColor: colors.primario },
          ]}
          onPress={() => router.push("/cadastrar-categoria-admin" as any)}
        >
          <Text
            style={[styles.textoBotaoNovo, { color: colors.textoPrimario }]}
          >
            + Nova categoria
          </Text>
        </TouchableOpacity>

        <View
          style={[
            styles.campoBusca,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textoSecundario}
          />
          <TextInput
            style={[styles.inputBusca, { color: colors.textoPrincipal }]}
            placeholder="Buscar por ID ou nome"
            placeholderTextColor={colors.textoSecundario}
            value={busca}
            onChangeText={alterarBusca}
            autoCorrect={false}
            autoCapitalize="none"
            maxLength={200}
            accessibilityLabel="Buscar categoria por ID ou nome"
          />
          {!!busca && (
            <TouchableOpacity
              onPress={() => alterarBusca("")}
              accessibilityLabel="Limpar pesquisa"
            >
              <Ionicons
                name="close-circle-outline"
                size={22}
                color={colors.textoSecundario}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.linhaFiltro}>
          <Text style={[styles.textoFiltro, { color: colors.textoPrincipal }]}>
            Cadastradas por mim
          </Text>
          <Switch
            value={cadastradasPorMim}
            onValueChange={alterarFiltro}
            trackColor={{ false: colors.borda, true: colors.primario }}
            accessibilityLabel="Cadastradas por mim"
          />
        </View>

        {carregando ? (
          <ActivityIndicator
            size="large"
            color={colors.primario}
            style={{ marginTop: 20 }}
          />
        ) : erroCarga ? (
          <View style={styles.containerErro}>
            <Text style={[styles.tituloErro, { color: colors.erro }]}>
              Não foi possível carregar as categorias.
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
              onPress={carregarCategorias}
            >
              <Text
                style={[styles.textoBotaoNovo, { color: colors.textoPrimario }]}
              >
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : categorias.length === 0 ? (
          <Text
            style={{
              textAlign: "center",
              marginTop: 20,
              color: colors.textoSecundario,
            }}
          >
            {busca.trim() || cadastradasPorMim
              ? "Nenhuma categoria encontrada com os filtros informados."
              : "Nenhuma categoria cadastrada."}
          </Text>
        ) : (
          categorias.map((cat) => (
            <View
              key={cat.id}
              style={[
                styles.cardCategoria,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              <View style={styles.linhaTopoCard}>
                <Text
                  style={[
                    styles.textoInfo,
                    {
                      color: colors.textoSecundario,
                      flex: 1,
                      marginRight: 8,
                    },
                  ]}
                >
                  <Text
                    style={[styles.negrito, { color: colors.textoPrincipal }]}
                  >
                    Código:
                  </Text>{" "}
                  {cat.id}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: "/editar-categoria-admin" as any,
                      params: {
                        id: cat.id,
                        nome: cat.nome,
                        descricao: cat.descricao,
                        status: cat.status ? "ATIVO" : "INATIVO",
                      },
                    })
                  }
                >
                  <Text
                    style={[styles.botaoEditarCard, { color: colors.primario }]}
                  >
                    ✏️ Editar
                  </Text>
                </TouchableOpacity>
              </View>

              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Nome:
                </Text>{" "}
                {cat.nome}
              </Text>

              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Data de cadastro:
                </Text>{" "}
                {formatarData(cat.dataCadastro)}
              </Text>

              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Status:
                </Text>{" "}
                <Text
                  style={
                    cat.status
                      ? [styles.statusAtivo, { color: colors.sucesso }]
                      : [styles.statusInativo, { color: colors.erro }]
                  }
                >
                  {cat.status ? "ATIVO" : "INATIVO"}
                </Text>
              </Text>

              <Text
                style={[styles.textoInfo, { color: colors.textoSecundario }]}
              >
                <Text
                  style={[styles.negrito, { color: colors.textoPrincipal }]}
                >
                  Descrição:
                </Text>{" "}
                {cat.descricao}
              </Text>
            </View>
          ))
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  campoBusca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  inputBusca: { flex: 1, fontSize: 14, paddingVertical: 10 },
  linhaFiltro: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  textoFiltro: { fontSize: 14, fontWeight: "500", flex: 1 },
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
  botaoNovaCategoria: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  textoBotaoNovo: {
    fontSize: 15,
    fontWeight: "bold",
  },
  cardCategoria: {
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  linhaTopoCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  textoInfo: {
    fontSize: 13,
    marginBottom: 4,
  },
  negrito: {
    fontWeight: "bold",
  },
  statusAtivo: {
    fontWeight: "bold",
  },
  statusInativo: {
    fontWeight: "bold",
  },
  botaoEditarCard: {
    fontSize: 12,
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
  containerErro: {
    alignItems: "center",
    marginTop: 20,
    padding: 12,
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
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
  },
});
