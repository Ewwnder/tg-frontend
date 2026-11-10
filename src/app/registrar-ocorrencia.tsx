import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarCategorias } from "../services/categoriaService";
import { cadastrarOcorrencia } from "../services/ocorrenciaService";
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
  const [descricao, setDescricao] = useState("");
  const [imagemUri, setImagemUri] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [obtendoLocalizacao, setObtendoLocalizacao] = useState(false);

  useEffect(() => {
    carregarCategorias();
  }, []);

  const carregarCategorias = async () => {
    try {
      const dados = await listarCategorias();
      const ativas = dados.filter((cat: any) => cat.status !== false);
      setCategorias(ativas);
    } catch (error: any) {
      console.log("Erro ao carregar categorias:", error.message);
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

      const lat = localizacao.coords.latitude;
      const lon = localizacao.coords.longitude;

      setLatitude(lat.toString());
      setLongitude(lon.toString());

      const enderecos = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });

      if (enderecos && enderecos.length > 0) {
        const endereco = enderecos[0];
        if (endereco.street) setLogradouro(endereco.street);
        if (endereco.district || endereco.subregion) setBairro(endereco.district || endereco.subregion || "");
        if (endereco.city) setCidade(endereco.city);
        if (endereco.region) setEstado(endereco.region);
      }

      alert("Localização obtida com sucesso!");
    } catch (error: any) {
      alert("Não foi possível obter a localização atual.");
      console.log(error);
    } finally {
      setObtendoLocalizacao(false);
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>➕ Registrar Ocorrência</Text>

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Categoria:</Text>

        <TouchableOpacity
          style={[styles.inputSeletor, { backgroundColor: colors.superficie, borderColor: colors.borda }]}
          onPress={() => setMostrarListaCategorias(!mostrarListaCategorias)}
        >
          <Text
            style={{
              color: categoriaSelecionadaNome ? colors.textoPrincipal : colors.textoSecundario,
              fontSize: 14,
            }}
          >
            {categoriaSelecionadaNome || "Selecione a categoria"}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textoSecundario }}>▼</Text>
        </TouchableOpacity>

        {mostrarListaCategorias && (
          <View style={[styles.containerDropdown, { backgroundColor: colors.superficie, borderColor: colors.borda }]}>
            {categorias.length === 0 ? (
              <Text style={{ padding: 10, color: colors.textoSecundario, fontSize: 13 }}>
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
          style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]}
          placeholder="Descreva o problema"
          placeholderTextColor={colors.textoSecundario}
          value={descricao}
          onChangeText={setDescricao}
        />

        <TouchableOpacity 
          style={[styles.botaoLocalizacao, { backgroundColor: colors.secundarioFundo }, obtendoLocalizacao && { opacity: 0.7 }]}
          onPress={obterLocalizacaoAtual}
          disabled={obtendoLocalizacao}
        >
          <Text style={[styles.textoBotaoLocalizacao, { color: colors.secundarioTexto }]}>
            {obtendoLocalizacao ? "Obtendo localização..." : "Usar Localização Atual"}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Latitude:</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]}
          value={latitude}
          onChangeText={setLatitude}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Longitude:</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]}
          value={longitude}
          onChangeText={setLongitude}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Logradouro:</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.superficie, color: colors.textoPrincipal, borderColor: colors.borda }]}
          value={logradouro}
          onChangeText={setLogradouro}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>Foto:</Text>
        <TouchableOpacity style={[styles.boxFoto, { backgroundColor: colors.superficie, borderColor: colors.borda }]} onPress={tirarFoto}>
          {imagemUri ? (
            <Image source={{ uri: imagemUri }} style={styles.imagemPreview} />
          ) : (
            <>
              <Text style={styles.iconeSeta}>⬆️</Text>
              <Text style={[styles.textoFoto, { color: colors.textoPrincipal }]}>Tirar foto ou enviar</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botaoEnviar, { backgroundColor: colors.primario }, carregando && { opacity: 0.7 }]}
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
  container: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 30,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 6,
  },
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
  itemDropdown: {
    padding: 12,
    borderBottomWidth: 1,
  },
  botaoLocalizacao: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 14,
  },
  textoBotaoLocalizacao: {
    fontSize: 14,
    fontWeight: "bold",
  },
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
  iconeSeta: {
    fontSize: 28,
    marginBottom: 4,
  },
  textoFoto: {
    fontWeight: "bold",
  },
  imagemPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  botaoEnviar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoEnviar: {
    fontSize: 16,
    fontWeight: "bold",
  },
});