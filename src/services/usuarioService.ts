
import AsyncStorage from "@react-native-async-storage/async-storage";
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
  senhaAtual: string;
  novaSenha?: string;
}

async function obterToken(): Promise<string> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  if (!token) {
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  return token;
}

async function obterErro(response: Response, mensagem: string) {
  const texto = await response.text();
  throw new Error(texto || mensagem);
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
    nome: dados.nome.trim(),
    telefone: dados.telefone.replace(/\D/g, ""),
    email: dados.email.trim().toLowerCase(),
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
    await obterErro(response, "Erro ao realizar cadastro.");
  }

  return await response.text();
}

export async function verificarCodigoEmail(
  email: string,
  codigo: string
): Promise<string> {
  const response = await fetch(`${API_URL}/codigo/validar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      codigo: codigo.trim(),
    }),
  });

  if (!response.ok) {
    await obterErro(response, "Código inválido ou expirado.");
  }

  return await response.text();
}

export async function reenviarCodigoEmail(
  email: string
): Promise<string> {
  const response = await fetch(`${API_URL}/usuario/reenviar-codigo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  });

  if (!response.ok) {
    await obterErro(response, "Erro ao reenviar o código.");
  }

  return await response.text();
}

export async function buscarDadosPerfil(): Promise<UsuarioPerfilResponse> {
  const token = await obterToken();

  const response = await fetch(`${API_URL}/usuario/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    await obterErro(response, "Erro ao carregar dados do perfil.");
  }

  return await response.json();
}

export async function atualizarUsuario(
  id: string,
  dados: UsuarioAtualizarRequest
): Promise<void> {
  const token = await obterToken();

  const dadosLimpos = {
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    telefone: dados.telefone.replace(/\D/g, ""),
    senhaAtual: dados.senhaAtual,
    ...(dados.novaSenha
      ? { novaSenha: dados.novaSenha }
      : {}),
  };

  const response = await fetch(`${API_URL}/usuario/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dadosLimpos),
  });

  if (!response.ok) {
    await obterErro(response, "Erro ao atualizar dados do usuário.");
  }
}
