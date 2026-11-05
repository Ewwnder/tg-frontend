import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { atualizarCategoria, inativarCategoria } from "../services/categoriaService";

export default function EditarCategoriaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const id = (params.id as string) || '';
  const [nome, setNome] = useState((params.nome as string) || '');
  const [descricao, setDescricao] = useState((params.descricao as string) || '');
  const [status] = useState((params.status as string) || 'ATIVO');
  const [carregando, setCarregando] = useState(false);

  const handleEditar = async () => {
    if (!nome.trim() || !descricao.trim()) {
      alert('Preencha todos os campos.');
      return;
    }

    setCarregando(true);
    try {
      await atualizarCategoria(id, { nome, descricao });
      alert('Categoria atualizada com sucesso!');
      router.back();
    } catch (error: any) {
      alert(error.message || 'Erro ao atualizar categoria.');
    } finally {
      setCarregando(false);
    }
  };

  const handleInativar = async () => {
    try {
      await inativarCategoria(id);
      alert('Categoria inativada com sucesso!');
      router.back();
    } catch (error: any) {
      alert(error.message || 'Erro ao inativar categoria.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
          <Text style={styles.textoVoltar}>⏻</Text>
        </TouchableOpacity>
        <Text style={styles.tituloHeader}>Avisa Aí</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.tituloSecao}>Editar categoria</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Código/ID:</Text>
          <TextInput style={[styles.input, styles.inputDesativado]} value={id} editable={false} />

          <Text style={styles.label}>Nome:</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} />

          <Text style={styles.label}>Descrição:</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            value={descricao} 
            onChangeText={setDescricao} 
            multiline 
            numberOfLines={4} 
          />

          <Text style={styles.label}>Status:</Text>
          <View style={styles.selectBox}>
            <Text style={styles.textoSelect}>{status}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.botaoSalvar, carregando && { opacity: 0.7 }]} 
          disabled={carregando}
          onPress={handleEditar}
        >
          <Text style={styles.textoBotaoSalvar}>{carregando ? 'Salvando...' : 'Editar Categoria'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoInativar} onPress={handleInativar}>
          <Text style={styles.textoBotaoInativar}>Inativar Categoria</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoVoltarTela} onPress={() => router.back() as any}>
          <Text style={styles.textoBotaoVoltar}>Voltar para a tela anterior</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/perfil' as any)}>
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={styles.labelFooter}>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-ocorrencias-cidadao' as any)}>
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={styles.labelFooter}>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-categorias-admin' as any)}>
          <Text style={styles.iconeFooter}>🗂️</Text>
          <Text style={[styles.labelFooter, styles.ativoFooter]}>Categorias</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    height: 60,
    backgroundColor: '#C62828',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  botaoVoltar: {
    position: 'absolute',
    left: 16,
  },
  textoVoltar: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  tituloHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontStyle: 'italic',
  },
  scroll: {
    padding: 16,
    paddingBottom: 30,
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#000000',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontSize: 13,
    marginBottom: 12,
    color: '#000000',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputDesativado: {
    backgroundColor: '#EFEFEF',
    color: '#666666',
  },
  selectBox: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  textoSelect: {
    fontSize: 13,
    color: '#000000',
  },
  botaoSalvar: {
    backgroundColor: '#008018',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoInativar: {
    backgroundColor: '#C62828',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  textoBotaoInativar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoVoltarTela: {
    backgroundColor: '#777777',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotaoVoltar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    height: 60,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#DDDDDD',
  },
  itemFooter: {
    alignItems: 'center',
  },
  iconeFooter: {
    fontSize: 18,
  },
  labelFooter: {
    fontSize: 11,
    color: '#000000',
    marginTop: 2,
  },
  ativoFooter: {
    color: '#C62828',
    fontWeight: 'bold',
  },
});