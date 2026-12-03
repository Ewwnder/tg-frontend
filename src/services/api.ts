import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetch as expoFetch } from "expo/fetch";

export const API_URL = "https://avisaai.duckdns.org";

const ACCESS_TOKEN_KEY = "@avisa_ai_access_token";
const REFRESH_TOKEN_KEY = "@avisa_ai_refresh_token";

// Renova o token 60 segundos antes do vencimento.
const MARGEM_RENOVACAO_SEGUNDOS = 60;

export type ApiError = {
  status: number;
  message: string;
};

let refreshPromise: Promise<string | null> | null = null;

// =====================================================
// LIMPAR SESSÃO
// =====================================================

export async function limparSessaoStorage(): Promise<void> {
  await AsyncStorage.multiRemove([
    ACCESS_TOKEN_KEY,
    REFRESH_TOKEN_KEY,
    "@avisa_ai_role",
    "@avisa_ai_nome",
    "@avisa_ai_email",
  ]);
}

// =====================================================
// TRATAMENTO DE ERROS
// =====================================================

export function tratarErroApi(error: unknown): ApiError {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    "message" in error
  ) {
    return {
      status: Number(error.status),
      message: String(error.message),
    };
  }

  if (error instanceof Error) {
    return {
      status: 0,
      message: error.message,
    };
  }

  return {
    status: 0,
    message: "Ocorreu um erro inesperado. Tente novamente.",
  };
}

// =====================================================
// EXTRAIR MENSAGEM DE ERRO DO BACK-END
// =====================================================

async function extrairMensagemErro(response: Response): Promise<string> {
  try {
    const texto = await response.text();

    if (texto.trim()) {
      try {
        const data = JSON.parse(texto);

        if (typeof data === "string") {
          return data;
        }

        if (typeof data?.message === "string") {
          return data.message;
        }

        if (typeof data?.mensagem === "string") {
          return data.mensagem;
        }

        if (typeof data?.detail === "string") {
          return data.detail;
        }
      } catch {
        // Caso o servidor retorne texto simples.
        if (!texto.trim().startsWith("<")) {
          return texto;
        }
      }
    }
  } catch {
    // Utiliza a mensagem padrão abaixo.
  }

  switch (response.status) {
    case 400:
      return "Os dados informados são inválidos.";

    case 401:
      return "Sua sessão está inválida ou expirou.";

    case 403:
      return "Você não possui permissão para realizar esta operação.";

    case 404:
      return "O recurso solicitado não foi encontrado.";

    case 409:
      return "Não foi possível realizar a operação devido a um conflito.";

    case 429:
      return "Muitas solicitações realizadas. Tente novamente mais tarde.";

    case 500:
      return "Ocorreu um erro interno no servidor.";

    case 502:
    case 503:
    case 504:
      return "O servidor está temporariamente indisponível.";

    default:
      return `Não foi possível concluir a operação (${response.status}).`;
  }
}

// =====================================================
// DECODIFICAR PAYLOAD DO JWT
// =====================================================

function decodificarBase64Url(valor: string): string {
  const caracteres =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  const base64 = valor.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");

  let resultado = "";
  let buffer = 0;
  let bits = 0;

  for (const caractere of base64) {
    const indice = caracteres.indexOf(caractere);

    if (indice === -1) {
      throw new Error("Base64 inválido.");
    }

    buffer = (buffer << 6) | indice;
    bits += 6;

    if (bits >= 8) {
      bits -= 8;

      resultado += String.fromCharCode((buffer >> bits) & 255);
    }
  }

  return resultado;
}

// =====================================================
// VERIFICAR EXPIRAÇÃO DO ACCESS TOKEN
// =====================================================

export function accessTokenExpirado(token: string): boolean {
  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      return true;
    }

    const payload = JSON.parse(decodificarBase64Url(partes[1]));

    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      return true;
    }

    const agora = Math.floor(Date.now() / 1000);

    return payload.exp <= agora + MARGEM_RENOVACAO_SEGUNDOS;
  } catch {
    return true;
  }
}

// =====================================================
// RENOVAR ACCESS TOKEN
// =====================================================

