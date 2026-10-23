import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import Footer from '@/components/Footer';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Header />

      <View style={styles.conteudo}>
        <View style={styles.titulo}>
          <Text style={styles.tituloTexto}>Bem-vindo ao Avisa Aí!</Text>
          <Text style={styles.tituloTexto}>Vamos começar?</Text>
        </View>

        <View style={styles.login}>
          <Text style={styles.secoesTexto}>Já possui uma conta?</Text>
          <Pressable style={styles.loginBotao} onPress={() => router.push('/login')}>
            <Text style={styles.textoBotao}>Acessar o Avisa Aí</Text>
          </Pressable>
        </View>

        <View style={styles.cadastro}>
          <Text style={styles.secoesTexto}>É novo por aqui?</Text>
          <Pressable style={styles.cadastroBotao} onPress={() => router.push('/cadastro')}>
            <Text style={styles.textoBotao}>Cadastrar-se no Avisa Aí</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.rodapeTexto}>
        Aplicativo de ocorrências da Prefeitura da Estância Turística
      </Text>

      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  conteudo: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  titulo: {
    alignItems: 'center',
    marginBottom: 48,
  },
  tituloTexto: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
  },
  login: {
    width: '100%',
    maxWidth: 350,
    marginBottom: 32,
  },
  cadastro: {
    width: '100%',
    maxWidth: 350,
  },
  secoesTexto: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'left',
  },
  loginBotao: {
    width: '100%',
    height: 50,
    backgroundColor: '#00840D',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cadastroBotao: {
    width: '100%',
    height: 50,
    backgroundColor: '#B1282B',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  rodapeTexto: {
    position: 'absolute',
    bottom: 30,
    left: 24,
    right: 24,
    textAlign: 'center',
    fontSize: 12,
    color: '#000',
  },
});