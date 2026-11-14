
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  atualizarUsuario,
  buscarDadosPerfil,
} from "../services/usuarioService";

import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function ModificacaoDadosScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [id, setId] = useState("");
  const [cpf, setCpf] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");

  const [emailOriginal, setEmailOriginal] = useState("");

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [editarSenha, setEditarSenha] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const perfil = await buscarDadosPerfil();

      if (!perfil.id) {
        throw new Error("Não foi possível identificar seu usuário.");
      }

      setId(perfil.id);
      setCpf(perfil.cpf || "");
      setNome(perfil.nome || "");
      setEmail(perfil.email || "");
      setEmailOriginal(perfil.email || "");
      setTelefone(perfil.telefone || "");

    } catch (error: any) {
      Alert.alert(
        "Erro",
        error.message || "Erro ao carregar dados."
      );
    } finally {
      setCarregando(false);
    }
  }

  function validarDados(): boolean {
    if (!nome.trim()) {
      Alert.alert("Atenção", "Informe seu nome.");
      return false;
    }

    const emailValido =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      Alert.alert("E-mail inválido", "Informe um e-mail válido.");
      return false;
    }

    const telefoneLimpo = telefone.replace(/\D/g, "");

    if (
      telefoneLimpo.length !== 10 &&
      telefoneLimpo.length !== 11
    ) {
      Alert.alert(
        "Telefone inválido",
        "Informe um telefone com DDD válido."
      );
      return false;
    }

    if (!senhaAtual.trim()) {
      Alert.alert(
        "Atenção",
        "Informe sua senha atual para confirmar as alterações."
      );
      return false;
    }

    if (editarSenha) {
      if (!novaSenha || !confirmarSenha) {
        Alert.alert(
          "Atenção",
          "Informe e confirme sua nova senha."
        );
        return false;
      }

      if (novaSenha.length < 8) {
        Alert.alert(
          "Senha inválida",
          "A nova senha deve possuir pelo menos 8 caracteres."
        );
        return false;
      }

      if (novaSenha !== confirmarSenha) {
        Alert.alert(
          "Senhas diferentes",
          "A nova senha e sua confirmação não coincidem."
        );
        return false;
      }

      if (novaSenha === senhaAtual) {
        Alert.alert(
          "Senha inválida",
          "A nova senha deve ser diferente da senha atual."
        );
        return false;
      }
    }

    return true;
  }

  async function handleSalvar() {
    if (salvando || !validarDados()) return;

    setSalvando(true);

    const emailNovo = email.trim().toLowerCase();

    const emailFoiAlterado =
      emailNovo !== emailOriginal.trim().toLowerCase();

    try {
      await atualizarUsuario(id, {
        nome,
        email: emailNovo,
        telefone,
        senhaAtual,
        ...(editarSenha ? { novaSenha } : {}),
      });

      if (emailFoiAlterado) {
        Alert.alert(
          "Confirmação de e-mail",
          "Um código foi enviado para seu novo endereço de e-mail.",
          [
            {
              text: "Continuar",
              onPress: () => {
                router.push({
                  pathname: "/verificacao",
                  params: {
                    email: emailNovo,
                    origem: "atualizacao",
                  },
                });
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Sucesso",
          "Seus dados foram atualizados com sucesso!",
          [
            {
              text: "OK",
              onPress: () => router.back(),
            },
          ]
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Erro ao atualizar",
        error.message || "Não foi possível atualizar seus dados."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          {
            backgroundColor: colors.fundo,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: colors.textoPrincipal }}>
          Carregando dados...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.fundo }]}
    >
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text
          style={[
            styles.tituloSecao,
            { color: colors.textoPrincipal },
          ]}
        >
          Modificar Dados
        </Text>

        <View
          style={[
            styles.formContainer,
            {
              backgroundColor: colors.superficie,
              borderColor: colors.borda,
            },
          ]}
        >
          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            CPF (Não pode ser alterado):
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.secundarioFundo,
                color: colors.textoSecundario,
                borderColor: colors.borda,
              },
            ]}
            value={cpf}
            editable={false}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Nome:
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
            value={nome}
            onChangeText={setNome}
            placeholder="Digite seu nome"
            placeholderTextColor={colors.textoSecundario}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            E-mail:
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
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="Digite seu e-mail"
            placeholderTextColor={colors.textoSecundario}
          />

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Telefone:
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
            value={telefone}
            onChangeText={setTelefone}
            keyboardType="phone-pad"
            placeholder="Digite seu telefone"
            placeholderTextColor={colors.textoSecundario}
          />

          <TouchableOpacity
            style={[
              styles.botaoSenha,
              { borderColor: colors.primario },
            ]}
            onPress={() => {
              setEditarSenha(!editarSenha);
              setNovaSenha("");
              setConfirmarSenha("");
            }}
          >
            <Text style={{ color: colors.primario, fontWeight: "bold" }}>
              {editarSenha
                ? "Cancelar edição de senha"
                : "Editar senha"}
            </Text>
          </TouchableOpacity>

          {editarSenha && (
            <>
              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                Nova senha:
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
                value={novaSenha}
                onChangeText={setNovaSenha}
                secureTextEntry
                placeholder="Digite sua nova senha"
                placeholderTextColor={colors.textoSecundario}
              />

              <Text style={[styles.label, { color: colors.textoPrincipal }]}>
                Confirmar nova senha:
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
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry
                placeholder="Confirme sua nova senha"
                placeholderTextColor={colors.textoSecundario}
              />
            </>
          )}

          <Text style={[styles.label, { color: colors.textoPrincipal }]}>
            Senha atual:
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
            value={senhaAtual}
            onChangeText={setSenhaAtual}
            secureTextEntry
            placeholder="Digite sua senha atual"
            placeholderTextColor={colors.textoSecundario}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            { backgroundColor: colors.primario },
            salvando && { opacity: 0.7 },
          ]}
          disabled={salvando}
          onPress={handleSalvar}
        >
          <Text
            style={[
              styles.textoBotaoSalvar,
              { color: colors.textoPrimario },
            ]}
          >
            {salvando ? "Salvando..." : "Salvar Alterações"}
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
  formContainer: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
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
  botaoSenha: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginBottom: 18,
  },
  botaoSalvar: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoSalvar: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