export async function renovarAccessToken(): Promise<string | null> {
  // Evita várias renovações simultâneas.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

      if (!refreshToken) {
        console.warn("[AUTH] Refresh token não encontrado.");
        return null;
      }

      console.log("[AUTH] Solicitando novo access token...");

      const response = await expoFetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          refreshToken,
        }),
      });

      console.log("[AUTH] Status do refresh:", response.status);

      if (!response.ok) {
        const mensagem = await extrairMensagemErro(response);

        // Confirma que a sessão não mudou enquanto
        // a requisição estava em andamento.
        const refreshAtual = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

        if (refreshAtual !== refreshToken) {
          return null;
        }

        if (response.status === 401 || response.status === 403) {
          await limparSessaoStorage();

          console.warn("[AUTH] Sessão expirada.");

          return null;
        }

        throw {
          status: response.status,
          message: mensagem,
        } satisfies ApiError;
      }

      const data = await response.json();

      const novoAccessToken = data?.accessToken;
      const novoRefreshToken = data?.refreshToken;

      if (typeof novoAccessToken !== "string" || !novoAccessToken.trim()) {
        throw {
          status: 0,
          message: "O servidor não retornou um access token válido.",
        } satisfies ApiError;
      }

      // Impede restaurar uma sessão que foi encerrada
      // enquanto o refresh estava sendo executado.
      const refreshAtual = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

      if (refreshAtual !== refreshToken) {
        return null;
      }

      const tokens: [string, string][] = [[ACCESS_TOKEN_KEY, novoAccessToken]];

      // Atualiza também o refresh token caso o
      // back-end utilize rotação de tokens.
      if (typeof novoRefreshToken === "string" && novoRefreshToken.trim()) {
        tokens.push([REFRESH_TOKEN_KEY, novoRefreshToken]);
      }

      await AsyncStorage.multiSet(tokens);

      console.log("[AUTH] Access token renovado com sucesso!");

      return novoAccessToken;
    } catch (error: unknown) {
      console.warn("[AUTH] Falha na renovação do token.");

      throw tratarErroApi(error);
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// =====================================================
// OBTER ACCESS TOKEN VÁLIDO
// =====================================================

export async function obterAccessTokenValido(): Promise<string | null> {
  // Caso uma renovação já esteja em andamento,
  // aguarda seu resultado.
  if (refreshPromise) {
    return refreshPromise;
  }

  const accessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);

  if (!accessToken) {
    return renovarAccessToken();
  }

  if (accessTokenExpirado(accessToken)) {
    console.log("[AUTH] Access token expirado ou próximo do vencimento.");

    return renovarAccessToken();
  }

  return accessToken;
}

// =====================================================
// EXECUTAR REQUISIÇÃO HTTP
// =====================================================

async function executarRequisicao(
  path: string,
  init: RequestInit,
  token: string | null,
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  try {
    return await expoFetch(`${API_URL}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw {
      status: 0,
      message:
        "Não foi possível conectar ao servidor. Verifique sua conexão com a internet.",
    } satisfies ApiError;
  }
}

// =====================================================
// API FETCH
// =====================================================

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  retryOnUnauthorized = true,
): Promise<Response> {
  try {
    // Para requisições autenticadas, verifica o token
    // antes de enviá-las ao servidor.
    let token = retryOnUnauthorized
      ? await obterAccessTokenValido()
      : await AsyncStorage.getItem(ACCESS_TOKEN_KEY);

    // Se a requisição exige autenticação e não foi
    // possível obter um token, informa sessão expirada.
    if (retryOnUnauthorized && !token) {
      throw {
        status: 401,
        message: "Sua sessão expirou. Realize o login novamente.",
      } satisfies ApiError;
    }

    let response = await executarRequisicao(path, init, token);

    // Caso o servidor rejeite o token, tenta renovar
    // e executar novamente a requisição original.
    if (
      retryOnUnauthorized &&
      (response.status === 401 || response.status === 403)
    ) {
      console.log(`[AUTH] Requisição recusada: HTTP ${response.status}`);

      const tokenArmazenado = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);

      // Outra requisição pode já ter renovado o token.
      if (
        tokenArmazenado &&
        tokenArmazenado !== token &&
        !accessTokenExpirado(tokenArmazenado)
      ) {
        token = tokenArmazenado;
      } else {
        token = await renovarAccessToken();
      }

      if (!token) {
        throw {
          status: 401,
          message: "Sua sessão expirou. Realize o login novamente.",
        } satisfies ApiError;
      }

      console.log("[AUTH] Repetindo requisição com o token atualizado.");

      // Repete somente uma vez, evitando loops infinitos.
      response = await executarRequisicao(path, init, token);
    }

    if (!response.ok) {
      throw {
        status: response.status,
        message: await extrairMensagemErro(response),
      } satisfies ApiError;
    }

    return response;
  } catch (error: unknown) {
    throw tratarErroApi(error);
  }
}
