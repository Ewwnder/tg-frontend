import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { avaliarOcorrencia, buscarOcorrenciaPorId } from "../services/ocorrenciaService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function DetalhesOcorrenciaScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const params = useLocalSearchParams();
    const ocorrenciaId = (params.id as string) || '';

    const [ocorrencia, setOcorrencia] = useState<any>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        if (ocorrenciaId) {
            carregarDetalhes();
        }
    }, [ocorrenciaId]);

    const carregarDetalhes = async () => {
        try {
            const dados = await buscarOcorrenciaPorId(ocorrenciaId);
            setOcorrencia(dados);
        } catch (error: any) {
            alert(error.message || 'Erro ao carregar detalhes da ocorrência.');
        } finally {
            setCarregando(false);
        }
    };

    const handleAvaliar = async (tipo: 'POSITIVA' | 'NEGATIVA') => {
        try {
            await avaliarOcorrencia(ocorrenciaId, tipo);
            alert('Avaliação registrada com sucesso!');
            carregarDetalhes();
        } catch (error: any) {
            alert(error.message || 'Erro ao avaliar ocorrência.');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
            <HeaderComLogout />

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>🔍 Detalhes da Ocorrência</Text>

                {carregando ? (
                    <Text style={{ textAlign: 'center', marginTop: 20, color: colors.textoSecundario }}>Carregando...</Text>
                ) : (
                    <>
                        <View style={[styles.cardDetalhe, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Categoria:</Text>
                            <Text style={[styles.valor, { color: colors.textoPrincipal }]}>{ocorrencia?.categoriaNome || 'Categoria não informada'}</Text>

                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Descrição:</Text>
                            <Text style={[styles.valor, { color: colors.textoPrincipal }]}>{ocorrencia?.descricao || 'Sem descrição'}</Text>

                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Endereço:</Text>
                            <Text style={[styles.valor, { color: colors.textoPrincipal }]}>{ocorrencia?.localizacao?.logradouro || 'Endereço não informado'}</Text>

                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Coordenadas:</Text>
                            <Text style={[styles.valor, { color: colors.textoPrincipal }]}>
                                Lat: {ocorrencia?.localizacao?.latitude || '0'} | Long: {ocorrencia?.localizacao?.longitude || '0'}
                            </Text>

                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Status:</Text>
                            <Text style={[styles.valor, { fontWeight: 'bold', color: colors.alerta }]}>
                                {ocorrencia?.statusOcorrencia || 'PENDENTE'}
                            </Text>

                            <Text style={[styles.label, { color: colors.textoSecundario }]}>Foto Registrada:</Text>
                            <View style={[styles.boxFoto, { backgroundColor: colors.secundarioFundo }]}>
                                {ocorrencia?.urlFoto ? (
                                    <Image source={{ uri: ocorrencia.urlFoto }} style={styles.imagemPreview} />
                                ) : (
                                    <Text style={[styles.textoFoto, { color: colors.textoSecundario }]}>[Sem imagem]</Text>
                                )}
                            </View>

                            <Text style={[styles.label, { marginTop: 15, textAlign: 'center', color: colors.textoSecundario }]}>Avaliações dos cidadãos</Text>
                            <View style={styles.avaliacoesContainer}>
                                <TouchableOpacity 
                                    style={[styles.avaliacaoBox, { backgroundColor: colors.superficie, borderColor: colors.borda }]} 
                                    onPress={() => handleAvaliar('POSITIVA')}
                                >
                                    <Text style={{ fontSize: 20 }}>👍</Text>
                                    <Text style={[styles.textoResolvido, { color: colors.sucesso }]}>Positiva</Text>
                                    <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>{ocorrencia?.avaliacoesPositivas || 0}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={[styles.avaliacaoBox, { backgroundColor: colors.superficie, borderColor: colors.borda }]} 
                                    onPress={() => handleAvaliar('NEGATIVA')}
                                >
                                    <Text style={{ fontSize: 20 }}>👎</Text>
                                    <Text style={[styles.textoNaoResolvido, { color: colors.erro }]}>Negativa</Text>
                                    <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>{ocorrencia?.avaliacoesNegativas || 0}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity 
                            style={[styles.botaoVoltarLista, { backgroundColor: colors.primario }]} 
                            onPress={() => router.back() as any}
                        >
                            <Text style={[styles.textoBotaoVoltar, { color: colors.textoPrimario }]}>Voltar para Lista</Text>
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>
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
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    cardDetalhe: {
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
    },
    label: {
        fontSize: 12,
        marginBottom: 2,
        fontWeight: 'bold',
    },
    valor: {
        fontSize: 15,
        marginBottom: 14,
    },
    boxFoto: {
        width: '100%',
        height: 180,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
        overflow: 'hidden',
    },
    textoFoto: {
        fontStyle: 'italic',
    },
    imagemPreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    avaliacoesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 8,
    },
    avaliacaoBox: {
        alignItems: 'center',
        padding: 8,
        borderWidth: 1,
        borderRadius: 8,
        minWidth: 100,
    },
    textoResolvido: {
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 2,
    },
    textoNaoResolvido: {
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 2,
    },
    negrito: {
        fontWeight: 'bold',
        marginTop: 2,
    },
    botaoVoltarLista: {
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoVoltar: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});