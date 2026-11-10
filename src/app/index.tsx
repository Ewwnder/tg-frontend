import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/context/ThemeContext';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (  
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />

      <View style={styles.conteudo}>
        <View style={styles.titulo}>
          <Text style={[styles.tituloTexto, { color: colors.textoPrincipal }]}>
            Bem-vindo ao Avisa Aí!
          </Text>
          <Text style={[styles.tituloTexto, { color: colors.textoPrincipal }]}>
            Vamos começar?
          </Text>
        </View>

        <View style={styles.login}>
          <Text style={[styles.secoesTexto, { color: colors.textoSecundario }]}>
            Já possui uma conta?
          </Text>
          <Pressable 
            style={[styles.loginBotao, { backgroundColor: colors.primario }]} 
            onPress={() => router.push('/login' as any)}
          >
            <Text style={[styles.textoBotaoLogin, { color: colors.textoPrimario }]}>
              Acessar o Avisa Aí
            </Text>
          </Pressable>
        </View>

        <View style={styles.cadastro}>
          <Text style={[styles.secoesTexto, { color: colors.textoSecundario }]}>
            É novo por aqui?
          </Text>
          <Pressable 
            style={[styles.cadastroBotao, { backgroundColor: colors.secundarioFundo }]} 
            onPress={() => router.push('/cadastro' as any)}
          >
            <Text style={[styles.textoBotaoCadastro, { color: colors.secundarioTexto }]}>
              Cadastrar-se no Avisa Aí
            </Text>
          </Pressable>
        </View>
      </View>

      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cadastroBotao: {
    width: '100%',
    height: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotaoLogin: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  textoBotaoCadastro: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});