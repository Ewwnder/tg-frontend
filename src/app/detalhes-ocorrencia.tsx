import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { avaliarOcorrencia, buscarOcorrenciaPorId } from "../services/ocorrenciaService";

export default function DetalhesOcorrenciaScreen() {
    const router = useRouter();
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
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>🔍 Detalhes da Ocorrência</Text>

                {carregando ? (
                    <Text style={{ textAlign: 'center', marginTop: 20 }}>Carregando...</Text>
                ) : (
                    <>
                        <View style={styles.cardDetalhe}>
                            <Text style={styles.label}>Categoria:</Text>
                            <Text style={styles.valor}>{ocorrencia?.categoriaNome || 'Categoria não informada'}</Text>

                            <Text style={styles.label}>Descrição:</Text>
                            <Text style={styles.valor}>{ocorrencia?.descricao || 'Sem descrição'}</Text>

                            <Text style={styles.label}>Endereço:</Text>
                            <Text style={styles.valor}>{ocorrencia?.localizacao?.logradouro || 'Endereço não informado'}</Text>

                            <Text style={styles.label}>Coordenadas:</Text>
                            <Text style={styles.valor}>
                                Lat: {ocorrencia?.localizacao?.latitude || '0'} | Long: {ocorrencia?.localizacao?.longitude || '0'}
                            </Text>

                            <Text style={styles.label}>Status:</Text>
                            <Text style={[styles.valor, { fontWeight: 'bold', color: '#C62828' }]}>
                                {ocorrencia?.statusOcorrencia || 'PENDENTE'}
                            </Text>

                            <Text style={styles.label}>Foto Registrada:</Text>
                            <View style={styles.boxFoto}>
                                {ocorrencia?.urlFoto ? (
                                    <Image source={{ uri: ocorrencia.urlFoto }} style={styles.imagemPreview} />
                                ) : (
                                    <Text style={styles.textoFoto}>[Sem imagem]</Text>
                                )}
                            </View>

                            <Text style={[styles.label, { marginTop: 15, textAlign: 'center' }]}>Avaliações dos cidadãos</Text>
                            <View style={styles.avaliacoesContainer}>
                                <TouchableOpacity style={styles.avaliacaoBox} onPress={() => handleAvaliar('POSITIVA')}>
                                    <Text style={{ fontSize: 20 }}>👍</Text>
                                    <Text style={styles.textoResolvido}>Positiva</Text>
                                    <Text style={styles.negrito}>{ocorrencia?.avaliacoesPositivas || 0}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.avaliacaoBox} onPress={() => handleAvaliar('NEGATIVA')}>
                                    <Text style={{ fontSize: 20 }}>👎</Text>
                                    <Text style={styles.textoNaoResolvido}>Negativa</Text>
                                    <Text style={styles.negrito}>{ocorrencia?.avaliacoesNegativas || 0}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity 
                            style={styles.botaoVoltarLista} 
                            onPress={() => router.back() as any}
                        >
                            <Text style={styles.textoBotaoVoltar}>Voltar para Lista</Text>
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
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#000000',
    },
    cardDetalhe: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    label: {
        fontSize: 12,
        color: '#777777',
        marginBottom: 2,
        fontWeight: 'bold',
    },
    valor: {
        fontSize: 15,
        color: '#000000',
        marginBottom: 14,
    },
    boxFoto: {
        width: '100%',
        height: 180,
        backgroundColor: '#E0E0E0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
        overflow: 'hidden',
    },
    textoFoto: {
        color: '#777777',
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
        borderColor: '#DDD',
        borderRadius: 8,
        minWidth: 100,
        backgroundColor: '#FAFAFA',
    },
    textoResolvido: {
        fontSize: 11,
        color: '#008018',
        fontWeight: 'bold',
        marginTop: 2,
    },
    textoNaoResolvido: {
        fontSize: 11,
        color: '#C62828',
        fontWeight: 'bold',
        marginTop: 2,
    },
    negrito: {
        fontWeight: 'bold',
        color: '#000',
        marginTop: 2,
    },
    botaoVoltarLista: {
        backgroundColor: '#C62828',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoVoltar: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});