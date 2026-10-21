import { getMessaging } from '@react-native-firebase/messaging';
import { router } from 'expo-router';
import { AppRegistry, Pressable, StyleSheet, Text, View } from 'react-native';
import { expo as appName } from '../../app.json';
import App from './';

getMessaging().setBackgroundMessageHandler(async (remoteMessage)=> {

}

)
AppRegistry.registerComponent(appName.name, () => App);

export default function HomeScreen() {
  return (
    <View style={styles.container}>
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

      <Text style={styles.rodapeTexto}>
        Aplicativo de ocorrências da Prefeitura da Estância Turística
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingTop: 120,
  },

  titulo: {
    alignItems: 'center',
    marginBottom: 48,
  },

  tituloTexto: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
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
    bottom: 60,
    width: '100%',
    textAlign: 'center',
    fontSize: 12,
    color: '#000',
},
});