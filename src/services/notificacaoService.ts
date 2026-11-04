import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "./api";

export interface NotificacaoResponse {
  id: string;
  ocorrenciaId: string;
  tipoAlteracao: string;
  mensagem: string;
  lida: boolean;
  dataNotificacao: string;
}

export async function listarNotificacoes(): Promise<NotificacaoResponse[]> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/notificacoes`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao listar notificações.");
  }

  const data = await response.json();
  return data.content || data;
}

export async function marcarNotificacaoComoLida(id: string): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const response = await fetch(`${API_URL}/notificacoes/${id}`, {
    method: "PUT",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao marcar notificação como lida.");
  }
}