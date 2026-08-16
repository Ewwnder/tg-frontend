import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CadastroScreen() {
  const [aceitoTermos, setAceitoTermos] = useState(false);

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
              placeholder='Informe somente números'
              placeholderTextColor="#888"
              keyboardType='numeric'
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
            />
          </View>

          <View style={styles.grupoEntrada}>
            <Text style={styles.label}>
              Telefone <Text style={styles.asterisco}>*</Text>
            </Text>
            <TextInput 
              style={styles.entrada}
              placeholder='Informe o número com o DDD'
              placeholderTextColor="#888"
              keyboardType='phone-pad'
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