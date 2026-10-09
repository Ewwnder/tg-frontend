import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TelaPerfilScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>👤 Meu Perfil</Text>

                <View style={styles.cardPerfil}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.iconeAvatar}>📷</Text>
                    </View>
                    <Text style={styles.nomeUsuario}>Nicolas</Text>
                    <Text style={styles.emailUsuario}>teste.nicolas@nicolas.com</Text>
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.infoBox}>
                        <Text style={styles.labelInfo}>Telefone:</Text>
                        <Text style={styles.valorInfo}>(11) 11111-1111</Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={styles.labelInfo}>CPF:</Text>
                        <Text style={styles.valorInfo}>000.000.000-00</Text>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.botaoEditar} 
                    onPress={() => router.push('/modificacao-dados')}
                >
                    <Text style={styles.textoBotaoEditar}>Alterar Dados</Text>
                </TouchableOpacity>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/perfil')}
                >
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={[styles.labelFooter, styles.ativoFooter]}>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/tela-geral')}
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
    cardPerfil: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconeAvatar: {
        fontSize: 32,
    },
    nomeUsuario: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 4,
    },
    emailUsuario: {
        fontSize: 14,
        color: '#666666',
    },
    infoContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    infoBox: {
        marginBottom: 14,
    },
    labelInfo: {
        fontSize: 12,
        color: '#777777',
        marginBottom: 2,
    },
    valorInfo: {
        fontSize: 15,
        color: '#000000',
        fontWeight: '500',
    },
    botaoEditar: {
        backgroundColor: '#C62828',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoEditar: {
        color: '#FFFFFF',
        fontSize: 16,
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