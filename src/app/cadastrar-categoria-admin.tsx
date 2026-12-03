import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback, { TipoFeedback } from "@/components/ModalFeedback";

import { useRouter } from "expo-router";
import { useState } from "react";

import {
  ActivityIndicator,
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
import { cadastrarCategoria } from "../services/categoriaService";

export default function CadastrarCategoriaScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [carregando, setCarregando] = useState(false);

  // Erros de preenchimento
  const [erros, setErros] = useState({
    nome: "",
    descricao: "",
  });

  // Modal de feedback
  const [feedback, setFeedback] = useState<{
    visivel: boolean;
    tipo: TipoFeedback;
    mensagem: string;
  }>({
    visivel: false,
    tipo: "erro",
    mensagem: "",
  });

  const exibirFeedback = (tipo: TipoFeedback, mensagem: string) => {
    setFeedback({
      visivel: true,
      tipo,
      mensagem,
    });
  };

  const fecharFeedback = () => {
    const cadastroRealizado = feedback.tipo === "sucesso";

    setFeedback((anterior) => ({
      ...anterior,
      visivel: false,
    }));

    if (cadastroRealizado) {
      router.back();
    }
  };

  // ======================================================
  // VALIDAÇÃO DOS CAMPOS
  // ======================================================

  const validarCampos = (): boolean => {
    const novosErros = {
      nome: !nome.trim() ? "Informe o nome da categoria." : "",

      descricao: !descricao.trim() ? "Informe a descrição da categoria." : "",
    };

    setErros(novosErros);

    return !novosErros.nome && !novosErros.descricao;
  };

  // ======================================================
  // CADASTRAR CATEGORIA
  // ======================================================

  const handleCadastrar = async () => {
    if (carregando) return;

    if (!validarCampos()) return;

    setCarregando(true);

    try {
      await cadastrarCategoria({
        nome: nome.trim(),
        descricao: descricao.trim(),
      });

      exibirFeedback("sucesso", "Categoria cadastrada com sucesso!");
    } catch (error: unknown) {
      const { message } = tratarErroApi(error);

      exibirFeedback("erro", message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ModalFeedback
        visivel={feedback.visivel}
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={fecharFeedback}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          Cadastrar categoria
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
          {/* NOME */}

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
              erros.nome ? styles.inputComErro : null,
            ]}
            value={nome}
            onChangeText={(texto) => {
              setNome(texto);

              if (erros.nome) {
                setErros((anterior) => ({
                  ...anterior,
                  nome: "",
                }));
              }
            }}
            placeholder="Nome da categoria"
            placeholderTextColor={colors.textoSecundario}
            editable={!carregando}
          />

          {!!erros.nome && (
            <Text style={[styles.textoErro, { color: colors.erro }]}>
              {erros.nome}
            </Text>
          )}

          {/* DESCRIÇÃO */}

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
              erros.descricao ? styles.inputComErro : null,
            ]}
            value={descricao}
            onChangeText={(texto) => {
              setDescricao(texto);

              if (erros.descricao) {
                setErros((anterior) => ({
                  ...anterior,
                  descricao: "",
                }));
              }
            }}
            placeholder="Descrição detalhada"
            placeholderTextColor={colors.textoSecundario}
            multiline
            numberOfLines={4}
            editable={!carregando}
          />

          {!!erros.descricao && (
            <Text style={[styles.textoErro, { color: colors.erro }]}>
              {erros.descricao}
            </Text>
          )}

          {/* STATUS */}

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
              style={[styles.textoSelect, { color: colors.textoSecundario }]}
            >
              ATIVO (Automático ao cadastrar)
            </Text>
          </View>
        </View>

        {/* BOTÃO CADASTRAR */}

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            { backgroundColor: colors.primario },
            carregando && { opacity: 0.7 },
          ]}
          disabled={carregando}
          onPress={handleCadastrar}
        >
          {carregando ? (
            <View style={styles.conteudoCarregando}>
              <ActivityIndicator size="small" color={colors.textoPrimario} />

              <Text
                style={[
                  styles.textoBotaoSalvar,
                  { color: colors.textoPrimario },
                ]}
              >
                Cadastrando...
              </Text>
            </View>
          ) : (
            <Text
              style={[styles.textoBotaoSalvar, { color: colors.textoPrimario }]}
            >
              Cadastrar Categoria
            </Text>
          )}
        </TouchableOpacity>

        {/* BOTÃO VOLTAR */}

        <TouchableOpacity
          style={[
            styles.botaoVoltarTela,
            {
              backgroundColor: colors.secundarioFundo,
              borderColor: colors.borda,
              borderWidth: 1,
            },
            carregando && { opacity: 0.7 },
          ]}
          disabled={carregando}
          onPress={() => router.back()}
        >
          <Text
            style={[styles.textoBotaoVoltar, { color: colors.textoPrincipal }]}
          >
            Voltar para a tela anterior
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* RODAPÉ */}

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
          disabled={carregando}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Meu perfil
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          disabled={carregando}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📋</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Ocorrências
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          disabled={carregando}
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

  inputComErro: {
    marginBottom: 4,
  },

  textoErro: {
    fontSize: 12,
    lineHeight: 18,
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

  conteudoCarregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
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
