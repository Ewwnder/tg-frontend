import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cadastrarUsuario } from '../services/usuarioService'
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function CadastroScreen() {
  const router = useRouter();

  const [cpf, setCpf] = useState('');
  const [cpfInvalido, setCpfInvalido] = useState(false);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [exibirSenha, setExibirSenha] = useState(false);
  const [exibirConfirmarSenha, setExibirConfirmarSenha] = useState(false);
  const [aceitoTermos, setAceitoTermos] = useState(false);

  const temTamanho = senha.length >= 8;
  const temMaiuscula = /[A-Z]/.test(senha);
  const temMinuscula = /[a-z]/.test(senha);
  const temNumero = /[0-9]/.test(senha);
  const temEspecial = /[!@#$%^&*(),.?":{}|<>]/.test(senha);

  const senhaValida = temTamanho && temMaiuscula && temMinuscula && temNumero && temEspecial;

  const emailValido = email.includes('@') && email.indexOf('@') > 0 && email.indexOf('@') < email.length - 1;

  const validarCPF = (strCPF: string) => {
    const cpfLimpo = strCPF.replace(/\D/g, '');
    
    if (cpfLimpo.length !== 11 || /^(\d)\1{10}$/.test(cpfLimpo)) return false;

    let soma = 0;
    let resto;

    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;

    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;

    return true;
  };

  const mascaraCPF = (value:string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .substring(0, 14);
  };

  const mascaraTelefone = (value:string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 15);
  };

  const handleCpfChange = (text:string) => {
    setCpf(mascaraCPF(text));
    if (cpfInvalido) setCpfInvalido(false);
  };

  const handleCpfBlur = () => {
    if (cpf.length > 0 && !validarCPF(cpf)) {
      setCpfInvalido(true);
    } else {
      setCpfInvalido(false);
    }
  };

  const formularioValido = 
    cpf.length === 14 &&
    !cpfInvalido &&
    nome.trim().length > 0 &&
    telefone.length >= 14 &&
    emailValido &&
    senhaValida &&
    confirmarSenha.length > 0 &&
    senha === confirmarSenha &&
    aceitoTermos;
  
  const handleCadastro = async () => {
    try {
      const mensagem = await cadastrarUsuario({
        cpf,
        nome,
        telefone,
        email,
        senha,
      });

      alert(mensagem || 'Cadastro realizado com sucesso! Verifique seu e-mail.');
      router.push({
        pathname: '/verificacao' as any,
        params: { email }
      });
    } catch (error: any) {
      alert(error.message || 'Erro ao conectar com o servidor');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Cadastrar-se</Text>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              CPF <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={[styles.entrada, cpfInvalido && styles.entradaErro]}
              placeholder='000.000.000-00'
              placeholderTextColor="#888"
              keyboardType='numeric'
              value={cpf}
              onChangeText={handleCpfChange}
              onBlur={handleCpfBlur}
              maxLength={14}
            />
            {cpfInvalido && <Text style={styles.textoErro}>CPF inválido. Verifique os números.</Text>}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Nome <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='Informe seu nome'
              placeholderTextColor="#888"
              value={nome}
              onChangeText={setNome}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Telefone <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='(00) 00000-0000'
              placeholderTextColor="#888"
              keyboardType='phone-pad'
              value={telefone}
              onChangeText={(text) => setTelefone(mascaraTelefone(text))}
              maxLength={15}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              E-mail <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={[styles.entrada, email.length > 0 && !emailValido && styles.entradaErro]}
              placeholder='Informe um email válido (example@gmail.com)'
              placeholderTextColor="#888"
              keyboardType='email-address'
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            {email.length > 0 && !emailValido && (<Text style={styles.textoErro}>E-mail inválido. Deve conter o caractere @.</Text>)}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <View style={[styles.containerSenha, senha.length > 0 && !senhaValida && styles.entradaErro]}>
              <TextInput 
                style={styles.entradaSenha}
                placeholder='Informe sua senha'
                placeholderTextColor="#888"
                secureTextEntry={!exibirSenha}
                value={senha}
                onChangeText={setSenha}
              />
              <TouchableOpacity 
                style={styles.botaoOlho} 
                onPress={() => setExibirSenha(!exibirSenha)}
              >
                <Text style={styles.iconeOlho}>{exibirSenha ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {senha.length > 0 && !senhaValida && (
              <View style={styles.containerErrosSenha}>
                {!temTamanho && <Text style={styles.textoErro}>Mínimo de 8 caracteres</Text>}
                {!temMaiuscula && <Text style={styles.textoErro}>Mínimo de 1 letra maiúscula</Text>}
                {!temMinuscula && <Text style={styles.textoErro}>Mínimo de 1 letra minúscula</Text>}
                {!temNumero && <Text style={styles.textoErro}>Mínimo de 1 número</Text>}
                {!temEspecial && <Text style={styles.textoErro}>Mínimo de 1 caractere especial</Text>}
              </View>
            )}
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Confirme sua senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <View style={[styles.containerSenha, confirmarSenha.length > 0 && senha !== confirmarSenha && styles.entradaErro]}>
              <TextInput 
                style={styles.entradaSenha}
                placeholder='Informe novamente a sua senha'
                placeholderTextColor="#888"
                secureTextEntry={!exibirConfirmarSenha}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
              />
              <TouchableOpacity 
                style={styles.botaoOlho} 
                onPress={() => setExibirConfirmarSenha(!exibirConfirmarSenha)}
              >
                <Text style={styles.iconeOlho}>{exibirConfirmarSenha ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {confirmarSenha.length > 0 && senha !== confirmarSenha && (
              <Text style={styles.textoErro}>As senhas não coincidem.</Text>
            )}
          </View>

          <View style={styles.checkboxContainer}>
            <TouchableOpacity 
              style={[styles.checkbox, aceitoTermos && styles.checkboxMarcada]} 
              onPress={() => setAceitoTermos(!aceitoTermos)}
            >
              {aceitoTermos && <Text style={styles.marcaCheckbox}>✓</Text>}
            </TouchableOpacity>
            <Text style={styles.textoTermos}>
              Você concorda com os <Text style={styles.negrito}>termos de uso da Avisa Aí?</Text>
            </Text>
          </View>

          <TouchableOpacity 
            style={[styles.botao, !formularioValido && styles.botaoDesabilitado]}
            disabled={!formularioValido}
            onPress={handleCadastro}
          >
            <Text style={styles.textoBotao}>Realizar Cadastro</Text>
          </TouchableOpacity>
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scroll: {
    paddingVertical: 20,
    flexGrow: 1,
    justifyContent: 'space-between'
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333333',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#000000',
  },
  grupoEntrada: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  asterisco: {
    color: '#D32F2F',
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  entradaErro: {
    borderColor: '#D32F2F',
    borderWidth: 1.5,
  },
  containerErrosSenha: {
    marginTop: 4,
  },
  textoErro: {
    color: '#D32F2F',
    fontSize: 11,
    marginTop: 4,
  },
  containerSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  entradaSenha: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#000000',
  },
  botaoOlho: {
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconeOlho: {
    fontSize: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#FFFFFF',
  },
  checkboxMarcada: {
    backgroundColor: '#008018',
    borderColor: '#008018',
  },
  marcaCheckbox: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textoTermos: {
    fontSize: 11,
    color: '#333333',
    flexShrink: 1,
  },
  negrito: {
    fontWeight: 'bold',
  },
  botao: {
    backgroundColor: '#008018',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  botaoDesabilitado: {
    backgroundColor: '#A5D6A7',
    opacity: 0.7,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});