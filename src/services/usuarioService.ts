import { apiFetch } from "./api";

export interface UsuarioPerfilResponse {
  id?: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
}

export interface UsuarioAtualizarRequest {
  nome: string;
  email: string;
  telefone: string;
  senhaAtual: string;
  novaSenha?: string;
  confirmarNovaSenha?: string;
}

// ======================================================
// CADASTRAR USUÁRIO
// ======================================================

export async function cadastrarUsuario(dados: {
  cpf: string;
  nome: string;
  telefone: string;
  email: string;
  senha: string;
}): Promise<string> {
  const dadosLimpos = {
    cpf: dados.cpf.replace(/\D/g, ""),
    nome: dados.nome.trim(),
    telefone: dados.telefone.replace(/\D/g, ""),
    email: dados.email.trim().toLowerCase(),
    senha: dados.senha,
  };

  const response = await apiFetch(
    "/usuario/cadastrar",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dadosLimpos),
    },
    false,
  );

  return await response.text();
}

// ======================================================
// VERIFICAR CÓDIGO DE E-MAIL
// ======================================================

export async function verificarCodigoEmail(
  email: string,
  codigo: string,
): Promise<string> {
  const response = await apiFetch(
    "/codigo/validar",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        codigo: codigo.trim(),
      }),
    },
    false,
  );

  return await response.text();
}

// ======================================================
// REENVIAR CÓDIGO DE E-MAIL
// ======================================================

export async function reenviarCodigoEmail(email: string): Promise<string> {
  const response = await apiFetch(
    "/usuario/reenviar-codigo",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    },
    false,
  );

  return await response.text();
}

// ======================================================
// BUSCAR DADOS DO PERFIL
// ======================================================

export async function buscarDadosPerfil(): Promise<UsuarioPerfilResponse> {
  const response = await apiFetch("/usuario/me", {
    method: "GET",
  });

  return await response.json();
}

// ======================================================
// ATUALIZAR USUÁRIO
// ======================================================
export async function atualizarUsuario(
  id: string,
  dados: UsuarioAtualizarRequest,
): Promise<void> {
  const dadosLimpos = {
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    telefone: dados.telefone.replace(/\D/g, ""),
    senhaAtual: dados.senhaAtual,

    ...(dados.novaSenha ? { novaSenha: dados.novaSenha } : {}),

    ...(dados.confirmarNovaSenha
      ? { confirmarNovaSenha: dados.confirmarNovaSenha }
      : {}),
  };

  await apiFetch(`/usuario/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dadosLimpos),
  });
}
