import { apiFetch } from "./api";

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

// ======================================================
// LISTAR CATEGORIAS
// ======================================================

export async function listarCategorias(): Promise<CategoriaListagemResponse[]> {
  const response = await apiFetch("/categoria", {
    method: "GET",
  });

  return await response.json();
}

// ======================================================
// CADASTRAR CATEGORIA
// ======================================================

export async function cadastrarCategoria(
  dados: CategoriaRequest,
): Promise<string> {
  const response = await apiFetch("/categoria", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  return await response.text();
}

// ======================================================
// ATUALIZAR CATEGORIA
// ======================================================

export async function atualizarCategoria(
  id: string,
  dados: CategoriaRequest,
): Promise<void> {
  await apiFetch(`/categoria/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });
}

// ======================================================
// INATIVAR CATEGORIA
// ======================================================

export async function inativarCategoria(id: string): Promise<void> {
  await apiFetch(`/categoria/${id}`, {
    method: "DELETE",
  });
}

export async function buscarCategoriasAdmin(
  busca: string = "",
  cadastradasPorMim: boolean = false,
): Promise<CategoriaListagemResponse[]> {
  const params = new URLSearchParams();

  if (busca.trim()) {
    params.set("busca", busca.trim());
  }

  params.set("cadastradasPorMim", String(cadastradasPorMim));

  const response = await apiFetch(`/categoria/admin?${params.toString()}`, {
    method: "GET",
  });

  return await response.json();
}
