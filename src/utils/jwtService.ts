export function parseJwt(token: string) {
  try {
    // Pega a segunda parte do token (o payload)
    const base64Url = token.split('.')[1];
    
    // Converte de Base64Url para Base64 padrão
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    
    // Decodifica a string Base64 para JSON (suportando caracteres UTF-8)
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Erro ao decodificar o token:", error);
    return null;
  }
}