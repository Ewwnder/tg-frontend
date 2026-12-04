import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback from "@/components/ModalFeedback";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  type Region,
} from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../context/ThemeContext";
import { tratarErroApi } from "../services/api";

import {
  observarAtualizacaoToken,
  pedirPermissaoParaNotificar,
} from "../services/notificacaoService";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { buscarOcorrenciasProximas } from "../services/ocorrenciaService";

type OcorrenciaProxima = Awaited<
  ReturnType<typeof buscarOcorrenciasProximas>
>[number];

export default function TelaGeralScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const mapaRef = useRef<MapView>(null);
  const versaoCarga = useRef(0);
  const versaoFoco = useRef(0);
  const abrindoDetalhes = useRef(false);

  const [regiaoAtual, setRegiaoAtual] = useState<Region | null>(null);

  const [ocorrencias, setOcorrencias] = useState<OcorrenciaProxima[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [localizacaoPermitida, setLocalizacaoPermitida] = useState(false);

  const [erroCarga, setErroCarga] = useState("");

  const [feedback, setFeedback] = useState<{
    tipo: "erro" | "aviso";
    titulo?: string;
    mensagem: string;
  } | null>(null);

  const carregarMapaEOcorrenciasProximas = useCallback(async () => {
    const versao = ++versaoCarga.current;

    setCarregando(true);
    setErroCarga("");

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (versao !== versaoCarga.current) return;

      const permitido = status === "granted";

      setLocalizacaoPermitida(permitido);

      if (!permitido) {
        setRegiaoAtual(null);
        setOcorrencias([]);

        setErroCarga(
          "Permita o acesso à sua localização para visualizar as ocorrências próximas.",
        );

        return;
      }

      const gpsAtivo = await Location.hasServicesEnabledAsync();

      if (versao !== versaoCarga.current) return;

      if (!gpsAtivo) {
        setErroCarga(
          "A localização do dispositivo está desativada. Ative o GPS e tente novamente.",
        );

        return;
      }

      // Reutiliza uma localização recente ao retornar à tela.
      const localizacaoEmCache =
        await Location.getLastKnownPositionAsync({
          maxAge: 60000,
          requiredAccuracy: 100,
        }).catch(() => null);

      if (versao !== versaoCarga.current) return;

      const loc =
        localizacaoEmCache ??
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }));

      if (versao !== versaoCarga.current) return;

      const lat = loc.coords.latitude;
      const lon = loc.coords.longitude;

      const novaRegiao: Region = {
        latitude: lat,
        longitude: lon,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setRegiaoAtual(novaRegiao);

      mapaRef.current?.animateToRegion(novaRegiao, 500);

      const dadosOcorrencias = await buscarOcorrenciasProximas(
        lat.toString(),
        lon.toString(),
      );

      if (versao !== versaoCarga.current) return;

      setOcorrencias(dadosOcorrencias);
    } catch (error: unknown) {
      if (versao !== versaoCarga.current) return;

      setErroCarga(tratarErroApi(error).message);
    } finally {
      if (versao === versaoCarga.current) {
        setCarregando(false);
      }
    }
  }, []);

  // Atualiza a localização e as ocorrências sempre
  // que o usuário entra ou retorna para esta tela.
  useFocusEffect(
    useCallback(() => {
      void carregarMapaEOcorrenciasProximas();

      return () => {
        versaoCarga.current++;
        versaoFoco.current++;
      };
    }, [carregarMapaEOcorrenciasProximas]),
  );

  // Configuração das notificações.
  useEffect(() => {
    pedirPermissaoParaNotificar().catch((error: unknown) => {
      console.warn(
        "Não foi possível configurar as notificações:",
        tratarErroApi(error).message,
      );
    });

    const unsubscribe = observarAtualizacaoToken();

    return () => unsubscribe();
  }, []);

  const formatarStatus = (status?: string) => {
    switch (status?.toUpperCase()) {
      case "PENDENTE":
        return "Pendente";

      case "EM_ANDAMENTO":
        return "Em andamento";

      case "CONCLUIDO":
      case "CONCLUIDA":
        return "Concluída";

      case "ARQUIVADO":
      case "ARQUIVADA":
        return "Arquivada";

      default:
        return status || "Não informado";
    }
  };

  const coordenadasValidas = (latitude: unknown, longitude: unknown) => {
    if (
      latitude === null ||
      latitude === undefined ||
      longitude === null ||
      longitude === undefined ||
      String(latitude).trim() === "" ||
      String(longitude).trim() === ""
    ) {
      return false;
    }

    const lat = Number(latitude);
    const lon = Number(longitude);

    return (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    );
  };

  // Lê a role no momento de abrir os detalhes, sem usar await
  // diretamente no corpo do componente.
  const abrirDetalhesOcorrencia = async (id?: string) => {
    if (!id || abrindoDetalhes.current) return;

    abrindoDetalhes.current = true;
    const versao = versaoFoco.current;

    try {
      const storedRole = await AsyncStorage.getItem("@avisa_ai_role");

      if (versao !== versaoFoco.current) return;

      if (storedRole === "ADMIN") {
        router.push({
          pathname: "/detalhes-ocorrencia-admin" as any,
          params: { id },
        });
      } else {
        router.push({
          pathname: "/detalhes-ocorrencia" as any,
          params: { id },
        });
      }
    } catch (error: unknown) {
      if (versao !== versaoFoco.current) return;

      setFeedback({
        tipo: "erro",
        titulo: "Não foi possível abrir a ocorrência",
        mensagem: tratarErroApi(error).message,
      });
    } finally {
      abrindoDetalhes.current = false;
    }
  };

  const abrirRegistro = () => {
    if (!localizacaoPermitida || !regiaoAtual) {
      setFeedback({
        tipo: "aviso",
        titulo: "Localização indisponível",
        mensagem:
          "Não foi possível obter sua localização atual. Na tela de registro, você poderá tentar novamente ou selecionar manualmente o local da ocorrência.",
      });

      return;
    }

    router.push("/registrar-ocorrencia" as any);
  };

  const fecharFeedback = () => {
    const continuar = feedback?.tipo === "aviso";

    setFeedback(null);

    if (continuar) {
      router.push("/registrar-ocorrencia" as any);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ModalFeedback
        visivel={feedback !== null}
        tipo={feedback?.tipo ?? "erro"}
        titulo={feedback?.titulo}
        mensagem={feedback?.mensagem ?? ""}
        textoBotao={feedback?.tipo === "aviso" ? "Continuar" : "Entendido"}
        aoFechar={fecharFeedback}
      />

      <View style={styles.conteudoMapa}>
        {regiaoAtual ? (
          <MapView
            ref={mapaRef}
            provider={PROVIDER_GOOGLE}
            style={styles.mapa}
            initialRegion={regiaoAtual}
            showsUserLocation={localizacaoPermitida}
            showsMyLocationButton={localizacaoPermitida}
          >
            {ocorrencias.map((item, index) => {
              const latitude = item.localizacao?.latitude;
              const longitude = item.localizacao?.longitude;

              if (!coordenadasValidas(latitude, longitude)) {
                return null;
              }

              return (
                <Marker
                  key={item.codigoString || index}
                  coordinate={{
                    latitude: Number(latitude),
                    longitude: Number(longitude),
                  }}
                  title={item.categoriaNome || "Ocorrência"}
                  description={`Status: ${formatarStatus(
                    item.statusOcorrencia,
                  )}`}
                  onCalloutPress={() => {
                    void abrirDetalhesOcorrencia(item.codigoString);
                  }}
                />
              );
            })}
          </MapView>
        ) : (
          <View
            style={[styles.mapa, { backgroundColor: colors.secundarioFundo }]}
          />
        )}

        {/* CARREGAMENTO INICIAL */}

        {carregando && !regiaoAtual && (
          <View style={styles.estadoMapa}>
            <ActivityIndicator size="large" color={colors.primario} />

            <Text
              style={[styles.mensagemMapa, { color: colors.textoPrincipal }]}
            >
              Obtendo sua localização atual...
            </Text>
          </View>
        )}

        {/* ATUALIZAÇÃO DAS OCORRÊNCIAS */}

        {carregando && regiaoAtual && (
          <View
            style={[
              styles.avisoCarregamento,
              {
                backgroundColor: colors.superficie,
                borderColor: colors.borda,
              },
            ]}
          >
            <ActivityIndicator size="small" color={colors.primario} />

            <Text style={[styles.textoAviso, { color: colors.textoPrincipal }]}>
              Atualizando ocorrências...
            </Text>
          </View>
        )}

        {/* ERRO DE LOCALIZAÇÃO OU API */}

        {!carregando && !!erroCarga && (
          <View
            style={[
              regiaoAtual ? styles.avisoErro : styles.estadoMapa,
              regiaoAtual && {
                backgroundColor: colors.superficie,
                borderColor: colors.borda,
              },
            ]}
          >
            <Text style={[styles.tituloErro, { color: colors.erro }]}>
              Não foi possível atualizar o mapa.
            </Text>

            <Text
              style={[styles.mensagemMapa, { color: colors.textoSecundario }]}
            >
              {erroCarga}
            </Text>

            <TouchableOpacity
              style={[
                styles.botaoTentarNovamente,
                { backgroundColor: colors.primario },
              ]}
              onPress={carregarMapaEOcorrenciasProximas}
            >
              <Text
                style={[
                  styles.textoBotaoRegistrar,
                  { color: colors.textoPrimario },
                ]}
              >
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.botaoRegistrar, { backgroundColor: colors.primario }]}
          onPress={abrirRegistro}
        >
          <Text
            style={[
              styles.textoBotaoRegistrar,
              { color: colors.textoPrimario },
            ]}
          >
            + Registrar Ocorrência
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.superficie,
            borderTopColor: colors.borda,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Meu perfil
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📋</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Ocorrências
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/notificacoes" as any)}
        >
          <Text style={styles.iconeFooter}>🔔</Text>

          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
            Notificações
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  conteudoMapa: {
    flex: 1,
    position: "relative",
  },
  mapa: {
    width: "100%",
    height: "100%",
  },
  botaoRegistrar: {
    position: "absolute",
    bottom: 24,
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  textoBotaoRegistrar: {
    fontWeight: "bold",
    fontSize: 15,
  },
  footer: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: {
    alignItems: "center",
  },
  iconeFooter: {
    fontSize: 18,
  },
  labelFooter: {
    fontSize: 11,
    marginTop: 2,
  },

  // Estados de carregamento e erro

  estadoMapa: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingBottom: 80,
    gap: 12,
  },
  mensagemMapa: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  tituloErro: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },
  botaoTentarNovamente: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 4,
  },
  avisoCarregamento: {
    position: "absolute",
    top: 12,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    elevation: 3,
  },
  textoAviso: {
    fontSize: 12,
    fontWeight: "500",
  },
  avisoErro: {
    position: "absolute",
    top: 12,
    left: 16,
    right: 16,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
    elevation: 3,
  },
});
