import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegistrarOcorrenciaScreen() {
    const router = useRouter();
    const [categoria, setCategoria] = useState('');
    const [latitude, setLatitude] = useState('-23.290938');
    const [longitude, setLongitude] = useState('-47.298299');
    const [logradouro, setLogradouro] = useState('Avenida Tiradentes');
    const [imagemUri, setImagemUri] = useState<string | null>(null);

    const tirarFoto = async () => {
        const permissaoCamera = await ImagePicker.requestCameraPermissionsAsync();
        
        if (!permissaoCamera.granted) {
            alert('Precisamos de permissão para acessar a câmera!');
            return;
        }

        const resultado = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!resultado.canceled) {
            setImagemUri(resultado.assets[0].uri);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>➕ Registrar Ocorrência</Text>

                <Text style={styles.label}>Categoria:</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="Selecione a categoria" 
                    value={categoria} 
                    onChangeText={setCategoria} 
                />

                <Text style={styles.label}>Latitude:</Text>
                <TextInput 
                    style={styles.input} 
                    value={latitude} 
                    onChangeText={setLatitude} 
                />

                <Text style={styles.label}>Longitude:</Text>
                <TextInput 
                    style={styles.input} 
                    value={longitude} 
                    onChangeText={setLongitude} 
                />

                <Text style={styles.label}>Logradouro:</Text>
                <TextInput 
                    style={styles.input} 
                    value={logradouro} 
                    onChangeText={setLogradouro} 
                />

                <Text style={styles.label}>Foto:</Text>
                <TouchableOpacity style={styles.boxFoto} onPress={tirarFoto}>
                    {imagemUri ? (
                        <Image source={{ uri: imagemUri }} style={styles.imagemPreview} />
                    ) : (
                        <>
                            <Text style={styles.iconeSeta}>⬆️</Text>
                            <Text style={styles.textoFoto}>Tirar foto ou enviar</Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.botaoEnviar} onPress={() => router.back()}>
                    <Text style={styles.textoEnviar}>Enviar Ocorrência</Text>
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
    boxFoto: {
        borderWidth: 1,
        borderColor: '#777777',
        borderStyle: 'dashed',
        borderRadius: 8,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginBottom: 20,
        overflow: 'hidden',
    },
    iconeSeta: {
        fontSize: 28,
        marginBottom: 4,
    },
    textoFoto: {
        fontWeight: 'bold',
        color: '#333333',
    },
    imagemPreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    botaoEnviar: {
        backgroundColor: '#008018',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoEnviar: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});