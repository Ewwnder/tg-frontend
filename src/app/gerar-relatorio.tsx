import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiFetch } from "../services/api";

const STATUS = [
  { label: "Pendente", value: "PENDENTE" },
  { label: "Em andamento", value: "EM_ANDAMENTO" },
  { label: "Concluído", value: "CONCLUIDO" },
  { label: "Arquivado", value: "ARQUIVADO" },
];

const CRITICIDADES = [
  { label: "Baixa", value: "BAIXA" },
  { label: "Média", value: "MEDIA" },
  { label: "Alta", value: "ALTA" },
  { label: "Urgente", value: "URGENTE" },
];

export default function GerarRelatorioScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [dataInicial, setDataInicial] = useState("");
  const [dataFinal, setDataFinal] = useState("");
  const [bairrosTexto, setBairrosTexto] = useState("");
  const [statusSelecionados, setStatusSelecionados] = useState<string[]>([]);
  const [criticidadesSelecionadas, setCriticidadesSelecionadas] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  const alternar = (
    valor: string,
    selecionados: string[],
    atualizar: (v: string[]) => void,
  ) => {
    atualizar(
      selecionados.includes(valor)
        ? selecionados.filter((item) => item !== valor)
        : [...selecionados, valor],
    );
  };

  const enviarRelatorio = async () => {
    const regexData = /^\d{4}-\d{2}-\d{2}$/;
    if (!regexData.test(dataInicial) || !regexData.test(dataFinal)) {
      Alert.alert(
        "Datas obrigatórias",
        "Informe data inicial e data final no formato AAAA-MM-DD.",
      );
      return;
    }

    const inicio = new Date(`${dataInicial}T00:00:00`);
    const fim = new Date(`${dataFinal}T00:00:00`);
    if (
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fim.getTime()) ||
      inicio > fim
    ) {
      Alert.alert(
        "Período inválido",
        "Confira as datas inicial e final. A data inicial deve ser anterior ou igual à final.",
      );
      return;
    }

    const payload = {
      dataInicial,
      dataFinal,
      bairros: bairrosTexto
        .split(",")
        .map((b) => b.trim())
        .filter(Boolean),
      status: statusSelecionados.map((s) => s.toUpperCase()),
      grausCriticidade: criticidadesSelecionadas.map((c) => c.toUpperCase()),
    };

    setEnviando(true);
    try {
      const response = await apiFetch("/relatorio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || "Erro ao solicitar relatório.");
      }

      Alert.alert(
        "Relatório solicitado",
        "O relatório foi gerado e enviado para o e-mail do administrador.",
      );
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível gerar o relatório.");
    } finally {
      setEnviando(false);
    }
  };

  const renderOpcoes = (
    opcoes: { label: string; value: string }[],
    selecionados: string[],
    atualizar: (v: string[]) => void,
  ) => (
    <View style={styles.opcoesContainer}>
      {opcoes.map((opcao) => {
        const ativo = selecionados.includes(opcao.value);
        return (
          <TouchableOpacity
            key={opcao.value}
            onPress={() => alternar(opcao.value, selecionados, atualizar)}
            style={[
              styles.opcao,
              {
                backgroundColor: ativo ? colors.primario : colors.secundarioFundo,
                borderColor: ativo ? colors.primario : colors.borda,
              },
            ]}
          >
            <Text
              style={{
                color: ativo ? colors.textoPrimario : colors.textoPrincipal,
                fontWeight: ativo ? "700" : "400",
              }}
            >
              {ativo ? "✓ " : ""}
              {opcao.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.titulo, { color: colors.textoPrincipal }]}>
          📄 Gerar relatório de ocorrências
        </Text>
        <Text style={[styles.descricao, { color: colors.textoSecundario }]}>
          Defina o período e os filtros para solicitar um relatório em PDF enviado por e-mail.
        </Text>

        <View style={[styles.card, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.secao, { color: colors.textoPrincipal }]}>Período *</Text>
          <Text style={[styles.label, { color: colors.textoSecundario }]}>
            Data inicial (AAAA-MM-DD)
          </Text>
          <TextInput
            value={dataInicial}
            onChangeText={setDataInicial}
            placeholder="Ex.: 2026-01-01"
            placeholderTextColor={colors.textoSecundario}
            style={[
              styles.input,
              {
                color: colors.textoPrincipal,
                backgroundColor: colors.secundarioFundo,
                borderColor: colors.borda,
              },
            ]}
          />
          <Text style={[styles.label, { color: colors.textoSecundario }]}>
            Data final (AAAA-MM-DD)
          </Text>
          <TextInput
            value={dataFinal}
            onChangeText={setDataFinal}
            placeholder="Ex.: 2026-01-31"
            placeholderTextColor={colors.textoSecundario}
            style={[
              styles.input,
              {
                color: colors.textoPrincipal,
                backgroundColor: colors.secundarioFundo,
                borderColor: colors.borda,
              },
            ]}
          />

          <Text style={[styles.secao, { color: colors.textoPrincipal }]}>Bairros</Text>
          <Text style={[styles.ajuda, { color: colors.textoSecundario }]}>
            Informe um ou mais bairros, separados por vírgula. Vazio inclui todos.
          </Text>
          <TextInput
            value={bairrosTexto}
            onChangeText={setBairrosTexto}
            placeholder="Ex.: Centro, Jardim América"
            placeholderTextColor={colors.textoSecundario}
            style={[
              styles.input,
              styles.inputMultiline,
              {
                color: colors.textoPrincipal,
                backgroundColor: colors.secundarioFundo,
                borderColor: colors.borda,
              },
            ]}
            multiline
          />

          <Text style={[styles.secao, { color: colors.textoPrincipal }]}>
            Status das ocorrências
          </Text>
          <Text style={[styles.ajuda, { color: colors.textoSecundario }]}>
            Selecione os status desejados. Nenhuma seleção inclui todos.
          </Text>
          {renderOpcoes(STATUS, statusSelecionados, setStatusSelecionados)}

          <Text style={[styles.secao, { color: colors.textoPrincipal }]}>
            Grau de criticidade
          </Text>
          <Text style={[styles.ajuda, { color: colors.textoSecundario }]}>
            Selecione as criticidades desejadas. Nenhuma seleção inclui todas.
          </Text>
          {renderOpcoes(CRITICIDADES, criticidadesSelecionadas, setCriticidadesSelecionadas)}
        </View>

        <TouchableOpacity
          style={[
            styles.botaoEnviar,
            { backgroundColor: colors.primario },
            enviando && { opacity: 0.7 },
          ]}
          onPress={enviarRelatorio}
          disabled={enviando}
          activeOpacity={0.8}
        >
          {enviando ? (
            <ActivityIndicator color={colors.textoPrimario} />
          ) : (
            <Text style={[styles.textoBotao, { color: colors.textoPrimario }]}>
              ✉️ Enviar relatório
            </Text>
          )}
        </TouchableOpacity>
        <Text style={[styles.nota, { color: colors.textoSecundario }]}>
          O relatório será gerado em PDF e enviado ao e-mail do administrador.
        </Text>
        <TouchableOpacity style={styles.voltar} onPress={() => router.back()}>
          <Text style={{ color: colors.primario, fontWeight: "700" }}>Voltar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 36 },
  titulo: { fontSize: 21, fontWeight: "bold", marginBottom: 8 },
  descricao: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  secao: { fontSize: 16, fontWeight: "bold", marginTop: 12, marginBottom: 10 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  ajuda: { fontSize: 12, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  inputMultiline: { minHeight: 76, textAlignVertical: "top" },
  opcoesContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  opcao: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 9 },
  botaoEnviar: { borderRadius: 9, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  textoBotao: { fontSize: 16, fontWeight: "bold" },
  nota: { fontSize: 12, textAlign: "center", lineHeight: 18, marginTop: 10 },
  voltar: { alignItems: "center", padding: 14, marginTop: 4 },
});