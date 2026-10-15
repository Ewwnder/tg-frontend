import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './api';

export interface AuthLoginRequest {
  login: string;
  senha: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  role?: string;
  nome?: string;
  email?: string;
}

export async function realizarLogin(dados: AuthLoginRequest): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao realizar login. Verifique suas credenciais.');
  }

  const resultado: AuthResponse = await response.json();

  await AsyncStorage.setItem('@avisa_ai_access_token', resultado.accessToken);
  await AsyncStorage.setItem('@avisa_ai_refresh_token', resultado.refreshToken);
  
  if (resultado.role) {
    await AsyncStorage.setItem('@avisa_ai_role', resultado.role);
  }
  if (resultado.nome) {
    await AsyncStorage.setItem('@avisa_ai_nome', resultado.nome);
  }
  if (resultado.email) {
    await AsyncStorage.setItem('@avisa_ai_email', resultado.email);
  }

  return resultado;
}

export async function deslogarUsuario(): Promise<void> {
  await AsyncStorage.removeItem('@avisa_ai_access_token');
  await AsyncStorage.removeItem('@avisa_ai_refresh_token');
  await AsyncStorage.removeItem('@avisa_ai_role');
  await AsyncStorage.removeItem('@avisa_ai_nome');
  await AsyncStorage.removeItem('@avisa_ai_email');
}