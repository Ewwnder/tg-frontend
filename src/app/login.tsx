import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');

  const mascaraCPF = (value:string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .substring(0, 14);
  };
  
  const handleCpfChange = (text:string) => {
    setCpf(mascaraCPF(text));
  };

  const valido = cpf.length === 14 && senha.trim().length>0;

  const handleAcessar = () => {
    console.log("Dados: ", {cpf, senha});
  }

  const handleEsqueceuSenha = () => {
    console.log("Navegar para Esqueceu a Senha");
  }

  return (
    <View>
      <View>
        <Text>Acesso ao Avisa Aí</Text>

        <View>
          <Text>CPF</Text>
          <TextInput
            placeholder='Digite somente números'
            placeholderTextColor="#888"
            keyboardType='numeric'
            value={cpf}
            onChangeText={handleCpfChange}
            maxLength={14}
          ></TextInput>
        </View>

        <View>
          <Text>Senha</Text>
          <TextInput
            placeholder='Digite a sua senha'
            placeholderTextColor="#888"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          ></TextInput>
        </View>

        <TouchableOpacity onPress={handleEsqueceuSenha} activeOpacity={0.8}>
          <Text>Esqueceu a senha?</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Text>Acessar</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

