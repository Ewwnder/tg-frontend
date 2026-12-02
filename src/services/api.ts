import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetch as expoFetch } from "expo/fetch";

export const API_URL = "https://avisaai.duckdns.org";

let refreshPromise: Promise<string | null> | null = null;

export async function limparSessaoStorage(): Promise<void> {
  await AsyncStorage.multiRemove([
    "@avisa_ai_access_token",
    "@avisa_ai_refresh_token",
    "@avisa_ai_role",
    "@avisa_ai_nome",
    "@avisa_ai_email",
  ]);
}

async function renovarAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken = await AsyncStorage.getItem("@avisa_ai_refresh_token");
      if (!refreshToken) {
        return null;
      }

      const response = await expoFetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        await limparSessaoStorage();
        return null;
      }

      const data = await response.json();
      const novoAccessToken: string | undefined = data?.accessToken;

      if (!novoAccessToken) {
        await limparSessaoStorage();
        return null;
      }

      await AsyncStorage.setItem("@avisa_ai_access_token", novoAccessToken);
      return novoAccessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  retryOnUnauthorized = true,
): Promise<Response> {
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  const token = await AsyncStorage.getItem("@avisa_ai_access_token");

  const headers = new Headers(init.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await expoFetch(url, {
    ...init,
    headers,
  } as any);

  if (
    response.status === 401 &&
    retryOnUnauthorized &&
    !url.endsWith("/auth/refresh")
  ) {
    const novoToken = await renovarAccessToken();
    if (novoToken) {
      const retryHeaders = new Headers(init.headers || {});
      retryHeaders.set("Authorization", `Bearer ${novoToken}`);

      return await expoFetch(url, {
        ...init,
        headers: retryHeaders,
      } as any);
    }
  }

  return response;
}