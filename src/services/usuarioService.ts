import { API_URL } from './api';

export async function cadastrarUsuario(dados: {
    cpf: string;
    nome: string;
    telefone: string;
    email: string;
    senha: string;
}) {
    const dadosLimpos = {
        cpf: dados.cpf.replace(/\D/g, ''),
        nome: dados.nome,
        telefone: dados.telefone.replace(/\D/g, ''),
        email: dados.email,
        senha: dados.senha,
    };

    const response = await fetch(`${API_URL}/usuario/cadastrar`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosLimpos),
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao realizar cadastro. Verifique os dados.');
    }

    return await response.text();
}

export async function verificarCodigoEmail(email: string, codigo: string): Promise<string> {
    const response = await fetch(`${API_URL}/usuario/verificar-email`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, codigo }),
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Código inválido ou expirado.');
    }

    return await response.text();
}

export async function reenviarCodigoEmail(email: string): Promise<string> {
    const response = await fetch(`${API_URL}/usuario/reenviar-codigo`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao reenviar o código.');
    }

    return await response.text();
}