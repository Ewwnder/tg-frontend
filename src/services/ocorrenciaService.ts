import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './api';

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

export async function cadastrarOcorrencia(dados: OcorrenciaCriarRequest): Promise<string> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');

    const formData = new FormData();

    formData.append('categoriaId', dados.categoriaId);
    formData.append('categoriaNome', dados.categoriaNome);
    formData.append('descricao', dados.descricao);
    formData.append('latitude', dados.latitude.toString());
    formData.append('longitude', dados.longitude.toString());
    formData.append('logradouro', dados.logradouro);
    formData.append('bairro', dados.bairro);
    formData.append('cidade', dados.cidade);
    formData.append('estado', dados.estado);

    if (dados.fotoUri) {
        const filename = dados.fotoUri.split('/').pop() || 'foto_ocorrencia.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append('foto', {
            uri: dados.fotoUri,
            name: filename,
            type,
        } as any);
    }

    const response = await fetch(`${API_URL}/ocorrencias`, {
        method: 'POST',
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao registrar a ocorrência.');
    }

    return await response.text();
}

export async function listarOcorrencias(status?: string, categoria?: string, feitosPorMim?: boolean): Promise<any[]> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');
    
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (categoria) params.append('categoria', categoria);
    if (feitosPorMim !== undefined) params.append('feitosPorMim', feitosPorMim.toString());

    const response = await fetch(`${API_URL}/ocorrencias?${params.toString()}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao listar ocorrências.');
    }

    return await response.json();
}

export async function buscarOcorrenciasProximas(latitude: string, longitude: string): Promise<any[]> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');

    const response = await fetch(`${API_URL}/ocorrencias/proximas?latitude=${latitude}&longitude=${longitude}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao buscar ocorrências próximas.');
    }

    return await response.json();
}

export async function buscarOcorrenciaPorId(id: string): Promise<any> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');

    const response = await fetch(`${API_URL}/ocorrencias/${id}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao buscar detalhes da ocorrência.');
    }

    return await response.json();
}

export async function avaliarOcorrencia(ocorrenciaId: string, tipoAvaliacao: string): Promise<void> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');

    const response = await fetch(`${API_URL}/ocorrencias/${ocorrenciaId}/avaliar`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ tipoAvaliacao }),
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao avaliar ocorrência.');
    }
}

export async function atualizarStatusOcorrencia(ocorrenciaId: string, novoStatus: string): Promise<void> {
    const token = await AsyncStorage.getItem('@avisa_ai_token');

    const response = await fetch(`${API_URL}/ocorrencias/${ocorrenciaId}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: novoStatus }),
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao atualizar status da ocorrência.');
    }
}