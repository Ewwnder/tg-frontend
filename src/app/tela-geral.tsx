import HeaderComLogout from "@/components/HeaderComLogout";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import {
  observarAtualizacaoToken,
  pedirPermissaoParaNotificar,
} from "../services/notificationService";
import { buscarOcorrenciasProximas } from "../services/ocorrenciaService";

export default function TelaGeralScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [regiaoAtual, setRegiaoAtual] = useState({
    latitude: -23.290938,
    longitude: -47.298299,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const [ocorrencias, setOcorrencias] = useState<any[]>([]);

  useEffect(() => {
    carregarMapaEOcorrenciasProximas();
    pedirPermissaoParaNotificar().catch(console.error);

    const unsubscribe = observarAtualizacaoToken();

    return () => unsubscribe();
  }, []);

  const carregarMapaEOcorrenciasProximas = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      let lat = -23.290938;
      let lon = -47.298299;

      if (status === "granted") {
        const loc = await Location.getCurrentPositionAsync({});
        lat = loc.coords.latitude;
        lon = loc.coords.longitude;

        setRegiaoAtual({
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }

      const dadosOcorrencias = await buscarOcorrenciasProximas(
        lat.toString(),
        lon.toString(),
      );
      setOcorrencias(dadosOcorrencias);
    } catch (error: any) {
      console.log("Erro ao carregar ocorrências próximas:", error.message);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <View style={styles.conteudoMapa}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.mapa}
          region={regiaoAtual}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {ocorrencias.map((item, index) =>
            item.localizacao &&
            item.localizacao.latitude &&
            item.localizacao.longitude ? (
              <Marker
                key={item.codigoString || index}
                coordinate={{
                  latitude: Number(item.localizacao.latitude),
                  longitude: Number(item.localizacao.longitude),
                }}
                title={item.categoriaNome || "Ocorrência"}
                description={`Status: ${item.statusOcorrencia || "Pendente"}`}
              />
            ) : null,
          )}
        </MapView>

        <TouchableOpacity
          style={[styles.botaoRegistrar, { backgroundColor: colors.primario }]}
          onPress={() => router.push("/registrar-ocorrencia" as any)}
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
          { backgroundColor: colors.superficie, borderTopColor: colors.borda },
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
});
