import AsyncStorage from "@react-native-async-storage/async-storage";
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";

import { API_URL } from "./api";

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

export async function cadastrarOcorrencia(
  dados: OcorrenciaCriarRequest,
): Promise<string> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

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
    formData.append("foto", arquivo);
  }

  const response = await fetch(`${API_URL}/ocorrencia`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao registrar a ocorrência.");
  }

  return await response.text();
}

export async function listarOcorrencias(
  filtros: FiltrosOcorrencia = {},
): Promise<Pagina<OcorrenciaListagemResponse>> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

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


  const response = await fetch(`${API_URL}/ocorrencia?${params.toString()}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error("Erro ao listar ocorrências.");
  }

  return await response.json();
}

export async function buscarOcorrenciasProximas(
  latitude: string,
  longitude: string,
): Promise<any[]> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/ocorrencia/proximas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ latitude, longitude }),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao buscar ocorrências próximas.");
  }

  return await response.json();
}

export async function buscarOcorrenciaPorId(id: string): Promise<any> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/ocorrencia/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao buscar detalhes da ocorrência.");
  }

  return await response.json();
}

export async function avaliarOcorrencia(
  ocorrenciaId: string,
  tipoAvaliacao: string,
): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(
    `${API_URL}/ocorrencia/${ocorrenciaId}/avaliar?tipoAvaliacao=${tipoAvaliacao}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ tipoAvaliacao }),
    },
  );

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao avaliar ocorrência.");
  }
}

export async function atualizarStatusOcorrencia(
  ocorrenciaId: string,
  novoStatus: string,
): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/ocorrencia/${ocorrenciaId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ status: novoStatus }),
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao atualizar status da ocorrência.");
  }
}
