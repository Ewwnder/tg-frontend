import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetalhesOcorrenciaScreen() {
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
                <Text style={styles.tituloSecao}>🔍 Detalhes da Ocorrência</Text>

                <View style={styles.cardDetalhe}>
                    <Text style={styles.label}>Categoria:</Text>
                    <Text style={styles.valor}>Buraco na Rua</Text>

                    <Text style={styles.label}>Endereço:</Text>
                    <Text style={styles.valor}>Avenida Tiradentes, 1000</Text>

                    <Text style={styles.label}>Coordenadas:</Text>
                    <Text style={styles.valor}>Lat: -23.290938 | Long: -47.298299</Text>

                    <Text style={styles.label}>Foto Registrada:</Text>
                    <View style={styles.boxFoto}>
                        <Text style={styles.textoFoto}>[Visualização da Imagem]</Text>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.botaoVoltarLista} 
                    onPress={() => router.back() as any}
                >
                    <Text style={styles.textoBotaoVoltar}>Voltar para Lista</Text>
                </TouchableOpacity>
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
    },
    textoFoto: {
        color: '#777777',
        fontStyle: 'italic',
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