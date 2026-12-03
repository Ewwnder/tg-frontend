import { parseJwt } from "@/utils/jwtService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, limparSessaoStorage } from "./api";

export interface AuthLoginRequest {
  login: string;
  senha: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  role?: string;
  nome?: string;
  email?: string;
}

export interface AuthEsqueciASenhaRequest {
  cpf: string;
}

export interface AuthRedefinirSenhaRequest {
  token: string;
  novaSenha: string;
  novaSenhaConfirm: string;
}

// ======================================================
// REALIZAR LOGIN
// ======================================================

export async function realizarLogin(
  dados: AuthLoginRequest,
): Promise<AuthResponse> {
  const response = await apiFetch(
    "/auth/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    },
    false,
  );

  const resultado: AuthResponse = await response.json();

  const payload = parseJwt(resultado.accessToken);

  const dadosSessao: [string, string][] = [
    ["@avisa_ai_access_token", resultado.accessToken],
    ["@avisa_ai_refresh_token", resultado.refreshToken],
  ];

  if (payload) {
    if (payload.role) {
      dadosSessao.push(["@avisa_ai_role", payload.role]);
    }

    if (payload.nome || payload.name) {
      dadosSessao.push(["@avisa_ai_nome", payload.nome || payload.name]);
    }

    if (payload.email) {
      dadosSessao.push(["@avisa_ai_email", payload.email]);
    }
  }

  await limparSessaoStorage();
  await AsyncStorage.multiSet(dadosSessao);

  return resultado;
}

// ======================================================
// ESQUECI A SENHA
// ======================================================

export async function esqueciSenha(
  dados: AuthEsqueciASenhaRequest,
): Promise<string> {
  const response = await apiFetch(
    "/auth/esqueci-a-senha",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    },
    false,
  );

  return await response.text();
}

// ======================================================
// REDEFINIR SENHA
// ======================================================

export async function redefinirSenha(
  dados: AuthRedefinirSenhaRequest,
): Promise<string> {
  const response = await apiFetch(
    "/auth/redefinir-senha",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    },
    false,
  );

  return await response.text();
}

// ======================================================
// DESLOGAR USUÁRIO
// ======================================================

export async function deslogarUsuario(): Promise<void> {
  await limparSessaoStorage();
}
