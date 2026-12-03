import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback, { type TipoFeedback } from "@/components/ModalFeedback";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";
import {
  atualizarCategoria,
  inativarCategoria,
} from "../services/categoriaService";

type Feedback = { tipo: TipoFeedback; mensagem: string; titulo?: string };

export default function EditarCategoriaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{
    id?: string;
    nome?: string;
    descricao?: string;
    status?: string;
  }>();
  const id = params.id || "";
  const [nome, setNome] = useState(params.nome || "");
  const [descricao, setDescricao] = useState(params.descricao || "");
  const statusRecebido = (params.status || "").trim().toUpperCase();
  const estaAtiva =
    statusRecebido === "ATIVO" || statusRecebido === "TRUE"
      ? true
      : statusRecebido === "INATIVO" || statusRecebido === "FALSE"
        ? false
        : null;
  const [carregando, setCarregando] = useState(false);
  const [alterandoStatus, setAlterandoStatus] = useState(false);
  const [erros, setErros] = useState({ nome: "", descricao: "" });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [mensagemRapida, setMensagemRapida] = useState("");
  const enviando = useRef(false);
  const ocupado = carregando || alterandoStatus || !!mensagemRapida;

  useEffect(() => {
    if (!mensagemRapida) return;
    const timer = setTimeout(() => router.back(), 3000);
    return () => clearTimeout(timer);
  }, [mensagemRapida, router]);

  const exibirErro = (error: unknown) =>
    setFeedback({ tipo: "erro", mensagem: tratarErroApi(error).message });

  const handleEditar = async () => {
    if (enviando.current || ocupado || feedback) return;
    const novosErros = {
      nome: nome.trim() ? "" : "Informe o nome da categoria.",
      descricao: descricao.trim() ? "" : "Informe a descrição da categoria.",
    };
    setErros(novosErros);
    if (novosErros.nome || novosErros.descricao) return;
    if (!id) {
      setFeedback({
        tipo: "erro",
        mensagem: "Identificador da categoria não informado.",
      });
      return;
    }
    enviando.current = true;
    setCarregando(true);
    Keyboard.dismiss();
    try {
      await atualizarCategoria(id, {
        nome: nome.trim(),
        descricao: descricao.trim(),
      });
      setMensagemRapida("Categoria atualizada com sucesso!");
    } catch (error: unknown) {
      exibirErro(error);
    } finally {
      enviando.current = false;
      setCarregando(false);
    }
  };

  const solicitarAlteracaoStatus = () => {
    if (enviando.current || ocupado || feedback) return;
    if (!id || estaAtiva === null) {
      setFeedback({
        tipo: "erro",
        mensagem:
          "Não foi possível identificar a categoria ou seu status atual.",
      });
      return;
    }
    Keyboard.dismiss();
    setFeedback({
      tipo: "confirmacao",
      titulo: estaAtiva ? "Inativar categoria?" : "Ativar categoria?",
      mensagem: estaAtiva
        ? "Esta categoria deixará de estar disponível para o registro de novas ocorrências. Deseja continuar?"
        : "Esta categoria voltará a estar disponível para o registro de novas ocorrências. Deseja continuar?",
    });
  };

  const handleAlterarStatus = async () => {
    if (
      enviando.current ||
      ocupado ||
      !id ||
      estaAtiva === null ||
      feedback?.tipo !== "confirmacao"
    )
      return;
    enviando.current = true;
    setFeedback(null);
    setAlterandoStatus(true);
    try {
      await inativarCategoria(id);
      setMensagemRapida(
        estaAtiva
          ? "Categoria inativada com sucesso!"
          : "Categoria ativada com sucesso!",
      );
    } catch (error: unknown) {
      exibirErro(error);
    } finally {
      enviando.current = false;
      setAlterandoStatus(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />
      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        destrutivo={feedback?.tipo === "confirmacao" && estaAtiva === true}
        textoBotao={
          feedback?.tipo === "confirmacao"
            ? estaAtiva
              ? "Inativar"
              : "Ativar"
            : undefined
        }
        aoFechar={() => setFeedback(null)}
        aoConfirmar={handleAlterarStatus}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Editar categoria
        </Text>
        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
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
                borderColor: erros.nome ? colors.erro : colors.borda,
              },
              !!erros.nome && styles.inputComErro,
            ]}
            value={nome}
            editable={!ocupado}
            onChangeText={(texto) => {
              setNome(texto);
              setErros((anterior) => ({ ...anterior, nome: "" }));
            }}
            placeholderTextColor={colors.textoSecundario}
          />
          {!!erros.nome && (
            <Text style={[styles.textoErro, { color: colors.erro }]}>
              {erros.nome}
            </Text>
          )}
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
                borderColor: erros.descricao ? colors.erro : colors.borda,
              },
              !!erros.descricao && styles.inputComErro,
            ]}
            value={descricao}
            editable={!ocupado}
            onChangeText={(texto) => {
              setDescricao(texto);
              setErros((anterior) => ({ ...anterior, descricao: "" }));
            }}
            placeholderTextColor={colors.textoSecundario}
            multiline
            numberOfLines={4}
          />
          {!!erros.descricao && (
            <Text style={[styles.textoErro, { color: colors.erro }]}>
              {erros.descricao}
            </Text>
          )}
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
            <Text
              style={[styles.textoSelect, { color: colors.textoPrincipal }]}
            >
              {estaAtiva === null
                ? "Não informado"
                : estaAtiva
                  ? "ATIVO"
                  : "INATIVO"}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            { backgroundColor: colors.primario },
            ocupado && { opacity: 0.7 },
          ]}
          disabled={ocupado}
          onPress={handleEditar}
        >
          <View style={styles.conteudoBotao}>
            {carregando && <ActivityIndicator color={colors.textoPrimario} />}
            <Text
              style={[styles.textoBotaoSalvar, { color: colors.textoPrimario }]}
            >
              {carregando ? "Salvando..." : "Editar Categoria"}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.botaoInativar,
            {
              backgroundColor:
                estaAtiva === null
                  ? colors.secundarioFundo
                  : estaAtiva
                    ? colors.erro
                    : colors.sucesso,
            },
            (ocupado || estaAtiva === null) && { opacity: 0.7 },
          ]}
          disabled={ocupado || estaAtiva === null}
          onPress={solicitarAlteracaoStatus}
        >
          <View style={styles.conteudoBotao}>
            {alterandoStatus && (
              <ActivityIndicator color={colors.textoPrimario} />
            )}
            <Text
              style={[
                styles.textoBotaoInativar,
                {
                  color:
                    estaAtiva === null
                      ? colors.textoSecundario
                      : colors.textoPrimario,
                },
              ]}
            >
              {alterandoStatus
                ? "Aguarde..."
                : estaAtiva === null
                  ? "Status indisponível"
                  : estaAtiva
                    ? "Inativar Categoria"
                    : "Ativar Categoria"}
            </Text>
          </View>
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
          disabled={ocupado}
          onPress={() => router.back()}
        >
          <Text
            style={[styles.textoBotaoVoltar, { color: colors.textoPrincipal }]}
          >
            Voltar para a tela anterior
          </Text>
        </TouchableOpacity>
      </ScrollView>
      {!!mensagemRapida && (
        <View accessibilityLiveRegion="polite" style={styles.snackbar}>
          <Text style={styles.snackbarTexto}>✓ {mensagemRapida}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setMensagemRapida("");
              router.back();
            }}
          >
            <Text style={styles.snackbarAcao}>OK</Text>
          </TouchableOpacity>
        </View>
      )}
      <View
        style={[
          styles.footer,
          { backgroundColor: colors.superficie, borderTopColor: colors.borda },
        ]}
      >
        <TouchableOpacity
          style={styles.itemFooter}
          disabled={ocupado}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Meu perfil
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          disabled={ocupado}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Ocorrências
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemFooter}
          disabled={ocupado}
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
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 30 },
  tituloSecao: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  formCard: { borderRadius: 10, padding: 16, borderWidth: 1, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "bold", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  inputComErro: { marginBottom: 4 },
  textoErro: { fontSize: 12, lineHeight: 18, marginBottom: 12 },
  textArea: { height: 80, textAlignVertical: "top" },
  selectBox: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
  },
  textoSelect: { fontSize: 13 },
  botaoSalvar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoSalvar: { fontSize: 16, fontWeight: "bold" },
  botaoInativar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoInativar: { fontSize: 16, fontWeight: "bold" },
  botaoVoltarTela: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoVoltar: { fontSize: 16, fontWeight: "bold" },
  conteudoBotao: { flexDirection: "row", alignItems: "center", gap: 10 },
  snackbar: {
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#166534",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  snackbarTexto: { color: "#FFFFFF", flex: 1, fontSize: 14, lineHeight: 20 },
  snackbarAcao: { color: "#FFFFFF", fontWeight: "bold", padding: 8 },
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
  ativoFooter: { fontWeight: "bold" },
});
