import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TelaGeralScreen(){
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.botaoLogout}>
                    <Text style={styles.textoLogout}>⏻</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.conteudoMapa}>
                <Text style={styles.textoMapa}>[MAPA]</Text>
                <TouchableOpacity style={styles.botaoRegistrar}>
                    <Text style={styles.textoBotaoRegistrar}>+ Registrar Ocorrência</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.itemFooter}>
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={styles.labelFooter}>Meu perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.itemFooter}>
                    <Text style={styles.iconeFooter}>📋</Text>
                    <Text style={styles.labelFooter}>Ocorrências</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.itemFooter}>
                    <Text style={styles.iconeFooter}>🔔</Text>
                    <Text style={styles.labelFooter}>Notificações</Text>
                </TouchableOpacity>
            </View>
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
});