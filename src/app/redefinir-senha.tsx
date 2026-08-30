import { useRouter } from "expo-router";
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RedefinirSenhaScreen() {
    const router = useRouter();
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [erroSenha, setErroSenha] = useState('');
    const [senhaDif, setSenhaDif] = useState(false);

    const validarForcaSenha = (senha: string) => {
        if (senha.length < 8) {
            return "A senha deve ter pelo menos 8 caracteres.";
        }
        if (!/[A-Z]/.test(senha)) {
            return "A senha deve conter ao menos uma letra maiúscula.";
        }
        if (!/[a-z]/.test(senha)) {
            return "A senha deve conter ao menos uma letra minúscula.";
        }
        if (!/\d/.test(senha)) {
            return "A senha deve conter ao menos um número.";
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(senha)) {
            return "A senha deve conter ao menos um caractere especial.";
        }
        return "";
    };

    const handleNovaSenha = (text: string) =>{
        setNovaSenha(text);
        const erro = validarForcaSenha(text);
        setErroSenha(erro);
        if (senhaDif) setSenhaDif(false);
    };

    const handleConfirmarTrocaSenha = (text: string) => {
        setConfirmarSenha(text);
        if (senhaDif) setSenhaDif(false)
    };

    const handleSalvar = () => {
        const erro = validarForcaSenha(novaSenha);

        if (erro){
            setErroSenha(erro);
            return;
        }

        if (novaSenha!==confirmarSenha){
            setSenhaDif(true);
            return;
        }

        router.replace('/');
    };

    const senhaValida = novaSenha.length>0 && !erroSenha;
    const senhaPreenchida = senhaValida && confirmarSenha.length>0;

    return (
        <SafeAreaView>
            <View>
                <View>
                    <Text>Redefinir a Senha</Text>

                    <View>
                        <Text>Nova senha</Text>
                        <TextInput
                            placeholder="Digite a nova senha"
                            placeholderTextColor="#888"
                            secureTextEntry={true}
                            value={novaSenha}
                            onChangeText={handleNovaSenha}
                        />
                        {erroSenha ? <Text>{erroSenha}</Text> : null}
                    </View>

                    <View>
                        <Text>Confirmar nova senha</Text>
                        <TextInput
                            placeholder="Digite novamente sua nova senha"
                            placeholderTextColor="#888"
                            secureTextEntry={true}
                            value={confirmarSenha}
                            onChangeText={handleConfirmarTrocaSenha}
                        />
                        {senhaDif && <Text>As senhas não coincidem</Text>}
                    </View>

                    <TouchableOpacity>
                        <Text>Redefinir a senha</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    )
}