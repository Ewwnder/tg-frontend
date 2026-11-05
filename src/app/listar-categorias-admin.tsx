import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarCategorias } from "../services/categoriaService";

export default function CategoriasScreen() {
  const router = useRouter();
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back() as any}
          style={styles.botaoVoltar}
        >
          <Text style={styles.textoVoltar}>⏻</Text>
        </TouchableOpacity>
        <Text style={styles.tituloHeader}>Avisa Aí</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.tituloSecao}>Categorias</Text>

        <TouchableOpacity
          style={styles.botaoNovaCategoria}
          onPress={() => router.push("/cadastrar-categoria-admin" as any)}
        >
          <Text style={styles.textoBotaoNovo}>+ Nova categoria</Text>
        </TouchableOpacity>

        {carregando ? (
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            Carregando...
          </Text>
        ) : categorias.length === 0 ? (
          <Text style={{ textAlign: "center", marginTop: 20, color: "#777" }}>
            Nenhuma categoria cadastrada.
          </Text>
        ) : (
          categorias.map((cat) => (
            <View key={cat.id} style={styles.cardCategoria}>
              <View style={styles.linhaTopoCard}>
                <Text style={styles.textoInfo}>
                  <Text style={styles.negrito}>Código:</Text> {cat.id}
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
                  <Text style={styles.botaoEditarCard}>✏️ Editar</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.textoInfo}>
                <Text style={styles.negrito}>Nome:</Text> {cat.nome}
              </Text>
              <Text style={styles.textoInfo}>
                <Text style={styles.negrito}>Data de cadastro:</Text>{" "}
                {cat.dataCadastro
                  ? new Date(cat.dataCadastro).toLocaleDateString()
                  : "N/D"}
              </Text>
              <Text style={styles.textoInfo}>
                <Text style={styles.negrito}>Status:</Text>{" "}
                <Text
                  style={cat.status ? styles.statusAtivo : styles.statusInativo}
                >
                  {cat.status ? "ATIVO" : "INATIVO"}
                </Text>
              </Text>
              <Text style={styles.textoInfo}>
                <Text style={styles.negrito}>Descrição:</Text> {cat.descricao}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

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
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={styles.labelFooter}>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-categorias-admin" as any)}
        >
          <Text style={styles.iconeFooter}>🗂️</Text>
          <Text style={[styles.labelFooter, styles.ativoFooter]}>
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
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#000000",
  },
  botaoNovaCategoria: {
    backgroundColor: "#008018",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  textoBotaoNovo: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  cardCategoria: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DDDDDD",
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
    color: "#333333",
    marginBottom: 4,
  },
  negrito: {
    fontWeight: "bold",
    color: "#000000",
  },
  statusAtivo: {
    color: "#008018",
    fontWeight: "bold",
  },
  statusInativo: {
    color: "#C62828",
    fontWeight: "bold",
  },
  botaoEditarCard: {
    fontSize: 12,
    color: "#C62828",
    fontWeight: "bold",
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
  ativoFooter: {
    color: "#C62828",
    fontWeight: "bold",
  },
});
