import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetalhesOcorrenciaAdminScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
          <Text style={styles.textoVoltar}>⏻</Text>
        </TouchableOpacity>
        <Text style={styles.tituloHeader}>Avisa Aí</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.tituloSecao}>ℹ️ Detalhes da Ocorrência</Text>

        <View style={styles.card}>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Código:</Text> #01246   <Text style={styles.negrito}>Categoria:</Text> Buraco
          </Text>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Data de Envio:</Text> 11/04/2025, 11:39
          </Text>
          
          <View style={styles.statusContainer}>
            <Text style={styles.negrito}>Status:</Text>
            <View style={styles.bolaStatusVermelha} />
            <Text style={styles.textoPendente}>Pendente</Text>
            <TouchableOpacity 
              style={styles.botaoAtualizarPequeno}
              onPress={() => alert('Abrir modal de atualização')}
            >
              <Text style={styles.textoBotaoAtualizar}>Atualizar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Rua:</Text> Avenida Tiradentes
          </Text>
          <Text style={styles.textoInfo}>
            <Text style={styles.negrito}>Latitude:</Text> -23.290938  <Text style={styles.negrito}>Longitude:</Text> -47.298299
          </Text>

          <Text style={styles.labelFoto}>Foto da Ocorrência:</Text>
          <View style={styles.boxFoto}>
            <Text style={styles.textoFoto}>[Visualização da Imagem]</Text>
          </View>

          <Text style={styles.labelAvaliacoes}>Avaliações dos cidadãos</Text>
          <View style={styles.avaliacoesContainer}>
            <View style={styles.avaliacaoBox}>
              <Text>👍</Text>
              <Text style={styles.textoResolvido}>Resolvido</Text>
              <Text style={styles.negrito}>2</Text>
            </View>
            <View style={styles.avaliacaoBox}>
              <Text>👎</Text>
              <Text style={styles.textoNaoResolvido}>Ainda não</Text>
              <Text style={styles.negrito}>327</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/perfil' as any)}>
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={styles.labelFooter}>Meu perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-ocorrencias' as any)}>
          <Text style={styles.iconeFooter}>📋</Text>
          <Text style={styles.labelFooter}>Ocorrências</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/categorias' as any)}>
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  textoInfo: {
    fontSize: 13,
    color: '#333333',
    marginBottom: 6,
  },
  negrito: {
    fontWeight: 'bold',
    color: '#000000',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  bolaStatusVermelha: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#C62828',
    marginLeft: 6,
    marginRight: 4,
  },
  textoPendente: {
    color: '#C62828',
    fontWeight: 'bold',
    fontSize: 13,
    flex: 1,
  },
  botaoAtualizarPequeno: {
    backgroundColor: '#FFC107',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  textoBotaoAtualizar: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
  },
  labelFoto: {
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 10,
  },
  boxFoto: {
    width: '100%',
    height: 140,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  textoFoto: {
    color: '#777777',
    fontStyle: 'italic',
    fontSize: 12,
  },
  labelAvaliacoes: {
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 15,
    textAlign: 'center',
  },
  avaliacoesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  avaliacaoBox: {
    alignItems: 'center',
  },
  textoResolvido: {
    fontSize: 11,
    color: '#008018',
    fontWeight: 'bold',
  },
  textoNaoResolvido: {
    fontSize: 11,
    color: '#C62828',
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