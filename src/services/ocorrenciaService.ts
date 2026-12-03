import { File } from "expo-file-system";
import { apiFetch } from "./api";

export interface OcorrenciaCriarRequest {
  categoriaId: string;
  categoriaNome: string;
  descricao: string;
  latitude: number;
  longitude: number;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  fotoUri?: string;
}

export interface FiltrosOcorrencia {
  status?: string;
  categoria?: string;
  feitosPorMim?: boolean;
  page?: number;
  size?: number;
}

export interface Pagina<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  last: boolean;
}

export interface OcorrenciaListagemResponse {
  codigoOcorrencia: string;
  categoriaNome: string;
  status: string;
  dataOcorrencia: string;
  nomeRua: string;
}

export interface AtualizarOcorrenciaPayload {
  novoStatus: string;
  descricaoAtualizacao: string;
  fotoUri?: string;
}

export interface SugestaoOcorrenciaProximaRequest {
  categoriaId: string;
  latitude: number;
  longitude: number;
}

export interface OcorrenciaProximasSugestaoResponse {
  id: string;
  categoriaNome: string;
  descricao: string;
  enderecoCompleto: string;
  distancia: string;
  status: string;
}

// ======================================================
// CADASTRAR OCORRÊNCIA
// ======================================================

export async function cadastrarOcorrencia(
  dados: OcorrenciaCriarRequest,
): Promise<string> {
  const formData = new FormData();

  const ocorrenciaJson = {
    categoriaId: dados.categoriaId,
    categoriaNome: dados.categoriaNome,
    descricao: dados.descricao,
    latitude: dados.latitude,
    longitude: dados.longitude,
    logradouro: dados.logradouro,
    bairro: dados.bairro,
    cidade: dados.cidade,
    estado: dados.estado,
  };

  const ocorrenciaBlob = new Blob([JSON.stringify(ocorrenciaJson)], {
    type: "application/json",
  });

  formData.append("ocorrencia", ocorrenciaBlob);

  if (dados.fotoUri) {
    const arquivo = new File(dados.fotoUri);
    formData.append("foto", arquivo as any);
  }

  const response = await apiFetch("/ocorrencia", {
    method: "POST",
    body: formData as any,
  });

  return await response.text();
}

// ======================================================
// LISTAR OCORRÊNCIAS
// ======================================================

export async function listarOcorrencias(
  filtros: FiltrosOcorrencia = {},
): Promise<Pagina<OcorrenciaListagemResponse>> {
  const params = new URLSearchParams();

  params.append("page", String(filtros.page ?? 0));
  params.append("size", String(filtros.size ?? 100));

  if (filtros.status) {
    params.append("status", filtros.status);
  }

  if (filtros.categoria) {
    params.append("categoria", filtros.categoria);
  }

  if (filtros.feitosPorMim) {
    params.append("feitosPorMim", "true");
  }

  const response = await apiFetch(`/ocorrencia?${params.toString()}`, {
    method: "GET",
  });

  return await response.json();
}

// ======================================================
// BUSCAR OCORRÊNCIAS PRÓXIMAS
// ======================================================

export async function buscarOcorrenciasProximas(
  latitude: string,
  longitude: string,
): Promise<any[]> {
  const response = await apiFetch("/ocorrencia/proximas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      latitude,
      longitude,
    }),
  });

  return await response.json();
}

// ======================================================
// BUSCAR SUGESTÕES DE OCORRÊNCIAS PRÓXIMAS
// ======================================================

export async function buscarSugestoesOcorrenciasProximas(
  dados: SugestaoOcorrenciaProximaRequest,
): Promise<OcorrenciaProximasSugestaoResponse[]> {
  const response = await apiFetch("/ocorrencia/proximas/sugestao", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      categoriaId: dados.categoriaId,
      latitude: Number(dados.latitude),
      longitude: Number(dados.longitude),
    }),
  });

  return await response.json();
}

// ======================================================
// BUSCAR OCORRÊNCIA POR ID
// ======================================================

export async function buscarOcorrenciaPorId(id: string): Promise<any> {
  const response = await apiFetch(`/ocorrencia/${id}`, {
    method: "GET",
  });

  return await response.json();
}

// ======================================================
// AVALIAR OCORRÊNCIA
// ======================================================

export async function avaliarOcorrencia(
  ocorrenciaId: string,
  tipoAvaliacao: string,
): Promise<void> {
  await apiFetch(
    `/ocorrencia/${ocorrenciaId}/avaliar?tipoAvaliacao=${encodeURIComponent(tipoAvaliacao)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tipoAvaliacao,
      }),
    },
  );
}

// ======================================================
// ATUALIZAR OCORRÊNCIA
// ======================================================

export async function atualizarOcorrencia(
  ocorrenciaId: string,
  dados: AtualizarOcorrenciaPayload,
): Promise<void> {
  const formData = new FormData();

  const atualizacaoJson = {
    novoStatus: dados.novoStatus,
    descricaoAtualizacao: dados.descricaoAtualizacao,
  };

  const atualizacaoBlob = new Blob([JSON.stringify(atualizacaoJson)], {
    type: "application/json",
  });

  formData.append("ocorrenciaAtualizacao", atualizacaoBlob);

  if (dados.fotoUri) {
    const arquivo = new File(dados.fotoUri);
    formData.append("foto", arquivo as any);
  }

  await apiFetch(`/ocorrencia/${ocorrenciaId}`, {
    method: "PUT",
    body: formData as any,
  });
}

// ======================================================
// ATUALIZAR GRAU DE CRITICIDADE
// ======================================================

export async function atualizarGrauCriticidadeOcorrencia(
  ocorrenciaId: string,
  novoGrau: string,
): Promise<void> {
  await apiFetch(
    `/ocorrencia/${ocorrenciaId}/criticidade?novoGrau=${encodeURIComponent(novoGrau)}`,
    {
      method: "PUT",
    },
  );
}
