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
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function DetalhesOcorrenciaAdminScreen() {
  const router = useRouter();
  const { colors } = useTheme();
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>ℹ️ Detalhes da Ocorrência</Text>

        <View style={[styles.card, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Código:</Text> #
            {ocorrencia?.id?.substring(0, 5) || "01246"}{" "}
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Categoria:</Text>{" "}
            {ocorrencia?.categoriaNome || "Buraco"}
          </Text>
          <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Data de Envio:</Text>{" "}
            {ocorrencia?.dataOcorrencia || "11/04/2025, 11:39"}
          </Text>

          <View style={[styles.pickerContainer, { backgroundColor: colors.secundarioFundo, borderColor: colors.borda }]}>
            <Picker
              selectedValue={ocorrencia?.statusOcorrencia || "PENDENTE"}
              style={{ height: 40, width: 180, color: colors.textoPrincipal }}
              dropdownIconColor={colors.textoPrincipal}
              onValueChange={(itemValue) => handleAtualizarStatus(itemValue)}
            >
              <Picker.Item label="Pendente" value="PENDENTE" color={colors.textoPrincipal} />
              <Picker.Item label="Em Andamento" value="EM_ANDAMENTO" color={colors.textoPrincipal} />
              <Picker.Item label="Concluído" value="CONCLUIDO" color={colors.textoPrincipal} />
              <Picker.Item label="Arquivado" value="ARQUIVADO" color={colors.textoPrincipal} />
            </Picker>
          </View>

          <Text style={[styles.textoInfo, { color: colors.textoSecundario, marginTop: 10 }]}>
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Rua:</Text>{" "}
            {ocorrencia?.localizacao?.logradouro || "Avenida Tiradentes"}
          </Text>
          <Text style={[styles.textoInfo, { color: colors.textoSecundario }]}>
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Latitude:</Text>{" "}
            {ocorrencia?.localizacao?.latitude || "-23.290938"}{" "}
            <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>Longitude:</Text>{" "}
            {ocorrencia?.localizacao?.longitude || "-47.298299"}
          </Text>

          <Text style={[styles.labelFoto, { color: colors.textoPrincipal }]}>Foto da Ocorrência:</Text>
          <View style={[styles.boxFoto, { backgroundColor: colors.secundarioFundo }]}>
            {ocorrencia?.urlFoto ? (
              <Image
                source={{ uri: ocorrencia.urlFoto }}
                style={styles.imagemPreview}
              />
            ) : (
              <Text style={[styles.textoFoto, { color: colors.textoSecundario }]}>[Sem imagem]</Text>
            )}
          </View>

          <Text style={[styles.labelAvaliacoes, { color: colors.textoPrincipal }]}>Avaliações dos cidadãos</Text>
          <View style={styles.avaliacoesContainer}>
            <View style={styles.avaliacaoBox}>
              <Text>👍</Text>
              <Text style={[styles.textoResolvido, { color: colors.sucesso }]}>Resolvido</Text>
              <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>
                {ocorrencia?.avaliacoesPositivas || 2}
              </Text>
            </View>
            <View style={styles.avaliacaoBox}>
              <Text>👎</Text>
              <Text style={[styles.textoNaoResolvido, { color: colors.erro }]}>Ainda não</Text>
              <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>
                {ocorrencia?.avaliacoesNegativas || 327}
              </Text>
            </View>
          </View>
        </View>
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
  labelAvaliacoes: {
    fontWeight: "bold",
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
    fontWeight: "bold",
  },
  textoNaoResolvido: {
    fontSize: 11,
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
  imagemPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 8,
  },
});