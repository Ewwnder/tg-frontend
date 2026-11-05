import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  atualizarStatusOcorrencia,
  buscarOcorrenciaPorId,
} from "../services/ocorrenciaService";

export default function DetalhesOcorrenciaAdminScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const ocorrenciaId = (params.id as string) || "1";

  const [ocorrencia, setOcorrencia] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarDetalhes();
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

  const handleAtualizarStatus = async (novoStatus: string) => {
    try {
      await atualizarStatusOcorrencia(ocorrenciaId, novoStatus);
      alert("Status atualizado com sucesso!");
      carregarDetalhes();
    } catch (error: any) {
      alert(error.message || "Erro ao atualizar status.");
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
        <Text style={styles.tituloSecao}>ℹ️ Detalhes da Ocorrência</Text>

        <View style={styles.card}>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Código:</Text> #
            {ocorrencia?.id?.substring(0, 5) || "01246"}{" "}
            <Text style={styles.negrito}>Categoria:</Text>{" "}
            {ocorrencia?.categoriaNome || "Buraco"}
          </Text>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Data de Envio:</Text>{" "}
            {ocorrencia?.dataOcorrencia || "11/04/2025, 11:39"}
          </Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={ocorrencia?.statusOcorrencia || "PENDENTE"}
              style={{ height: 40, width: 170 }}
              onValueChange={(itemValue) => handleAtualizarStatus(itemValue)}
            >
              <Picker.Item label="Pendente" value="PENDENTE" />
              <Picker.Item label="Em Andamento" value="EM_ANDAMENTO" />
              <Picker.Item label="Concluído" value="CONCLUIDO" />
              <Picker.Item label="Arquivado" value="ARQUIVADO" />
            </Picker>
          </View>

          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Rua:</Text>{" "}
            {ocorrencia?.localizacao?.logradouro || "Avenida Tiradentes"}
          </Text>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Latitude:</Text>{" "}
            {ocorrencia?.localizacao?.latitude || "-23.290938"}{" "}
            <Text style={styles.negrito}>Longitude:</Text>{" "}
            {ocorrencia?.localizacao?.longitude || "-47.298299"}
          </Text>

          <Text style={styles.labelFoto}>Foto da Ocorrência:</Text>
          <View style={styles.boxFoto}>
            {ocorrencia?.urlFoto ? (
              <Image
                source={{ uri: ocorrencia.urlFoto }}
                style={styles.imagemPreview}
              />
            ) : (
              <Text style={styles.textoFoto}>[Sem imagem]</Text>
            )}
          </View>

          <Text style={styles.labelAvaliacoes}>Avaliações dos cidadãos</Text>
          <View style={styles.avaliacoesContainer}>
            <View style={styles.avaliacaoBox}>
              <Text>👍</Text>
              <Text style={styles.textoResolvido}>Resolvido</Text>
              <Text style={styles.negrito}>
                {ocorrencia?.avaliacoesPositivas || 2}
              </Text>
            </View>
            <View style={styles.avaliacaoBox}>
              <Text>👎</Text>
              <Text style={styles.textoNaoResolvido}>Ainda não</Text>
              <Text style={styles.negrito}>
                {ocorrencia?.avaliacoesNegativas || 327}
              </Text>
            </View>
          </View>
        </View>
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
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DDDDDD",
  },
  textoInfo: {
    fontSize: 13,
    color: "#333333",
    marginBottom: 6,
  },
  negrito: {
    fontWeight: "bold",
    color: "#000000",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
  },
  bolaStatusVermelha: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#C62828",
    marginLeft: 6,
    marginRight: 4,
  },
  textoPendente: {
    color: "#C62828",
    fontWeight: "bold",
    fontSize: 13,
    flex: 1,
  },
  botaoAtualizarPequeno: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  textoBotaoAtualizar: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#000000",
  },
  labelFoto: {
    fontWeight: "bold",
    color: "#000000",
    marginTop: 10,
  },
  boxFoto: {
    width: "100%",
    height: 140,
    backgroundColor: "#E0E0E0",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  textoFoto: {
    color: "#777777",
    fontStyle: "italic",
    fontSize: 12,
  },
  labelAvaliacoes: {
    fontWeight: "bold",
    color: "#000000",
    marginTop: 15,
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
    color: "#008018",
    fontWeight: "bold",
  },
  textoNaoResolvido: {
    fontSize: 11,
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
  imagemPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
    backgroundColor: "#FAFAFA",
  },
});
