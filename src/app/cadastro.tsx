import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CadastroScreen() {
  const [cpf, setCpf] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [aceitoTermos, setAceitoTermos] = useState(false);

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Cadastrar-se</Text>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              CPF <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='000.000.000-00'
              placeholderTextColor="#888"
              keyboardType='numeric'
              value={cpf}
              onChangeText={(text) => setCpf(mascaraCPF(text))}
              maxLength={14}
            />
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
              style={styles.entrada}
              placeholder='Informe um email válido (example@gmail.com)'
              placeholderTextColor="#888"
              keyboardType='email-address'
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='Informe sua senha'
              placeholderTextColor="#888"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Confirme sua senha <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='Informe novamente a sua senha'
              placeholderTextColor="#888"
              secureTextEntry
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
            />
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

          <TouchableOpacity style={styles.botao}>
            <Text style={styles.textoBotao}>Realizar Cadastro</Text>
          </TouchableOpacity>
        </View>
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
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});