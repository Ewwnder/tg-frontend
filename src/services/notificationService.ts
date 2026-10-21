import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getMessaging,
  getToken,
  onTokenRefresh,
} from "@react-native-firebase/messaging";
import { PermissionsAndroid, Platform } from "react-native";
import { API_URL } from "./api";

async function sendTokenToBackEnd(fcmToken: string) {
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  if (!token) return;

  const response = await fetch(`${API_URL}/usuario/fcm-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: fcmToken,
  });

  if (!response.ok) {
    const erroTexto = await response.text();
    throw new Error(erroTexto || "Erro ao registrar o fcmToken no backend.");
  }

  return await response.text();
}

export async function pedirPermissaoParaNotificar() {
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

export function observarAtualizacaoToken() {
  const messaging = getMessaging();

  return onTokenRefresh(messaging, async (fcmToken) => {
    try {
      await sendTokenToBackEnd(fcmToken);
    } catch (error) {
      console.error("Erro ao atualizar token FCM:", error);
    }
  });
}
