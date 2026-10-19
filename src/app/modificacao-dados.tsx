import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { atualizarUsuario, buscarDadosPerfil } from "../services/usuarioService";

export default function ModificacaoDadosScreen() {
    const router = useRouter();
    
    const [id, setId] = useState('');
    const [cpf, setCpf] = useState('');
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [senha, setSenha] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        try {
            const perfil = await buscarDadosPerfil();
            if (perfil) {
                setId(perfil.id || '1');
                setCpf(perfil.cpf || '');
                setNome(perfil.nome || '');
                setEmail(perfil.email || '');
                setTelefone(perfil.telefone || '');
            }
        } catch (error: any) {
            alert(error.message || 'Erro ao carregar dados do usuário.');
        } finally {
            setCarregando(false);
        }
    };

    const handleSalvar = async () => {
        if (!nome.trim() || !email.trim() || !telefone.trim() || !senha.trim()) {
            alert('Preencha todos os campos, incluindo sua senha atual para confirmar as alterações.');
            return;
        }

        setSalvando(true);
        try {
            await atualizarUsuario(id, {
                nome,
                email,
                telefone,
                senha,
            });

            alert('Dados alterados com sucesso!');
            router.back();
        } catch (error: any) {
            alert(error.message || 'Erro ao atualizar dados.');
        } finally {
            setSalvando(false);
        }
    };

    if (carregando) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ fontSize: 16, color: '#333' }}>Carregando dados...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back() as any} style={styles.botaoVoltar}>
                    <Text style={styles.textoVoltar}>⏻</Text>
                </TouchableOpacity>
                <Text style={styles.tituloHeader}>Avisa Aí</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.tituloSecao}>Modificar Dados</Text>

                <View style={styles.formContainer}>
                    <Text style={styles.label}>CPF (Não pode ser alterado):</Text>
                    <TextInput 
                        style={[styles.input, styles.inputDesativado]} 
                        value={cpf} 
                        editable={false} 
                    />

                    <Text style={styles.label}>Nome:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={nome} 
                        onChangeText={setNome} 
                    />

                    <Text style={styles.label}>E-mail:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={email} 
                        onChangeText={setEmail} 
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Text style={styles.label}>Telefone:</Text>
                    <TextInput 
                        style={styles.input} 
                        value={telefone} 
                        onChangeText={setTelefone} 
                        keyboardType="phone-pad"
                    />

                    <Text style={styles.label}>Senha Atual (Obrigatório para confirmar):</Text>
                    <TextInput 
                        style={styles.input} 
                        value={senha} 
                        onChangeText={setSenha} 
                        placeholder="Digite sua senha atual"
                        placeholderTextColor="#888"
                        secureTextEntry={true}
                    />
                </View>

                <TouchableOpacity 
                    style={[styles.botaoSalvar, salvando && { opacity: 0.7 }]} 
                    disabled={salvando}
                    onPress={handleSalvar}
                >
                    <Text style={styles.textoBotaoSalvar}>{salvando ? 'Salvando...' : 'Salvar Alterações'}</Text>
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
    inputDesativado: {
        backgroundColor: '#EFEFEF',
        color: '#666666',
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