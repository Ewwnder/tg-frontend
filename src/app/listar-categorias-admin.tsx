import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarCategorias } from "../services/categoriaService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function CategoriasScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [categorias, setCategorias] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarCategorias();
  }, []);

  const carregarCategorias = async () => {
    try {
      const dados = await listarCategorias();
      setCategorias(dados);
    } catch (error: any) {
      alert(error.message || "Erro ao carregar categorias.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>Categorias</Text>

        <TouchableOpacity
          style={[styles.botaoNovaCategoria, { backgroundColor: colors.primario }]}
          onPress={() => router.push("/cadastrar-categoria-admin" as any)}
        >
          <Text style={[styles.textoBotaoNovo, { color: colors.textoPrimario }]}>+ Nova categoria</Text>
        </TouchableOpacity>

        {carregando ? (
          <Text style={{ textAlign: "center", marginTop: 20, color: colors.textoSecundario }}>
            Carregando...
          </Text>
        ) : categorias.length === 0 ? (
          <Text style={{ textAlign: "center", marginTop: 20, color: colors.textoSecundario }}>
            Nenhuma categoria cadastrada.
          </Text>
        ) : (
          categorias.map((cat) => (
            <View key={cat.id} style={[styles.cardCategoria, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
              <View style={styles.linhaTopoCard}>
                <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
                  <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Código:</Text> {cat.id}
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
                  <Text style={[styles.botaoEditarCard, { color: colors.primario }]}>✏️ Editar</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
                <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Nome:</Text> {cat.nome}
              </Text>
              <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
                <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Data de cadastro:</Text>{" "}
                {cat.dataCadastro
                  ? new Date(cat.dataCadastro).toLocaleDateString()
                  : "N/D"}
              </Text>
              <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
                <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Status:</Text>{" "}
                <Text
                  style={cat.status ? [styles.statusAtivo, { color: colors.sucesso }] : [styles.statusInativo, { color: colors.erro }]}
                >
                  {cat.status ? "ATIVO" : "INATIVO"}
                </Text>
              </Text>
              <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
                <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Descrição:</Text> {cat.descricao}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.superficie, borderTopColor: colors.borda }]}>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-categorias-admin" as any)}
        >
          <Text style={styles.iconeFooter}>🗂️</Text>
          <Text style={[styles.labelFooter, styles.ativoFooter, { color: colors.primario }]}>
            Categorias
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
});