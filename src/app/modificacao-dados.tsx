import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ModificacaoDadosScreen() {
    const router = useRouter();
    const [nome, setNome] = useState('Francisco');
    const [email, setEmail] = useState('teste.nicolas@nicolas.com');
    const [telefone, setTelefone] = useState('(11) 11111-1111');

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>✏️ Modificar Dados</Text>

                <View style={styles.formContainer}>
                    <Text style={styles.label}>Nome:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={nome} 
                        onChangeText={setName => setNome(setName)} 
                    />

                    <Text style={styles.label}>E-mail:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={email} 
                        onChangeText={setEmail} 
                    />

                    <Text style={styles.label}>Telefone:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={telefone} 
                        onChangeText={setTelefone} 
                    />
                </View>

                <TouchableOpacity 
                    style={styles.botaoSalvar} 
                    onPress={() => {
                        alert('Dados alterados com sucesso!');
                        router.back() as any;
                    }}
                >
                    <Text style={styles.textoBotaoSalvar}>Salvar Alterações</Text>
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
    formContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#DDDDDD',
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: '#777777',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        marginBottom: 14,
        fontSize: 14,
        color: '#000000',
    },
    botaoSalvar: {
        backgroundColor: '#008018',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoSalvar: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});