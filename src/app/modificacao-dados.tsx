import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { atualizarUsuario, buscarDadosPerfil } from "../services/usuarioService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function ModificacaoDadosScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    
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
            <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ fontSize: 16, color: colors.textoPrincipal }}>Carregando dados...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
            <HeaderComLogout />

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>Modificar Dados</Text>

                <View style={[styles.formContainer, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
                    <Text style={[styles.label, { color: colors.textoPrincipal }]}>CPF (Não pode ser alterado):</Text>
                    <TextInput 
                        style={[
                            styles.input, 
                            { backgroundColor: colors.secundarioFundo, color: colors.textoSecundario, borderColor: colors.borda }
                        ]} 
                        value={cpf} 
                        editable={false} 
                    />

                    <Text style={[styles.label, { color: colors.textoPrincipal }]}>Nome:</Text>
                    <TextInput 
                        style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
                        value={nome} 
                        onChangeText={setNome} 
                        placeholderTextColor={colors.textoSecundario}
                    />

                    <Text style={[styles.label, { color: colors.textoPrincipal }]}>E-mail:</Text>
                    <TextInput 
                        style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
                        value={email} 
                        onChangeText={setEmail} 
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor={colors.textoSecundario}
                    />

                    <Text style={[styles.label, { color: colors.textoPrincipal }]}>Telefone:</Text>
                    <TextInput 
                        style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
                        value={telefone} 
                        onChangeText={setTelefone} 
                        keyboardType="phone-pad"
                        placeholderTextColor={colors.textoSecundario}
                    />

                    <Text style={[styles.label, { color: colors.textoPrincipal }]}>Senha Atual (Obrigatório para confirmar):</Text>
                    <TextInput 
                        style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]} 
                        value={senha} 
                        onChangeText={setSenha} 
                        placeholder="Digite sua senha atual"
                        placeholderTextColor={colors.textoSecundario}
                        secureTextEntry={true}
                    />
                </View>

                <TouchableOpacity 
                    style={[styles.botaoSalvar, { backgroundColor: colors.primario }, salvando && { opacity: 0.7 }]} 
                    disabled={salvando}
                    onPress={handleSalvar}
                >
                    <Text style={[styles.textoBotaoSalvar, { color: colors.textoPrimario }]}>
                        {salvando ? 'Salvando...' : 'Salvar Alterações'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        padding: 16,
        paddingBottom: 30,
    },
    tituloSecao: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    formContainer: {
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 14,
        fontSize: 14,
    },
    botaoSalvar: {
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoSalvar: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});