import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "./api";

export interface CategoriaRequest {
  nome: string;
  descricao: string;
}

export interface CategoriaListagemResponse {
  id: string;
  nome: string;
  descricao: string;
  dataCadastro: string;
  dataUltimaAtualizacao: string;
  status: boolean;
}

export async function listarCategorias(): Promise<CategoriaListagemResponse[]> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/categoria`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao listar categorias.");
  }

  return await response.json();
}

export async function cadastrarCategoria(
  dados: CategoriaRequest,
): Promise<string> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/categoria`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao cadastrar categoria.");
  }

  return await response.text();
}

export async function atualizarCategoria(
  id: string,
  dados: CategoriaRequest,
): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/categoria/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao atualizar categoria.");
  }
}

export async function inativarCategoria(id: string): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/categoria/${id}`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao inativar categoria.");
  }
}
