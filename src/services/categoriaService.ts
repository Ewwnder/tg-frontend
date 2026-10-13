import { API_URL } from './api';

export interface CategoriaRequest {
  nome: string;
  descricao: string;
}

export async function cadastrarCategoria(dados: CategoriaRequest): Promise<void> {
  const response = await fetch(`${API_URL}/categoria/cadastrar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao cadastrar categoria.');
  }
}

export async function atualizarCategoria(id: string, dados: CategoriaRequest): Promise<void> {
  const response = await fetch(`${API_URL}/categoria/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao atualizar categoria.');
  }
}

export async function inativarCategoria(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/categoria/inativar/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || 'Erro ao inativar categoria.');
  }
}