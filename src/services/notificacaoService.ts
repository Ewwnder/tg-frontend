import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, tratarErroApi } from "./api";

import {
  getMessaging,
  getToken,
  onTokenRefresh,
} from "@react-native-firebase/messaging";

import { PermissionsAndroid, Platform } from "react-native";

export interface NotificacaoResponse {
  id: string;
  ocorrenciaId: string;
  tipoAlteracao: string;
  mensagem: string;
  lida: boolean;
  dataNotificacao: string;
}

// ======================================================
// LISTAR NOTIFICAÇÕES
// ======================================================

export async function listarNotificacoes(): Promise<NotificacaoResponse[]> {
  const response = await apiFetch("/notificacoes", {
    method: "GET",
  });

  const data = await response.json();

  return data.content || data;
}

// ======================================================
// MARCAR NOTIFICAÇÃO COMO LIDA
// ======================================================

export async function marcarNotificacaoComoLida(
  id: string,
): Promise<void> {
  await apiFetch(`/notificacoes/${id}`, {
    method: "PUT",
  });
}

// ======================================================
// ENVIAR TOKEN FCM AO BACK-END
// ======================================================

async function sendTokenToBackEnd(
  fcmToken: string,
): Promise<void> {
  const refreshToken = await AsyncStorage.getItem(
    "@avisa_ai_refresh_token",
  );

  const accessToken = await AsyncStorage.getItem(
    "@avisa_ai_access_token",
  );

  // Não envia o token FCM se não existir uma sessão armazenada.
  if (!accessToken && !refreshToken) return;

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

      console.error(
        `Erro ao atualizar token FCM [${status}]: ${message}`,
      );
    }
  });
}