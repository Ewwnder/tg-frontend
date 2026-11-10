import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { cadastrarCategoria } from "../services/categoriaService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function CadastrarCategoriaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleCadastrar = async () => {
    if (!nome.trim() || !descricao.trim()) {
      alert('Preencha todos os campos obrigatórios.');
      return;
    }

    setCarregando(true);
    try {
      await cadastrarCategoria({ nome, descricao });
      alert('Categoria cadastrada com sucesso!');
      router.back();
    } catch (error: any) {
      alert(error.message || 'Erro ao cadastrar categoria.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>Cadastrar categoria</Text>

        <View style={[styles.formCard, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.label, { color: colors.textoPrincipal }]}>Nome:</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
            value={nome} 
            onChangeText={setNome} 
            placeholder="Nome da categoria" 
            placeholderTextColor={colors.textoSecundario} 
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>Descrição:</Text>
          <TextInput 
            style={[styles.input, styles.textArea, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
            value={descricao} 
            onChangeText={setDescricao} 
            placeholder="Descrição detalhada" 
            placeholderTextColor={colors.textoSecundario} 
            multiline 
            numberOfLines={4} 
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>Status:</Text>
          <View style={[styles.selectBox, { backgroundColor: colors.secundarioFundo, borderColor: colors.borda }]}>
            <Text style={[styles.textoSelect, { color: colors.textoSecundario }]}>ATIVO (Automático ao cadastrar)</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.botaoSalvar, { backgroundColor: colors.primario }, carregando && { opacity: 0.7 }]} 
          disabled={carregando}
          onPress={handleCadastrar}
        >
          <Text style={[styles.textoBotaoSalvar, { color: colors.textoPrimario }]}>
            {carregando ? 'Cadastrando...' : 'Cadastrar Categoria'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.botaoVoltarTela, { backgroundColor: colors.secundarioFundo, borderColor: colors.borda, borderWidth: 1 }]} 
          onPress={() => router.back() as any}
        >
          <Text style={[styles.textoBotaoVoltar, { color: colors.textoPrincipal }]}>Voltar para a tela anterior</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.superficie, borderTopColor: colors.borda }]}>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/perfil' as any)}>
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-ocorrencias-cidadao' as any)}>
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-categorias-admin' as any)}>
          <Text style={styles.iconeFooter}>🗂️</Text>
          <Text style={[styles.labelFooter, styles.ativoFooter, { color: colors.primario }]}>Categorias</Text>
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    textAlignVertical: 'top',
  },
  selectBox: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  textoSelect: {
    fontSize: 13,
  },
  botaoSalvar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  textoBotaoSalvar: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoVoltarTela: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotaoVoltar: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  itemFooter: {
    alignItems: 'center',
  },
  iconeFooter: {
    fontSize: 18,
  },
  labelFooter: {
    fontSize: 11,
    marginTop: 2,
  },
  ativoFooter: {
    fontWeight: 'bold',
  },
});