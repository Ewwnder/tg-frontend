import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL, apiFetch, tratarErroApi } from "./api";
import { getMessaging, getToken, onTokenRefresh } from "@react-native-firebase/messaging";
import { Platform, PermissionsAndroid } from "react-native";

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


// ======================================================
// ENVIAR TOKEN FCM AO BACK-END
// ======================================================

async function sendTokenToBackEnd(fcmToken: string): Promise<void> {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  if (!token) return;

  await apiFetch("/usuario/fcm-token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: fcmToken,
  });
}

// ======================================================
// SOLICITAR PERMISSÃO PARA NOTIFICAÇÕES
// ======================================================

export async function pedirPermissaoParaNotificar(): Promise<void> {
  if (Platform.OS !== "android") return;

  if (Platform.Version >= 33) {
    const resultado = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );

    if (resultado !== PermissionsAndroid.RESULTS.GRANTED) {
      console.log("Permissão de notificação negada.");
      return;
    }
  }

  const messaging = getMessaging();
  const fcmToken = await getToken(messaging);

  if (fcmToken) {
    await sendTokenToBackEnd(fcmToken);
  }
}

// ======================================================
// OBSERVAR ATUALIZAÇÕES DO TOKEN FCM
// ======================================================

export function observarAtualizacaoToken() {
  const messaging = getMessaging();

  return onTokenRefresh(messaging, async (fcmToken) => {
    try {
      await sendTokenToBackEnd(fcmToken);
    } catch (error: unknown) {
      const { status, message } = tratarErroApi(error);

      console.error(`Erro ao atualizar token FCM [${status}]: ${message}`);
    }
  });
}