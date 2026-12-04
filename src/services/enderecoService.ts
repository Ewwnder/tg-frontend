import * as Location from "expo-location";
import { apiFetch } from "./api";

export interface EnderecoResponse {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export async function buscarEnderecoPorCoordenadas(
  latitude: number,
  longitude: number,
  enderecoInicial?: Partial<EnderecoResponse>,
): Promise<EnderecoResponse> {

  const resultado: EnderecoResponse = {
    logradouro: enderecoInicial?.logradouro?.trim() || "",
    bairro: enderecoInicial?.bairro?.trim() || "",
    cidade: enderecoInicial?.cidade?.trim() || "",
    estado: enderecoInicial?.estado?.trim() || "",
  };

  const completo = () =>
    !!(
      resultado.logradouro &&
      resultado.bairro &&
      resultado.cidade &&
      resultado.estado
    );

  if (completo()) return resultado;

  // PRIMEIRA TENTATIVA: EXPO LOCATION
  try {
    const permissao =
      await Location.getForegroundPermissionsAsync();

    if (permissao.granted) {
      const [endereco] =
        await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

      if (endereco) {
        resultado.logradouro ||=
          endereco.street?.trim() || "";

        resultado.bairro ||=
          endereco.district?.trim() || "";

        resultado.cidade ||=
          endereco.city?.trim() || "";

        resultado.estado ||=
          endereco.region?.trim() || "";
      }
    }
  } catch {
    console.warn("Falha na geocodificação nativa.");
  }

  if (completo()) return resultado;

  // SEGUNDA TENTATIVA: GEOAPIFY VIA BACK-END
  try {
    const response = await apiFetch("/enderecos/reverso", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            latitude: String(latitude),
            longitude: String(longitude),
        }),
        });

    const endereco: EnderecoResponse =
      await response.json();

    resultado.logradouro ||=
      endereco.logradouro?.trim() || "";

    resultado.bairro ||=
      endereco.bairro?.trim() || "";

    resultado.cidade ||=
      endereco.cidade?.trim() || "";

    resultado.estado ||=
      endereco.estado?.trim() || "";

  } catch {
    console.warn("Falha na geocodificação do Geoapify.");
  }

  return resultado;
}