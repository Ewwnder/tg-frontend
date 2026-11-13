import { buscarDadosPerfil } from "@/services/usuarioService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { deslogarUsuario } from "../services/authService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function TelaPerfilScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("USER");

  const [id, setId] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    const storedRole = await AsyncStorage.getItem("@avisa_ai_role");

    if (storedRole) setRole(storedRole);

    try {
      const perfil = await buscarDadosPerfil();
      if (perfil) {
        setId(perfil.id || "1");
        setCpf(perfil.cpf || "");
        setNome(perfil.nome || "");
        setEmail(perfil.email || "");
        setTelefone(perfil.telefone || "");
      }
    } catch (error: any) {
      alert(error.message || "Erro ao carregar dados do usuário.");
    }
  };

  const handleLogout = async () => {
    await deslogarUsuario();
    router.replace("/login" as any);
  };

  const isAdmin = role === "ADMIN";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>👤 Meu Perfil</Text>

        <View
          style={[
            styles.cardPerfil,
            { backgroundColor: colors.superficie, borderColor: colors.borda },
          ]}
        >
          <Text style={[styles.nomeUsuario, { color: colors.textoPrincipal }]}>
            {nome || "Usuário"}
          </Text>
          <Text style={[styles.emailUsuario, { color: colors.textoSecundario }]}>
            {email || "usuario@exemplo.com"}
          </Text>

          <View
            style={[
              styles.badgeRole,
              isAdmin
                ? { backgroundColor: colors.secundarioFundo, borderColor: colors.primario }
                : { backgroundColor: colors.secundarioFundo, borderColor: colors.sucesso },
            ]}
          >
            <Text style={[styles.textoBadge, { color: colors.textoPrincipal }]}>
              {isAdmin ? "⚙️ ADMINISTRADOR" : "👤 CIDADÃO"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.botaoEditar, { backgroundColor: colors.primario }]}
          onPress={() => router.push("/modificacao-dados" as any)}
        >
          <Text style={[styles.textoBotaoEditar, { color: colors.textoPrimario }]}>
            Alterar Dados
          </Text>
        </TouchableOpacity>

        {isAdmin && (
          <View
            style={[
              styles.containerAdmin,
              { backgroundColor: colors.superficie, borderColor: colors.borda },
            ]}
          >
            <Text style={[styles.tituloAdmin, { color: colors.primario }]}>
              Painel Administrativo
            </Text>

            <TouchableOpacity
              style={[styles.botaoAdmin, { backgroundColor: colors.primario }]}
              onPress={() => router.push("/listar-categorias-admin" as any)}
            >
              <Text style={[styles.textoBotaoAdmin, { color: colors.textoPrimario }]}>
                🗂️ Gerenciar Categorias
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.botaoAdmin, { backgroundColor: colors.primario }]}
              onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
            >
              <Text style={[styles.textoBotaoAdmin, { color: colors.textoPrimario }]}>
                📋 Gerenciar Ocorrências
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.botaoAdmin, { backgroundColor: colors.primario }]}
              onPress={() => router.push("/gerar-relatorio" as any)}
            >
              <Text style={[styles.textoBotaoAdmin, { color: colors.textoPrimario }]}>
                📄 Gerar Relatório
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.botaoLogout, { backgroundColor: colors.erro }]}
          onPress={handleLogout}
        >
          <Text style={styles.textoBotaoLogout}>Sair da Conta</Text>
        </TouchableOpacity>
      </ScrollView>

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
          <Text style={[styles.labelFooter, styles.ativoFooter, { color: colors.primario }]}>
            Meu perfil
          </Text>
        </TouchableOpacity>

        {!isAdmin && (
          <TouchableOpacity
            style={styles.itemFooter}
            onPress={() => router.push("/tela-geral" as any)}
          >
            <Text style={styles.iconeFooter}>🗺️</Text>
            <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Mapa</Text>
          </TouchableOpacity>
        )}

        {isAdmin ? (
          <TouchableOpacity
            style={styles.itemFooter}
            onPress={() => router.push("/listar-categorias-admin" as any)}
          >
            <Text style={styles.iconeFooter}>🗂️</Text>
            <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
              Categorias
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.itemFooter}
            onPress={() => router.push("/notificacoes" as any)}
          >
            <Text style={styles.iconeFooter}>🔔</Text>
            <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>
              Notificações
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 30 },
  tituloSecao: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  cardPerfil: {
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
  },
  nomeUsuario: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  emailUsuario: { fontSize: 14, marginBottom: 10 },
  badgeRole: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
  },
  textoBadge: { fontSize: 11, fontWeight: "bold" },
  botaoEditar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  textoBotaoEditar: { fontSize: 16, fontWeight: "bold" },
  containerAdmin: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  tituloAdmin: { fontSize: 14, fontWeight: "bold", marginBottom: 12 },
  botaoAdmin: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoAdmin: { fontSize: 14, fontWeight: "bold" },
  botaoLogout: { borderRadius: 8, paddingVertical: 14, alignItems: "center" },
  textoBotaoLogout: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  footer: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: { alignItems: "center" },
  iconeFooter: { fontSize: 18 },
  labelFooter: { fontSize: 11, marginTop: 2 },
  ativoFooter: { fontWeight: "bold" },
});
