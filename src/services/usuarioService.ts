import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from "./api";

export interface UsuarioPerfilResponse {
  id?: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
}

export interface UsuarioAtualizarRequest {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
}

export async function cadastrarUsuario(dados: {
  cpf: string;
  nome: string;
  telefone: string;
  email: string;
  senha: string;
}) {
  const dadosLimpos = {
    cpf: dados.cpf.replace(/\D/g, ""),
    nome: dados.nome,
    telefone: dados.telefone.replace(/\D/g, ""),
    email: dados.email,
    senha: dados.senha,
  };

  const response = await fetch(`${API_URL}/usuario/cadastrar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dadosLimpos),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(
      erroTexto || "Erro ao realizar cadastro. Verifique os dados.",
    );
  }

  return await response.text();
}

export async function verificarCodigoEmail(
  email: string,
  codigo: string,
): Promise<string> {
  const response = await fetch(`${API_URL}/codigo/validar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, codigo }),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Código inválido ou expirado.");
  }

  return await response.text();
}

export async function reenviarCodigoEmail(email: string): Promise<string> {
  const response = await fetch(`${API_URL}/usuario/reenviar-codigo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao reenviar o código.");
  }

  return await response.text();
}

export async function buscarDadosPerfil(): Promise<UsuarioPerfilResponse> {
  const token = await AsyncStorage.getItem('@avisa_ai_access_token');

  const response = await fetch(`${API_URL}/usuario/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao carregar dados do perfil.');
  }

  return await response.json();
}

export async function atualizarUsuario(id: string, dados: UsuarioAtualizarRequest): Promise<void> {
  const token = await AsyncStorage.getItem('@avisa_ai_access_token');

  const dadosLimpos = {
    nome: dados.nome,
    email: dados.email,
    telefone: dados.telefone.replace(/\D/g, ''),
    senha: dados.senha,
  };

  const response = await fetch(`${API_URL}/usuario/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(dadosLimpos),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao atualizar dados do usuário.');
  }
}
