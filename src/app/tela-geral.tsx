import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TelaGeralScreen(){
    const router = useRouter();
    const [modalVisivel, setModalVisivel] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.botaoLogout}
                    onPress={() => setModalVisivel(true)}
                >
                    <Text style={styles.textoLogout}>X</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.conteudoMapa}>
                <Text style={styles.textoMapa}>[MAPA]</Text>
                <TouchableOpacity style={styles.botaoRegistrar} onPress={()=> router.push('/registrar-ocorrencia')}>
                    <Text style={styles.textoBotaoRegistrar}>+ Registrar Ocorrência</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/perfil')}>
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={styles.labelFooter}>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.itemFooter} onPress={() => router.push('/listar-ocorrencias-cidadao')}>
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
                                router.replace('/');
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
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        height: 60,
        backgroundColor: '#C62828',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    botaoLogout: {
        alignSelf: 'flex-start',
    },
    textoLogout: {
        fontSize: 22,
        color: '#FFFFFF',
    },
    conteudoMapa: {
        flex: 1,
        backgroundColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textoMapa: {
        fontSize: 16,
        color: '#777777',
        marginBottom: 20,
    },
    botaoRegistrar: {
        backgroundColor: '#C62828',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 24,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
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