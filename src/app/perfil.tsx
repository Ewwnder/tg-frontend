import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deslogarUsuario } from '../services/authService';

export default function TelaPerfilScreen() {
    const router = useRouter();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('USER');

    useEffect(() => {
        carregarPerfil();
    }, []);

    const carregarPerfil = async () => {
        const storedNome = await AsyncStorage.getItem('@avisa_ai_nome');
        const storedEmail = await AsyncStorage.getItem('@avisa_ai_email');
        const storedRole = await AsyncStorage.getItem('@avisa_ai_role');

        if (storedNome) setNome(storedNome);
        if (storedEmail) setEmail(storedEmail);
        if (storedRole) setRole(storedRole);
    };

    const handleLogout = async () => {
        await deslogarUsuario();
        router.replace('/login' as any);
    };

    const isAdmin = role === 'ADMIN';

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
                    <Text style={styles.nomeUsuario}>{nome || 'Usuário'}</Text>
                    <Text style={styles.emailUsuario}>{email || 'usuario@exemplo.com'}</Text>
                    
                    <View style={[styles.badgeRole, isAdmin ? styles.badgeAdmin : styles.badgeUser]}>
                        <Text style={styles.textoBadge}>{isAdmin ? '⚙️ ADMINISTRADOR' : '👤 CIDADÃO'}</Text>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.botaoEditar} 
                    onPress={() => router.push('/modificacao-dados' as any)}
                >
                    <Text style={styles.textoBotaoEditar}>Alterar Dados</Text>
                </TouchableOpacity>
                
                {isAdmin && (
                    <View style={styles.containerAdmin}>
                        <Text style={styles.tituloAdmin}>Painel Administrativo</Text>
                        
                        <TouchableOpacity 
                            style={styles.botaoAdmin} 
                            onPress={() => router.push('/listar-categorias-admin' as any)}
                        >
                            <Text style={styles.textoBotaoAdmin}>🗂️ Gerenciar Categorias</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.botaoAdmin} 
                            onPress={() => router.push('/listar-ocorrencias-admin' as any)}
                        >
                            <Text style={styles.textoBotaoAdmin}>📋 Gerenciar Ocorrências</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity 
                    style={styles.botaoLogout} 
                    onPress={handleLogout}
                >
                    <Text style={styles.textoBotaoLogout}>Sair da Conta</Text>
                </TouchableOpacity>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={styles.itemFooter}
                    onPress={() => router.push('/perfil' as any)}
                >
                    <Text style={styles.iconeFooter}>👤</Text>
                    <Text style={[styles.labelFooter, styles.ativoFooter]}>Meu perfil</Text>
                </TouchableOpacity>

                {!isAdmin && (
                    <TouchableOpacity 
                        style={styles.itemFooter}
                        onPress={() => router.push('/tela-geral' as any)}
                    >
                        <Text style={styles.iconeFooter}>🗺️</Text>
                        <Text style={styles.labelFooter}>Mapa</Text>
                    </TouchableOpacity>
                )}

                {isAdmin ? (
                    <TouchableOpacity 
                        style={styles.itemFooter}
                        onPress={() => router.push('/listar-categorias-admin' as any)}
                    >
                        <Text style={styles.iconeFooter}>🗂️</Text>
                        <Text style={styles.labelFooter}>Categorias</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity 
                        style={styles.itemFooter}
                        onPress={() => router.push('/notificacoes' as any)}
                    >
                        <Text style={styles.iconeFooter}>🔔</Text>
                        <Text style={styles.labelFooter}>Notificações</Text>
                    </TouchableOpacity>
                )}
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
        marginBottom: 10,
    },
    badgeRole: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 4,
    },
    badgeAdmin: {
        backgroundColor: '#FFEBEE',
        borderWidth: 1,
        borderColor: '#C62828',
    },
    badgeUser: {
        backgroundColor: '#E8F5E9',
        borderWidth: 1,
        borderColor: '#2E7D32',
    },
    textoBadge: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#333333',
    },
    botaoEditar: {
        backgroundColor: '#C62828',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 16,
    },
    textoBotaoEditar: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    containerAdmin: {
        backgroundColor: '#FFF3E0',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FFE0B2',
        marginBottom: 16,
    },
    tituloAdmin: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#E65100',
        marginBottom: 12,
    },
    botaoAdmin: {
        backgroundColor: '#EF6C00',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginBottom: 10,
    },
    textoBotaoAdmin: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    botaoLogout: {
        backgroundColor: '#757575',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotaoLogout: {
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