import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarOcorrencias } from "../services/ocorrenciaService";

export default function ListarOcorrenciasScreen() {
    const router = useRouter();
    const [lista, setLista] = useState<any[]>([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        carregarLista();
    }, []);

    const carregarLista = async () => {
        try {
            const dados = await listarOcorrencias();
            setLista(dados);
        } catch (error: any) {
            alert(error.message || 'Erro ao carregar ocorrências.');
        } finally {
            setCarregando(false);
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
                <Text style={styles.tituloSecao}>Lista de Ocorrências</Text>

                {carregando ? (
                    <Text style={{ textAlign: 'center', marginTop: 20 }}>Carregando...</Text>
                ) : (
                    lista.map((item) => (
                        <TouchableOpacity 
                            key={item.id}
                            style={styles.cardOcorrencia} 
                            onPress={() => router.push(`/detalhes-ocorrencia?id=${item.id}` as any)}
                        >
                            <View>
                                <Text style={styles.tituloCard}>{item.categoriaNome || 'Ocorrência'}</Text>
                                <Text style={styles.textoCard}>{item.logradouro || 'Endereço não informado'}</Text>
                                <Text style={styles.statusPendente}>Status: {item.statusOcorrencia || 'Pendente'}</Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/perfil' as any)}
                >
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={styles.labelFooter}>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/tela-geral' as any)}
                >
                    <Text style={styles.iconeFooter}>🗺️</Text>
                    <Text style={styles.labelFooter}>Mapa</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/notificacoes' as any)}
                >
                    <Text style={styles.iconeFooter}>🔔</Text>
                    <Text style={styles.labelFooter}>Notificações</Text>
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
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#000000',
    },
    cardOcorrencia: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    tituloCard: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 4,
    },
    textoCard: {
        fontSize: 14,
        color: '#666666',
        marginBottom: 8,
    },
    statusPendente: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#C62828',
    },
    statusResolvido: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#008018',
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
});