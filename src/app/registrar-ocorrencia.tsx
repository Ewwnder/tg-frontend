import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarCategorias } from "../services/categoriaService";
import {
  cadastrarOcorrencia,
  buscarSugestoesOcorrenciasProximas,
  OcorrenciaProximasSugestaoResponse,
} from "../services/ocorrenciaService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function RegistrarOcorrenciaScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [categorias, setCategorias] = useState<any[]>([]);
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState("");
  const [categoriaSelecionadaNome, setCategoriaSelecionadaNome] = useState("");
  const [mostrarListaCategorias, setMostrarListaCategorias] = useState(false);

  const [latitude, setLatitude] = useState("-23.290938");
  const [longitude, setLongitude] = useState("-47.298299");
  const [logradouro, setLogradouro] = useState("Avenida Tiradentes");
  const [bairro, setBairro] = useState("Centro");
  const [cidade, setCidade] = useState("Itu");
  const [estado, setEstado] = useState("SP");
  const [buscaRua, setBuscaRua] = useState("");
  const [buscandoRua, setBuscandoRua] = useState(false);

  const [regiaoMapa, setRegiaoMapa] = useState({
    latitude: -23.290938,
    longitude: -47.298299,
    latitudeDelta: 0.008,
    longitudeDelta: 0.008,
  });

  const [descricao, setDescricao] = useState("");
  const [imagemUri, setImagemUri] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [obtendoLocalizacao, setObtendoLocalizacao] = useState(false);

  const [sugestoesProximas, setSugestoesProximas] = useState<
    OcorrenciaProximasSugestaoResponse[]
  >([]);
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false);

  useEffect(() => {
    carregarCategorias();
  }, []);

  useEffect(() => {
    const latNum = parseFloat(latitude);
    const lonNum = parseFloat(longitude);
    if (!categoriaSelecionadaId || Number.isNaN(latNum) || Number.isNaN(lonNum)) {
      setSugestoesProximas([]);
      return;
    }

    let ativo = true;
    const timer = setTimeout(async () => {
      setCarregandoSugestoes(true);
      try {
        const lista = await buscarSugestoesOcorrenciasProximas({
          categoriaId: categoriaSelecionadaId,
          latitude: latNum,
          longitude: lonNum,
        });
        if (ativo) {
          setSugestoesProximas(lista);
        }
      } catch {
        if (ativo) {
          setSugestoesProximas([]);
        }
      } finally {
        if (ativo) {
          setCarregandoSugestoes(false);
        }
      }
    }, 450);

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [categoriaSelecionadaId, latitude, longitude]);

  const carregarCategorias = async () => {
    try {
      const dados = await listarCategorias();
      const ativas = dados.filter((cat: any) => cat.status !== false);
      setCategorias(ativas);
    } catch (error: any) {
      console.log("Erro ao carregar categorias:", error.message);
    }
  };

  const atualizarCoordenadasEBuscaReversa = async (
    lat: number,
    lon: number,
    centralizarMapa = true,
  ) => {
    setLatitude(lat.toString());
    setLongitude(lon.toString());

    if (centralizarMapa) {
      setRegiaoMapa((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lon,
      }));
    }

    try {
      const enderecos = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });

      if (enderecos && enderecos.length > 0) {
        const endereco = enderecos[0];
        if (endereco.street) setLogradouro(endereco.street);
        if (endereco.district || endereco.subregion) {
          setBairro(endereco.district || endereco.subregion || "");
        }
        if (endereco.city) setCidade(endereco.city);
        if (endereco.region) setEstado(endereco.region);
      }
    } catch (e) {
      console.log("Erro no reverseGeocode:", e);
    }
  };

  const obterLocalizacaoAtual = async () => {
    setObtendoLocalizacao(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        alert("Precisamos de permissão para acessar a sua localização!");
        setObtendoLocalizacao(false);
        return;
      }

      const localizacao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      await atualizarCoordenadasEBuscaReversa(
        localizacao.coords.latitude,
        localizacao.coords.longitude,
        true,
      );

      alert("Localização obtida com sucesso!");
    } catch (error: any) {
      alert("Não foi possível obter a localização atual.");
      console.log(error);
    } finally {
      setObtendoLocalizacao(false);
    }
  };

  const buscarEnderecoNoMapa = async () => {
    const consulta = buscaRua.trim();
    if (!consulta) {
      alert("Digite o nome da rua ou endereço para buscar.");
      return;
    }

    setBuscandoRua(true);
    try {
      const termoCompleto = consulta.toLowerCase().includes("itu")
        ? consulta
        : `${consulta}, Itu, SP, Brasil`;

      const resultados = await Location.geocodeAsync(termoCompleto);
      if (!resultados || resultados.length === 0) {
        alert("Não encontramos esse endereço no mapa.");
        return;
      }

      const primeiro = resultados[0];
      setLogradouro(consulta);
      await atualizarCoordenadasEBuscaReversa(
        primeiro.latitude,
        primeiro.longitude,
        true,
      );
    } catch {
      alert("Erro ao buscar endereço no mapa.");
    } finally {
      setBuscandoRua(false);
    }
  };

  const tirarFoto = async () => {
    const permissaoCamera = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissaoCamera.granted) {
      alert("Precisamos de permissão para acessar a câmera!");
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagemUri(resultado.assets[0].uri);
    }
  };

  const handleEnviar = async () => {
    if (!categoriaSelecionadaId || !descricao) {
      alert("Selecione uma categoria e preencha a descrição.");
      return;
    }

    setCarregando(true);
    try {
      await cadastrarOcorrencia({
        categoriaId: categoriaSelecionadaId,
        categoriaNome: categoriaSelecionadaNome,
        descricao,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        logradouro,
        bairro,
        cidade,
        estado,
        fotoUri: imagemUri || undefined,
      });

      alert("Ocorrência registrada com sucesso!");
      router.back();
    } catch (error: any) {
      alert(error.message || "Erro ao registrar ocorrência.");
    } finally {
      setCarregando(false);
    }
  };

  const latMarcador = Number.isNaN(parseFloat(latitude))
    ? -23.290938
    : parseFloat(latitude);
  const lonMarcador = Number.isNaN(parseFloat(longitude))
    ? -47.298299
    : parseFloat(longitude);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          ➕ Registrar Ocorrência
        </Text>

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Categoria:</Text>

        <TouchableOpacity
          style={[
            styles.inputSeletor,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
          onPress={() => setMostrarListaCategorias(!mostrarListaCategorias)}
        >
          <Text
            style={{
              color: categoriaSelecionadaNome
                ? colors.textoPrincipal
                : colors.textoSecundario,
              fontSize: 14,
            }}
          >
            {categoriaSelecionadaNome || "Selecione a categoria"}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textoSecundario }}>▼</Text>
        </TouchableOpacity>

        {mostrarListaCategorias && (
          <View
            style={[
              styles.containerDropdown,
              { backgroundColor: colors.superficie, borderColor: colors.borda },
            ]}
          >
            {categorias.length === 0 ? (
              <Text
                style={{
                  padding: 10,
                  color: colors.textoSecundario,
                  fontSize: 13,
                }}
              >
                Nenhuma categoria disponível
              </Text>
            ) : (
              categorias.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.itemDropdown, { borderBottomColor: colors.borda }]}
                  onPress={() => {
                    setCategoriaSelecionadaId(cat.id);
                    setCategoriaSelecionadaNome(cat.nome);
                    setMostrarListaCategorias(false);
                  }}
                >
                  <Text style={{ fontSize: 14, color: colors.textoPrincipal }}>
                    {cat.nome}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Descrição:</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.superficie,
              color: colors.textoPrincipal,
              borderColor: colors.borda,
            },
          ]}
          placeholder="Descreva o problema"
          placeholderTextColor={colors.textoSecundario}
          value={descricao}
          onChangeText={setDescricao}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Buscar rua ou ajustar pino no mapa:
        </Text>
        <View style={styles.linhaBusca}>
          <TextInput
            style={[
              styles.inputBusca,
              {
                backgroundColor: colors.superficie,
                color: colors.textoPrincipal,
                borderColor: colors.borda,
              },
            ]}
            placeholder="Ex.: Rua Santa Rita, 120"
            placeholderTextColor={colors.textoSecundario}
            value={buscaRua}
            onChangeText={setBuscaRua}
          />
          <TouchableOpacity
            style={[styles.botaoBuscar, { backgroundColor: colors.primario }]}
            onPress={buscarEnderecoNoMapa}
            disabled={buscandoRua}
          >
            <Text style={[styles.textoBotaoBuscar, { color: colors.textoPrimario }]}>
              {buscandoRua ? "..." : "Buscar"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.mapaWrapper, { borderColor: colors.borda }]}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.mapa}
            region={regiaoMapa}
            onPress={(e) =>
              atualizarCoordenadasEBuscaReversa(
                e.nativeEvent.coordinate.latitude,
                e.nativeEvent.coordinate.longitude,
                false,
              )
            }
          >
            <Marker
              coordinate={{ latitude: latMarcador, longitude: lonMarcador }}
              draggable
              onDragEnd={(e) =>
                atualizarCoordenadasEBuscaReversa(
                  e.nativeEvent.coordinate.latitude,
                  e.nativeEvent.coordinate.longitude,
                  false,
                )
              }
            />
          </MapView>
        </View>

        <TouchableOpacity
          style={[
            styles.botaoLocalizacao,
            { backgroundColor: colors.secundarioFundo },
            obtendoLocalizacao && { opacity: 0.7 },
          ]}
          onPress={obterLocalizacaoAtual}
          disabled={obtendoLocalizacao}
        >
          <Text
            style={[
              styles.textoBotaoLocalizacao,
              { color: colors.secundarioTexto },
            ]}
          >
            {obtendoLocalizacao
              ? "Obtendo localização..."
              : "Usar Localização Atual"}
          </Text>
        </TouchableOpacity>

        {carregandoSugestoes ? (
          <View style={styles.caixaSugestoes}>
            <ActivityIndicator size="small" color={colors.primario} />
            <Text style={{ color: colors.textoSecundario, fontSize: 12 }}>
              Verificando ocorrências próximas...
            </Text>
          </View>
        ) : (
          sugestoesProximas.length > 0 && (
            <View
              style={[
                styles.caixaSugestoes,
                {
                  backgroundColor: colors.superficie,
                  borderColor: colors.borda,
                },
              ]}
            >
              <Text style={[styles.tituloSugestoes, { color: colors.textoPrincipal }]}>
                ⚠️ Ocorrências próximas já registradas ({sugestoesProximas.length}):
              </Text>
              {sugestoesProximas.map((sug) => (
                <TouchableOpacity
                  key={sug.id}
                  style={[styles.itemSugestao, { borderBottomColor: colors.borda }]}
                  onPress={() =>
                    router.push({
                      pathname: "/detalhes-ocorrencia" as any,
                      params: { id: sug.id },
                    })
                  }
                >
                  <Text style={[styles.sugestaoTopo, { color: colors.textoPrincipal }]}>
                    {sug.categoriaNome} • {sug.distancia} • {sug.status}
                  </Text>
                  <Text style={[styles.sugestaoEndereco, { color: colors.textoSecundario }]}>
                    {sug.enderecoCompleto}
                  </Text>
                  <Text
                    style={[styles.sugestaoDescricao, { color: colors.textoSecundario }]}
                    numberOfLines={2}
                  >
                    {sug.descricao}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )
        )}

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Latitude:</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.superficie,
              color: colors.textoPrincipal,
              borderColor: colors.borda,
            },
          ]}
          value={latitude}
          onChangeText={setLatitude}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Longitude:</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.superficie,
              color: colors.textoPrincipal,
              borderColor: colors.borda,
            },
          ]}
          value={longitude}
          onChangeText={setLongitude}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Logradouro:</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.superficie,
              color: colors.textoPrincipal,
              borderColor: colors.borda,
            },
          ]}
          value={logradouro}
          onChangeText={setLogradouro}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Foto (opcional):
        </Text>
        <TouchableOpacity
          style={[
            styles.boxFoto,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
          onPress={tirarFoto}
        >
          {imagemUri ? (
            <Image source={{ uri: imagemUri }} style={styles.imagemPreview} />
          ) : (
            <>
              <Text style={styles.iconeSeta}>⬆️</Text>
              <Text style={[styles.textoFoto, { color: colors.textoPrincipal }]}>
                Tirar foto ou enviar (opcional)
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoEnviar,
            { backgroundColor: colors.primario },
            carregando && { opacity: 0.7 },
          ]}
          disabled={carregando}
          onPress={handleEnviar}
        >
          <Text style={[styles.textoEnviar, { color: colors.textoPrimario }]}>
            {carregando ? "Enviando..." : "Enviar Ocorrência"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 30 },
  tituloSecao: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "bold", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    fontSize: 14,
  },
  inputSeletor: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  containerDropdown: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 14,
    marginTop: -10,
    overflow: "hidden",
  },
  itemDropdown: { padding: 12, borderBottomWidth: 1 },
  linhaBusca: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  inputBusca: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  botaoBuscar: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
  },
  textoBotaoBuscar: { fontWeight: "bold", fontSize: 13 },
  mapaWrapper: {
    height: 190,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 12,
  },
  mapa: { width: "100%", height: "100%" },
  botaoLocalizacao: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 14,
  },
  textoBotaoLocalizacao: { fontSize: 14, fontWeight: "bold" },
  caixaSugestoes: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    gap: 8,
  },
  tituloSugestoes: { fontWeight: "bold", fontSize: 13 },
  itemSugestao: { paddingVertical: 8, borderBottomWidth: 1, gap: 2 },
  sugestaoTopo: { fontWeight: "bold", fontSize: 12 },
  sugestaoEndereco: { fontSize: 12 },
  sugestaoDescricao: { fontSize: 12 },
  boxFoto: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 8,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden",
  },
  iconeSeta: { fontSize: 28, marginBottom: 4 },
  textoFoto: { fontWeight: "bold" },
  imagemPreview: { width: "100%", height: "100%", resizeMode: "cover" },
  botaoEnviar: { borderRadius: 8, paddingVertical: 14, alignItems: "center" },
  textoEnviar: { fontSize: 16, fontWeight: "bold" },
});