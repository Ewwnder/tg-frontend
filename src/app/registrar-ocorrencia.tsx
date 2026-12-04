import HeaderComLogout from "@/components/HeaderComLogout";
import ModalFeedback, { type TipoFeedback } from "@/components/ModalFeedback";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { apiFetch, tratarErroApi } from "../services/api";
import { listarCategorias } from "../services/categoriaService";
import { buscarEnderecoPorCoordenadas } from "../services/enderecoService";
import {
  buscarSugestoesOcorrenciasProximas,
  cadastrarOcorrencia,
  OcorrenciaProximasSugestaoResponse,
} from "../services/ocorrenciaService";

type SugestaoEndereco = {
  placeId: string;
  texto: string;
  principal: string;
  secundario: string;
};
type DetalhesEndereco = {
  latitude: number;
  longitude: number;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
};

export default function RegistrarOcorrenciaScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [categorias, setCategorias] = useState<{ id: string; nome: string }[]>(
    [],
  );
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState("");
  const [categoriaSelecionadaNome, setCategoriaSelecionadaNome] = useState("");
  const [mostrarListaCategorias, setMostrarListaCategorias] = useState(false);

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [buscaRua, setBuscaRua] = useState("");
  const [buscandoRua, setBuscandoRua] = useState(false);
  const [sugestoesRua, setSugestoesRua] = useState<SugestaoEndereco[]>([]);
  const [consultandoRuas, setConsultandoRuas] = useState(false);
  const [erroBuscaRua, setErroBuscaRua] = useState("");
  const [buscaAtiva, setBuscaAtiva] = useState(false);
  const versaoBuscaRua = useRef(0);
  const sessaoBusca = useRef("");
  const mapaRef = useRef<MapView>(null);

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
  const [localizacaoInicial, setLocalizacaoInicial] = useState(true);

  const [sugestoesProximas, setSugestoesProximas] = useState<
    OcorrenciaProximasSugestaoResponse[]
  >([]);
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false);

  const [feedback, setFeedback] = useState<{
    tipo: TipoFeedback;
    mensagem: string;
  } | null>(null);
  const [erroCategorias, setErroCategorias] = useState("");
  const [carregandoCategorias, setCarregandoCategorias] = useState(true);
  const [erroSugestoes, setErroSugestoes] = useState("");
  const [erroEndereco, setErroEndereco] = useState("");
  const [consultandoEndereco, setConsultandoEndereco] = useState(false);
  const [escolherFoto, setEscolherFoto] = useState(false);
  const [selecionandoFoto, setSelecionandoFoto] = useState(false);
  const [validar, setValidar] = useState(false);
  const envio = useRef(false);
  const abrindoDetalhes = useRef(false);
  const operacaoLocal = useRef(false);
  const versaoEndereco = useRef(0);
  const fotoEmAndamento = useRef(false);
  const coordenadasValidas =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Math.abs(Number(latitude)) <= 90 &&
    Math.abs(Number(longitude)) <= 180;
  const bloqueado =
    localizacaoInicial ||
    carregando ||
    buscandoRua ||
    obtendoLocalizacao ||
    consultandoEndereco ||
    selecionandoFoto;
  const avisar = (mensagem: string, tipo: TipoFeedback = "erro") =>
    setFeedback({ tipo, mensagem });

  useEffect(() => {
    carregarCategorias();
  }, []);

  useEffect(() => {
    const latNum = Number(latitude);
    const lonNum = Number(longitude);
    setErroSugestoes("");
    setSugestoesProximas([]);
    setCarregandoSugestoes(false);
    if (!categoriaSelecionadaId || !coordenadasValidas) {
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
      } catch (error: unknown) {
        if (ativo) {
          setErroSugestoes(tratarErroApi(error).message);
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
  }, [categoriaSelecionadaId, latitude, longitude, coordenadasValidas]);

  const abrirDetalhesOcorrencia = async (id: string) => {
    if (!id || abrindoDetalhes.current || envio.current) return;

    abrindoDetalhes.current = true;

    try {
      const storedRole = await AsyncStorage.getItem("@avisa_ai_role");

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
      avisar(tratarErroApi(error).message);
    } finally {
      abrindoDetalhes.current = false;
    }
  };

  const carregarCategorias = async () => {
    setCarregandoCategorias(true);
    setErroCategorias("");
    try {
      const dados = await listarCategorias();
      setCategorias(dados.filter((cat) => cat.status === true));
    } catch (error: unknown) {
      setErroCategorias(tratarErroApi(error).message);
    } finally {
      setCarregandoCategorias(false);
    }
  };

  const atualizarCoordenadasEBuscaReversa = async (
    lat: number,
    lon: number,
    centralizarMapa = true,
    enderecoInicial?: Partial<DetalhesEndereco>,
  ) => {
    if (envio.current) return;
    const versao = ++versaoEndereco.current;

    setLatitude(String(lat));
    setLongitude(String(lon));

    // Preserva os dados do endereço selecionado, quando existirem.
    setLogradouro(enderecoInicial?.logradouro?.trim() || "");
    setBairro(enderecoInicial?.bairro?.trim() || "");
    setCidade(enderecoInicial?.cidade?.trim() || "");
    setEstado(enderecoInicial?.estado?.trim() || "");
    setErroEndereco("");
    setConsultandoEndereco(true);

    if (centralizarMapa) {
      const regiao = {
        latitude: lat,
        longitude: lon,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      };
      setRegiaoMapa(regiao);
      mapaRef.current?.animateToRegion(regiao, 450);
    }

    // Mostra o mapa assim que as coordenadas estão disponíveis.
    setLocalizacaoInicial(false);

    try {
      // O service tenta a geocodificação nativa e usa o Geoapify
      // via back-end para complementar os campos faltantes.
      const endereco = await buscarEnderecoPorCoordenadas(
        lat,
        lon,
        enderecoInicial,
      );

      // Não permite que uma resposta antiga sobrescreva a mais recente.
      if (versao !== versaoEndereco.current) return;

      const logradouroEncontrado = endereco.logradouro?.trim() || "";
      const bairroEncontrado = endereco.bairro?.trim() || "";
      const cidadeEncontrada = endereco.cidade?.trim() || "";
      const estadoEncontrado = endereco.estado?.trim() || "";

      setLogradouro(logradouroEncontrado);
      setBairro(bairroEncontrado);
      setCidade(cidadeEncontrada);
      setEstado(estadoEncontrado);

      setErroEndereco(
        !logradouroEncontrado || !bairroEncontrado ||
        !cidadeEncontrada || !estadoEncontrado
          ? "Confira e complete os dados do endereço."
          : "",
      );
    } catch (error: unknown) {
      if (versao === versaoEndereco.current) {
        setErroEndereco(
          "Não foi possível identificar o endereço. Confira e complete os campos manualmente.",
        );
      }
    } finally {
      if (versao === versaoEndereco.current) setConsultandoEndereco(false);
    }
  };

  const obterLocalizacaoAtual = async (usarCache = false) => {
    if (operacaoLocal.current || envio.current) return;
    operacaoLocal.current = true;
    setObtendoLocalizacao(true);
    try {
      const permissao = await Location.requestForegroundPermissionsAsync();
      if (!permissao.granted) {
        avisar(
          "Precisamos de permissão para acessar sua localização.",
          "aviso",
        );
        return;
      }

      // Na abertura, aceita somente uma localização recente e precisa.
      // O botão de localização atual sempre solicita uma nova leitura.
      const localizacaoEmCache = usarCache
        ? await Location.getLastKnownPositionAsync({
            maxAge: 15000,
            requiredAccuracy: 20,
          }).catch(() => null)
        : null;

      const localizacao =
        localizacaoEmCache ??
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }));

      await atualizarCoordenadasEBuscaReversa(
        localizacao.coords.latitude,
        localizacao.coords.longitude,
      );
    } catch {
      avisar("Não foi possível obter a localização atual.");
    } finally {
      operacaoLocal.current = false;
      setObtendoLocalizacao(false);
    }
  };

  // Na abertura, reutiliza a última localização quando ela for adequada.
  useEffect(() => {
    if (operacaoLocal.current) return;
    void obterLocalizacaoAtual(true).finally(() => setLocalizacaoInicial(false));
    // Executar apenas na montagem, sem sobrescrever ajustes manuais posteriores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fecharSugestoesRua = () => {
    versaoBuscaRua.current++;
    setBuscaAtiva(false);
    setSugestoesRua([]);
    setConsultandoRuas(false);
    setErroBuscaRua("");
    sessaoBusca.current = "";
  };

  const alterarBuscaRua = (texto: string) => {
    versaoBuscaRua.current++;
    setBuscaRua(texto);
    setSugestoesRua([]);
    setErroBuscaRua("");
    setBuscaAtiva(true);
    setConsultandoRuas(texto.trim().length >= 3);
    if (!texto.trim()) sessaoBusca.current = "";
  };

  useEffect(() => {
    if (!buscaAtiva || buscaRua.trim().length < 3 || bloqueado) {
      setConsultandoRuas(false);
      return;
    }
    const versao = ++versaoBuscaRua.current;
    let ativo = true;
    const timer = setTimeout(async () => {
      try {
        // Token mantido apenas para compatibilidade com o endpoint.
        const resposta = await apiFetch("/enderecos/autocomplete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            texto: buscaRua.trim(),
            sessao: sessaoBusca.current,
          }),
        });
        const dados: { sessao: string; sugestoes: SugestaoEndereco[] } =
          await resposta.json();
        if (!ativo || versao !== versaoBuscaRua.current) return;
        sessaoBusca.current = dados.sessao;
        setSugestoesRua(dados.sugestoes);
      } catch (error: unknown) {
        if (ativo && versao === versaoBuscaRua.current)
          setErroBuscaRua(tratarErroApi(error).message);
      } finally {
        if (ativo && versao === versaoBuscaRua.current)
          setConsultandoRuas(false);
      }
    }, 650);
    setConsultandoRuas(true);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [buscaRua, buscaAtiva, bloqueado]);

  const selecionarEndereco = async (sugestao: SugestaoEndereco) => {
    if (operacaoLocal.current || envio.current) return;
    operacaoLocal.current = true;
    const sessao = sessaoBusca.current;
    fecharSugestoesRua();
    setBuscandoRua(true);
    Keyboard.dismiss();
    try {
      const resposta = await apiFetch("/enderecos/detalhes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placeId: sugestao.placeId, sessao }),
      });
      const dados: DetalhesEndereco = await resposta.json();
      if (
        !Number.isFinite(dados.latitude) ||
        !Number.isFinite(dados.longitude) ||
        Math.abs(dados.latitude) > 90 ||
        Math.abs(dados.longitude) > 180
      ) {
        throw new Error("Endereço sem coordenadas válidas.");
      }

      setBuscaRua(sugestao.texto);

      // Mantém os dados do endereço escolhido e complementa TODOS
      // os campos ausentes através do mesmo service de geocodificação.
      await atualizarCoordenadasEBuscaReversa(
        dados.latitude,
        dados.longitude,
        true,
        dados,
      );
    } catch (error: unknown) {
      avisar(
        error instanceof Error ? error.message : tratarErroApi(error).message,
      );
    } finally {
      operacaoLocal.current = false;
      setBuscandoRua(false);
    }
  };

  const selecionarFoto = async (origem: "camera" | "galeria") => {
    if (fotoEmAndamento.current || envio.current) return;
    fotoEmAndamento.current = true;
    setEscolherFoto(false);
    setSelecionandoFoto(true);
    try {
      const permissao =
        origem === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissao.granted) {
        avisar(
          "Permita o acesso à " +
            (origem === "camera" ? "câmera." : "galeria."),
          "aviso",
        );
        return;
      }
      const opcoes: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      };
      const resultado =
        origem === "camera"
          ? await ImagePicker.launchCameraAsync(opcoes)
          : await ImagePicker.launchImageLibraryAsync(opcoes);
      if (!resultado.canceled && resultado.assets[0])
        setImagemUri(resultado.assets[0].uri);
    } catch {
      avisar("Não foi possível selecionar a foto.");
    } finally {
      fotoEmAndamento.current = false;
      setSelecionandoFoto(false);
    }
  };

  const handleEnviar = async () => {
    if (envio.current || bloqueado || feedback) return;
    if (buscaAtiva && buscaRua.trim()) {
      avisar(
        "Selecione um endereço da lista ou limpe a busca para utilizar a localização marcada no mapa.",
        "aviso",
      );
      return;
    }
    setValidar(true);
    if (
      !categoriaSelecionadaId ||
      !descricao.trim() ||
      !coordenadasValidas ||
      !logradouro.trim() ||
      !bairro.trim() ||
      !cidade.trim() ||
      !estado.trim()
    )
      return;
    envio.current = true;
    setCarregando(true);
    Keyboard.dismiss();
    try {
      await cadastrarOcorrencia({
        categoriaId: categoriaSelecionadaId,
        categoriaNome: categoriaSelecionadaNome,
        descricao: descricao.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        logradouro: logradouro.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        estado: estado.trim(),
        fotoUri: imagemUri || undefined,
      });
      avisar("Ocorrência registrada com sucesso!", "sucesso");
    } catch (error: unknown) {
      avisar(tratarErroApi(error).message);
    } finally {
      envio.current = false;
      setCarregando(false);
    }
  };

  const erroCampo = (mensagem: string) => (
    <Text style={{ color: colors.erro, fontSize: 12, marginBottom: 10 }}>
      {mensagem}
    </Text>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />
      <ModalFeedback
        visivel={!!feedback}
        tipo={feedback?.tipo ?? "erro"}
        mensagem={feedback?.mensagem ?? ""}
        aoFechar={() => {
          const sucesso = feedback?.tipo === "sucesso";
          setFeedback(null);
          if (sucesso) router.back();
        }}
      />
      <Modal
        visible={escolherFoto}
        transparent
        animationType="fade"
        onRequestClose={() => setEscolherFoto(false)}
      >
        <View style={styles.overlayFoto}>
          <View
            style={[styles.modalFoto, { backgroundColor: colors.superficie }]}
          >
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              Selecionar foto
            </Text>
            <TouchableOpacity
              style={styles.opcaoFoto}
              onPress={() => selecionarFoto("camera")}
            >
              <Text style={{ color: colors.textoPrincipal }}>Tirar foto</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.opcaoFoto}
              onPress={() => selecionarFoto("galeria")}
            >
              <Text style={{ color: colors.textoPrincipal }}>
                Escolher da galeria
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.opcaoFoto}
              onPress={() => setEscolherFoto(false)}
            >
              <Text style={{ color: colors.textoSecundario }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>
          ➕ Registrar Ocorrência
        </Text>

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Categoria:
        </Text>

        <TouchableOpacity
          style={[
            styles.inputSeletor,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
          disabled={bloqueado || carregandoCategorias}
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

        {carregandoCategorias && <ActivityIndicator color={colors.primario} />}
        {!!erroCategorias && (
          <>
            {erroCampo(erroCategorias)}
            <TouchableOpacity onPress={carregarCategorias}>
              <Text style={{ color: colors.primario, marginBottom: 12 }}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </>
        )}
        {validar &&
          !categoriaSelecionadaId &&
          erroCampo("Selecione uma categoria.")}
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
                  disabled={bloqueado}
                  style={[
                    styles.itemDropdown,
                    { borderBottomColor: colors.borda },
                  ]}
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

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Descrição:
        </Text>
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
          editable={!carregando}
        />

        {validar && !descricao.trim() && erroCampo("Informe a descrição.")}
        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Buscar rua ou ajustar pino no mapa:
        </Text>
        <View
          style={[
            styles.buscaAutocomplete,
            { borderColor: colors.borda, backgroundColor: colors.superficie },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textoSecundario}
          />
          <TextInput
            style={[styles.campoAutocomplete, { color: colors.textoPrincipal }]}
            placeholder="Ex.: Rua Santa Rita, 120"
            placeholderTextColor={colors.textoSecundario}
            value={buscaRua}
            onChangeText={alterarBuscaRua}
            autoCorrect={false}
            editable={!bloqueado}
          />
          {consultandoRuas || buscandoRua ? (
            <ActivityIndicator size="small" color={colors.primario} />
          ) : (
            !!buscaRua && (
              <TouchableOpacity
                disabled={bloqueado}
                onPress={() => {
                  fecharSugestoesRua();
                  setBuscaRua("");
                }}
                accessibilityLabel="Limpar busca de endereço"
              >
                <Ionicons
                  name="close-circle-outline"
                  size={22}
                  color={colors.textoSecundario}
                />
              </TouchableOpacity>
            )
          )}
        </View>
        {buscaAtiva && buscaRua.trim().length >= 3 && !bloqueado && (
          <View
            style={[
              styles.containerDropdown,
              { backgroundColor: colors.superficie, borderColor: colors.borda },
            ]}
          >
            {consultandoRuas ? (
              <Text style={{ padding: 12, color: colors.textoSecundario }}>
                Buscando endereços...
              </Text>
            ) : erroBuscaRua ? (
              <Text style={{ padding: 12, color: colors.erro }}>
                {erroBuscaRua}
              </Text>
            ) : sugestoesRua.length === 0 ? (
              <Text style={{ padding: 12, color: colors.textoSecundario }}>
                Nenhum endereço encontrado. Ajuste a busca ou selecione no mapa.
              </Text>
            ) : (
              sugestoesRua.map((sugestao) => (
                <TouchableOpacity
                  key={sugestao.placeId}
                  style={[
                    styles.linhaEndereco,
                    { borderBottomColor: colors.borda },
                  ]}
                  onPress={() => selecionarEndereco(sugestao)}
                >
                  <Ionicons
                    name="location-outline"
                    size={22}
                    color={colors.textoSecundario}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: colors.textoPrincipal,
                      }}
                    >
                      {sugestao.principal || sugestao.texto}
                    </Text>
                    {!!sugestao.secundario && (
                      <Text
                        style={{
                          fontSize: 12,
                          color: colors.textoSecundario,
                          marginTop: 3,
                        }}
                      >
                        {sugestao.secundario}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}
            <Text
              style={{
                textAlign: "right",
                padding: 8,
                fontSize: 12,
                color: colors.textoSecundario,
              }}
            >
              Geoapify • © OpenStreetMap contributors
            </Text>
          </View>
        )}

        <View style={[styles.mapaWrapper, { borderColor: colors.borda }]}>
          {localizacaoInicial ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
                backgroundColor: colors.superficie,
              }}
            >
              <ActivityIndicator size="large" color={colors.primario} />
              <Text style={{ color: colors.textoSecundario }}>
                Obtendo localização atual...
              </Text>
            </View>
          ) : (
            <MapView
              ref={mapaRef}
              provider={PROVIDER_GOOGLE}
              style={styles.mapa}
              initialRegion={regiaoMapa}
              onPress={(e) => {
                if (bloqueado) return;
                fecharSugestoesRua();
                setBuscaRua("");
                void atualizarCoordenadasEBuscaReversa(
                  e.nativeEvent.coordinate.latitude,
                  e.nativeEvent.coordinate.longitude,
                  false,
                );
              }}
            >
              {coordenadasValidas && (
                <Marker
                  coordinate={{
                    latitude: Number(latitude),
                    longitude: Number(longitude),
                  }}
                  draggable={!bloqueado}
                  onDragEnd={(e) => {
                    if (bloqueado) return;
                    fecharSugestoesRua();
                    setBuscaRua("");
                    void atualizarCoordenadasEBuscaReversa(
                      e.nativeEvent.coordinate.latitude,
                      e.nativeEvent.coordinate.longitude,
                      false,
                    );
                  }}
                />
              )}
            </MapView>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.botaoLocalizacao,
            { backgroundColor: colors.secundarioFundo },
            obtendoLocalizacao && { opacity: 0.7 },
          ]}
          onPress={() => {
            fecharSugestoesRua();
            setBuscaRua("");
            void obterLocalizacaoAtual();
          }}
          disabled={bloqueado}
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

        {consultandoEndereco && <ActivityIndicator color={colors.primario} />}
        {!!erroEndereco && erroCampo(erroEndereco)}
        <Text
          style={{
            textAlign: "right",
            fontSize: 11,
            color: colors.textoSecundario,
            marginBottom: 8,
          }}
        >
          Endereços: Geoapify • © OpenStreetMap contributors
        </Text>
        {!!erroSugestoes &&
          erroCampo(
            "Não foi possível verificar ocorrências próximas: " + erroSugestoes,
          )}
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
              <Text
                style={[
                  styles.tituloSugestoes,
                  { color: colors.textoPrincipal },
                ]}
              >
                ⚠️ Ocorrências próximas já registradas (
                {sugestoesProximas.length}):
              </Text>
              {sugestoesProximas.map((sug) => (
                <TouchableOpacity
                  key={sug.id}
                  style={[
                    styles.itemSugestao,
                    { borderBottomColor: colors.borda },
                  ]}
                  onPress={() => {
                    void abrirDetalhesOcorrencia(sug.id);
                  }}
                >
                  <Text
                    style={[
                      styles.sugestaoTopo,
                      { color: colors.textoPrincipal },
                    ]}
                  >
                    {sug.categoriaNome} • {sug.distancia} • {sug.status}
                  </Text>
                  <Text
                    style={[
                      styles.sugestaoEndereco,
                      { color: colors.textoSecundario },
                    ]}
                  >
                    {sug.enderecoCompleto}
                  </Text>
                  <Text
                    style={[
                      styles.sugestaoDescricao,
                      { color: colors.textoSecundario },
                    ]}
                    numberOfLines={2}
                  >
                    {sug.descricao}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )
        )}

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Latitude:
        </Text>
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
          editable={false}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Longitude:
        </Text>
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
          editable={false}
          placeholderTextColor={colors.textoSecundario}
        />

        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Logradouro:
        </Text>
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
          editable={!bloqueado}
          placeholderTextColor={colors.textoSecundario}
        />

        {validar &&
          !coordenadasValidas &&
          erroCampo("Selecione a localização no mapa.")}
        {validar && !logradouro.trim() && erroCampo("Informe o logradouro.")}
        {[
          { label: "Bairro", valor: bairro, alterar: setBairro },
          { label: "Cidade", valor: cidade, alterar: setCidade },
          { label: "Estado", valor: estado, alterar: setEstado },
        ].map((campo) => (
          <View key={campo.label}>
            <Text style={[styles.label, { color: colors.textoPrincipal }]}>
              {campo.label}:
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.superficie,
                  color: colors.textoPrincipal,
                  borderColor: colors.borda,
                },
              ]}
              value={campo.valor}
              onChangeText={campo.alterar}
              editable={!bloqueado}
            />
            {validar &&
              !campo.valor.trim() &&
              erroCampo("Informe " + campo.label.toLowerCase() + ".")}
          </View>
        ))}
        <Text style={[styles.label, { color: colors.textoPrincipal }]}>
          Foto (opcional):
        </Text>
        <TouchableOpacity
          style={[
            styles.boxFoto,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
          onPress={() => setEscolherFoto(true)}
          disabled={bloqueado}
        >
          {imagemUri ? (
            <Image source={{ uri: imagemUri }} style={styles.imagemPreview} />
          ) : (
            <>
              <Text style={styles.iconeSeta}>⬆️</Text>
              <Text
                style={[styles.textoFoto, { color: colors.textoPrincipal }]}
              >
                Tirar foto ou enviar (opcional)
              </Text>
            </>
          )}
        </TouchableOpacity>

        {!!imagemUri && (
          <TouchableOpacity
            disabled={bloqueado}
            onPress={() => setImagemUri(null)}
          >
            <Text style={{ color: colors.erro, marginBottom: 14 }}>
              Remover foto
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.botaoEnviar,
            { backgroundColor: colors.primario },
            carregando && { opacity: 0.7 },
          ]}
          disabled={bloqueado || !!feedback}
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
  buscaAutocomplete: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  campoAutocomplete: { flex: 1, fontSize: 14, paddingVertical: 10 },
  linhaEndereco: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },
  overlayFoto: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalFoto: { borderRadius: 12, padding: 20 },
  opcaoFoto: { paddingVertical: 14 },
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
