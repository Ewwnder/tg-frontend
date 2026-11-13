import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  atualizarCategoria,
  inativarCategoria,
} from "../services/categoriaService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function EditarCategoriaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();

  const id = (params.id as string) || "";
  const [nome, setNome] = useState((params.nome as string) || "");
  const [descricao, setDescricao] = useState((params.descricao as string) || "");
  const [status, setStatus] = useState((params.status as string) || "ATIVO");
  const [carregando, setCarregando] = useState(false);
  const [alterandoStatus, setAlterandoStatus] = useState(false);

  const handleEditar = async () => {
    if (!nome.trim() || !descricao.trim()) {
      alert("Preencha todos os campos.");
      return;
    }

    setCarregando(true);
    try {
      await atualizarCategoria(id, { nome, descricao });
      alert("Categoria atualizada com sucesso!");
      router.back();
    } catch (error: any) {
      alert(error.message || "Erro ao atualizar categoria.");
    } finally {
      setCarregando(false);
    }
  };

  const handleAlterarStatus = async () => {
    const estaAtiva = status.toUpperCase() === "ATIVO";

    setAlterandoStatus(true);
    try {
      // A mesma função do service alterna o status:
      // ATIVO -> INATIVO e INATIVO -> ATIVO.
      await inativarCategoria(id);

      alert(
        estaAtiva
          ? "Categoria inativada com sucesso!"
          : "Categoria ativada com sucesso!"
      );

      router.back();
    } catch (error: any) {
      alert(error.message || "Erro ao alterar status da categoria.");
    } finally {
      setAlterandoStatus(false);
    }
  };

  const estaAtiva = status.toUpperCase() === "ATIVO";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Editar categoria
        </Text>

        <View
          style={[
            styles.formCard,
            {
              backgroundColor: colors.superficie,
              borderColor: colors.borda,
            },
          ]}
        >
          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Código/ID:
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.secundarioFundo,
                color: colors.textoSecundario,
                borderColor: colors.borda,
              },
            ]}
            value={id}
            editable={false}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Nome:
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.superficie,
                color: colors.textoPrincipal,
                borderColor: colors.borda,
              },
            ]}
            value={nome}
            onChangeText={setNome}
            placeholderTextColor={colors.textoSecundario}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Descrição:
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.superficie,
                color: colors.textoPrincipal,
                borderColor: colors.borda,
              },
            ]}
            value={descricao}
            onChangeText={setDescricao}
            placeholderTextColor={colors.textoSecundario}
            multiline
            numberOfLines={4}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Status: 
          </Text>
          <View
            style={[
              styles.selectBox,
              {
                backgroundColor: colors.secundarioFundo,
                borderColor: colors.borda,
              },
            ]}
          >
            <Text style={[styles.textoSelect, { color: colors.textoPrincipal }]}>
              {status}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            { backgroundColor: colors.primario },
            carregando && { opacity: 0.7 },
          ]}
          disabled={carregando || alterandoStatus}
          onPress={handleEditar}
        >
          <Text style={[styles.textoBotaoSalvar, { color: colors.textoPrimario }]}>
            {carregando ? "Salvando..." : "Editar Categoria"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoInativar,
            { backgroundColor: estaAtiva ? colors.erro : colors.sucesso },
            alterandoStatus && { opacity: 0.7 },
          ]}
          disabled={alterandoStatus || carregando}
          onPress={handleAlterarStatus}
        >
          <Text
            style={[
              styles.textoBotaoInativar,
              { color: colors.textoPrimario },
            ]}
          >
            {alterandoStatus
              ? "Aguarde..."
              : estaAtiva
                ? "Inativar Categoria"
                : "Ativar Categoria"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoVoltarTela,
            {
              backgroundColor: colors.secundarioFundo,
              borderColor: colors.borda,
              borderWidth: 1,
            },
          ]}
          onPress={() => router.back()}
        >
          <Text
            style={[
              styles.textoBotaoVoltar,
              { color: colors.textoPrincipal },
            ]}
          >
            Voltar para a tela anterior
          </Text>
        </TouchableOpacity>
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
  formCard: {
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  selectBox: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
  },
  textoSelect: {
    fontSize: 13,
  },
  botaoSalvar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoSalvar: {
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoInativar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoInativar: {
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoVoltarTela: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoVoltar: {
    fontSize: 16,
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
