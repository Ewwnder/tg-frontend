import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buscarOcorrenciasProximas } from '../services/ocorrenciaService';

export default function TelaGeralScreen(){
    const router = useRouter();
    const [modalVisivel, setModalVisivel] = useState(false);
    
    const [regiaoAtual, setRegiaoAtual] = useState({
        latitude: -23.290938,
        longitude: -47.298299,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    });

    const [ocorrencias, setOcorrencias] = useState<any[]>([]);

    useEffect(() => {
        carregarMapaEOcorrenciasProximas();
    }, []);

    const carregarMapaEOcorrenciasProximas = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            
            let lat = -23.290938;
            let lon = -47.298299;

            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                lat = loc.coords.latitude;
                lon = loc.coords.longitude;

                setRegiaoAtual({
                    latitude: lat,
                    longitude: lon,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
            }

            const dadosOcorrencias = await buscarOcorrenciasProximas(lat.toString(), lon.toString());
            setOcorrencias(dadosOcorrencias);

        } catch (error: any) {
            console.log('Erro ao carregar ocorrências próximas:', error.message);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.botaoLogout}
                    onPress={() => setModalVisivel(true)}
                >
                    <Text style={styles.textoLogout}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <View style={styles.conteudoMapa}>
                <MapView 
                    provider={PROVIDER_GOOGLE}
                    style={styles.mapa}
                    region={regiaoAtual}
                    showsUserLocation={true}
                    showsMyLocationButton={true}
                >
                    {ocorrencias.map((item, index) => (
                        item.localizacao && item.localizacao.latitude && item.localizacao.longitude ? (
                            <Marker
                                key={item.codigoString || index}
                                coordinate={{
                                    latitude: Number(item.localizacao.latitude),
                                    longitude: Number(item.localizacao.longitude),
                                }}
                                title={item.categoriaNome || "Ocorrência"}
                                description={`Status: ${item.statusOcorrencia || "Pendente"}`}
                            />
                        ) : null
                    ))}
                </MapView>

                <TouchableOpacity style={styles.botaoRegistrar} onPress={()=> router.push('/registrar-ocorrencia' as any)}>
                    <Text style={styles.textoBotaoRegistrar}>+ Registrar Ocorrência</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/perfil' as any)}>
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={styles.labelFooter}>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-ocorrencias-cidadao' as any)}>
                    <Text style={styles.iconeFooter}>📋</Text>
                    <Text style={styles.labelFooter}>Ocorrências</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/notificacoes' as any)}>
                    <Text style={styles.iconeFooter}>🔔</Text>
                    <Text style={styles.labelFooter}>Notificações</Text>
                </TouchableOpacity>
            </View>

            <Modal
                transparent={true}
                visible={modalVisivel}
                animationType="fade"
                onRequestClose={() => setModalVisivel(false)}
            >
                <View style={styles.overlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.tituloModal}>Deseja se desconectar do AvisaAi?</Text>

                        <TouchableOpacity 
                            style={styles.botaoSim} 
                            onPress={() => {
                                setModalVisivel(false);
                                router.replace('/login' as any);
                            }}
                        >
                            <Text style={styles.textoBotaoSim}>Sim, quero me desconectar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.botaoNao} 
                            onPress={() => setModalVisivel(false)}
                        >
                            <Text style={styles.textoBotaoNao}>Não, quero continuar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
        paddingHorizontal: 16,
    },
    botaoLogout: {
        alignSelf: 'center',
    },
    textoLogout: {
        fontSize: 22,
        color: '#FFFFFF',
    },
    tituloHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontStyle: 'italic',
        marginLeft: 16,
    },
    conteudoMapa: {
        flex: 1,
        position: 'relative',
    },
    mapa: {
        width: '100%',
        height: '100%',
    },
    botaoRegistrar: {
        position: 'absolute',
        bottom: 24,
        alignSelf: 'center',
        backgroundColor: '#C62828',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 24,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    textoBotaoRegistrar: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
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
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalCard: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 24,
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    tituloModal: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 24,
        color: '#000000',
    },
    botaoSim: {
        width: '100%',
        backgroundColor: '#C62828',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    textoBotaoSim: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
    },
    botaoNao: {
        width: '100%',
        backgroundColor: '#E0E0E0',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#BDBDBD',
    },
    textoBotaoNao: {
        color: '#333333',
        fontWeight: 'bold',
        fontSize: 15,
    },
});