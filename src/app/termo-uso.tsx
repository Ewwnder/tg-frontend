import React, { useState } from 'react';
import {
  Alert,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '../context/ThemeContext';
import { politicaPrivacidade, termosUso } from '../constants/documentos';

export const CHAVE_LEITURA_DOCUMENTOS = '@avisaai/documentos_lidos_v1';

type TipoDocumento = 'politica' | 'termos';

export default function TermoUsoScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [politicaLida, setPoliticaLida] = useState(false);
  const [termosLidos, setTermosLidos] = useState(false);
  const [alturaPolitica, setAlturaPolitica] = useState(0);
  const [alturaTermos, setAlturaTermos] = useState(0);

  const leituraCompleta = politicaLida && termosLidos;
  const progresso = (Number(politicaLida) + Number(termosLidos)) * 50;

  const verificarFinal = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
    tipo: TipoDocumento,
  ) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    const chegouAoFinal =
      contentOffset.y + layoutMeasurement.height >= contentSize.height - 24;

    if (chegouAoFinal) {
      if (tipo === 'politica') setPoliticaLida(true);
      else setTermosLidos(true);
    }
  };

  const concluirLeitura = async () => {
    if (!leituraCompleta) {
      Alert.alert('Leitura incompleta', 'Role os dois documentos até o final.');
      return;
    }

    try {
      await AsyncStorage.setItem(CHAVE_LEITURA_DOCUMENTOS, 'true');
      Alert.alert(
        'Leitura concluída',
        'Os dois documentos foram lidos. Agora você pode voltar ao cadastro.',
        [{ text: 'Continuar', onPress: () => router.back() }],
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a conclusão da leitura. Tente novamente.');
    }
  };

  const renderDocumento = (
    titulo: string,
    descricao: string,
    conteudo: string,
    concluido: boolean,
    tipo: TipoDocumento,
  ) => {
    const altura = tipo === 'politica' ? alturaPolitica : alturaTermos;
    const setAltura = tipo === 'politica' ? setAlturaPolitica : setAlturaTermos;

    return (
      <View style={[styles.documento, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
        <View style={styles.cabecalhoDocumento}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.tituloDocumento, { color: colors.textoPrincipal }]}>{titulo}</Text>
            <Text style={[styles.descricaoDocumento, { color: colors.textoSecundario }]}>{descricao}</Text>
          </View>
          <View style={[styles.status, { backgroundColor: concluido ? colors.sucesso : colors.borda }]}>
            <Text style={styles.textoStatus}>{concluido ? '✓ Lido' : 'Pendente'}</Text>
          </View>
        </View>

        <View style={[styles.areaDocumento, { borderColor: colors.borda }]}>
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            scrollEventThrottle={100}
            onLayout={(event) => setAltura(event.nativeEvent.layout.height)}
            onScroll={(event) => verificarFinal(event, tipo)}
            onContentSizeChange={(_, alturaConteudo) => {
              // Se futuramente um documento ficar menor que a área visível,
              // não o marcamos automaticamente como lido.
              if (alturaConteudo <= altura) {
                if (tipo === 'politica') setPoliticaLida(false);
                else setTermosLidos(false);
              }
            }}
          >
            <Text style={[styles.textoDocumento, { color: colors.textoPrincipal }]}>{conteudo}</Text>
          </ScrollView>
        </View>

        <Text style={[styles.instrucao, { color: concluido ? colors.sucesso : colors.textoSecundario }]}>
          {concluido ? '✓ Você chegou ao final deste documento.' : 'Role este documento até o final para concluir a leitura.'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <Header />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
          <Text style={[styles.titulo, { color: colors.textoPrincipal }]}>Termos de Uso e Privacidade</Text>
          <Text style={[styles.descricao, { color: colors.textoSecundario }]}>
            Leia os dois documentos abaixo. É necessário chegar ao final de cada um para liberar o aceite no cadastro.
          </Text>

          <View style={[styles.progressoContainer, { backgroundColor: colors.fundo }]}>
            <View style={styles.progressoCabecalho}>
              <Text style={[styles.textoProgresso, { color: colors.textoPrincipal }]}>Progresso da leitura</Text>
              <Text style={[styles.porcentagem, { color: colors.primario }]}>{progresso}%</Text>
            </View>
            <View style={[styles.barraFundo, { backgroundColor: colors.borda }]}>
              <View style={[styles.barra, { width: `${progresso}%`, backgroundColor: colors.sucesso }]} />
            </View>
            <Text style={[styles.textoPequeno, { color: colors.textoSecundario }]}>
              {Number(politicaLida) + Number(termosLidos)} de 2 documentos lidos
            </Text>
          </View>

          {renderDocumento(
            '1. Política de Privacidade',
            'Como os dados pessoais são coletados, utilizados e protegidos.',
            politicaPrivacidade,
            politicaLida,
            'politica',
          )}
          {renderDocumento(
            '2. Termos e Condições Gerais de Uso',
            'Regras para utilização do aplicativo Avisa Aí.',
            termosUso,
            termosLidos,
            'termos',
          )}

          <View style={[styles.aviso, { backgroundColor: colors.fundo }]}>
            <Text style={[styles.textoAviso, { color: colors.textoSecundario }]}>
              {leituraCompleta
                ? 'Você chegou ao final dos dois documentos. Conclua para voltar ao cadastro.'
                : 'A leitura completa dos dois documentos é necessária para liberar o aceite.'}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.botao, { backgroundColor: leituraCompleta ? colors.primario : colors.borda, opacity: leituraCompleta ? 1 : 0.55 }]}
            disabled={!leituraCompleta}
            onPress={concluirLeitura}
          >
            <Text style={[styles.textoBotao, { color: colors.textoPrimario }]}>Concluir leitura e voltar</Text>
          </TouchableOpacity>
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingVertical: 20, flexGrow: 1, justifyContent: 'space-between' },
  card: { marginHorizontal: 16, padding: 16, borderRadius: 12, borderWidth: 1, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  titulo: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  descricao: { fontSize: 13, lineHeight: 21, textAlign: 'center', marginBottom: 20 },
  progressoContainer: { padding: 14, borderRadius: 10, marginBottom: 22 },
  progressoCabecalho: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  textoProgresso: { fontSize: 13, fontWeight: '600' },
  porcentagem: { fontSize: 13, fontWeight: 'bold' },
  barraFundo: { height: 8, borderRadius: 10, overflow: 'hidden', marginBottom: 8 },
  barra: { height: '100%', borderRadius: 10 },
  textoPequeno: { fontSize: 11 },
  documento: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 22 },
  cabecalhoDocumento: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  tituloDocumento: { fontSize: 15, fontWeight: 'bold' },
  descricaoDocumento: { fontSize: 11, marginTop: 4, lineHeight: 16 },
  status: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20 },
  textoStatus: { fontSize: 10, fontWeight: 'bold', color: '#FFFFFF' },
  areaDocumento: { height: 420, borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  textoDocumento: { padding: 18, fontSize: 13, lineHeight: 23, textAlign: 'justify' },
  instrucao: { fontSize: 11, textAlign: 'center', marginTop: 10 },
  aviso: { padding: 12, borderRadius: 8, marginBottom: 16 },
  textoAviso: { fontSize: 12, lineHeight: 19, textAlign: 'center' },
  botao: { padding: 15, borderRadius: 10, alignItems: 'center' },
  textoBotao: { fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
});
