import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificacoesScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>🔔 Notificações</Text>

                <View style={styles.cardNotificacao}>
                    <Text style={styles.textoNotificacao}>Sua ocorrência foi registrada com sucesso!</Text>
                    <Text style={styles.tempoNotificacao}>Há 2 horas</Text>
                </View>

                <View style={styles.cardNotificacao}>
                    <Text style={styles.textoNotificacao}>O status da ocorrência "Buraco na Rua" foi alterado para Em Análise.</Text>
                    <Text style={styles.tempoNotificacao}>Ontem</Text>
                </View>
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
                    <Text style={[styles.labelFooter, styles.ativoFooter]}>Notificações</Text>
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
    cardNotificacao: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    textoNotificacao: {
        fontSize: 14,
        color: '#000000',
        marginBottom: 6,
    },
    tempoNotificacao: {
        fontSize: 11,
        color: '#777777',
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