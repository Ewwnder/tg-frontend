import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listarNotificacoes, marcarNotificacaoComoLida, NotificacaoResponse } from "../services/notificacaoService";
import HeaderComLogout from "@/components/HeaderComLogout";
import { useTheme } from "../context/ThemeContext";

export default function NotificacoesScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [notificacoes, setNotificacoes] = useState<NotificacaoResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  const carregarNotificacoes = async () => {
    try {
      setLoading(true);
      const dados = await listarNotificacoes();
      setNotificacoes(dados);
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
      setNotificacoes([
        {
          id: "1",
          ocorrenciaId: "01246",
          tipoAlteracao: "MODIFICADA",
          mensagem: 'Sua ocorrência #01246 teve o status atualizado para EM ANDAMENTO',
          lida: false,
          dataNotificacao: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const lidarComMarcarComoLida = async (id: string) => {
    try {
      setNotificacoes((prev) =>
        prev.map((notif) => (notif.id === id ? { ...notif, lida: true } : notif))
      );

      await marcarNotificacaoComoLida(id);
    } catch (error) {
      console.error("Erro ao atualizar notificação:", error);
    }
  };

  const naoVistas = notificacoes.filter((n) => !n.lida);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.fundo }]}>
      <HeaderComLogout />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.tituloContainer}>
          <Text style={styles.iconeNotificacaoTitulo}>🔔</Text>
          <Text style={[styles.tituloSecao, { color: colors.textoPrincipal }]}>Notificações</Text>
        </View>

        <Text style={[styles.subtituloNotificacoes, { color: colors.textoSecundario }]}>
          Você possui{" "}
          <Text style={[styles.negrito, { color: colors.textoPrincipal }]}>
            {naoVistas.length}{" "}
            {naoVistas.length === 1
              ? "notificação não vista"
              : "notificações não vistas"}
          </Text>
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primario} style={{ marginTop: 20 }} />
        ) : (
          naoVistas.map((item) => (
            <View 
              key={item.id} 
              style={[styles.cardNotificacao, { backgroundColor: colors.superficie, borderColor: colors.borda }]}
            >
              <TouchableOpacity
                style={styles.botaoFechar}
                onPress={() => lidarComMarcarComoLida(item.id)}
              >
                <Text style={[styles.textoFechar, { color: colors.textoSecundario }]}>✕</Text>
              </TouchableOpacity>

              <Text style={[styles.textoNotificacao, { color: colors.textoPrincipal }]}>
                {item.mensagem.includes("EM ANDAMENTO") ? (
                  <>
                    Sua ocorrência <Text style={styles.negrito}>#{item.ocorrenciaId}</Text> teve o status atualizado para{" "}
                    <Text style={[styles.statusEmAndamento, { color: colors.alerta }]}>EM ANDAMENTO</Text>
                  </>
                ) : (
                  item.mensagem
                )}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.superficie, borderTopColor: colors.borda }]}>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Meu perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📑</Text>
          <Text style={[styles.labelFooter, { color: colors.textoPrincipal }]}>Ocorrências</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemFooter}>
          <View>
            <Text style={styles.iconeFooter}>🔔</Text>
            {naoVistas.length > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.sucesso }]}>
                <Text style={styles.textoBadge}>{naoVistas.length}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.labelFooter, styles.ativoFooter, { color: colors.primario }]}>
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
  scroll: {
    padding: 20,
  },
  tituloContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconeNotificacaoTitulo: {
    fontSize: 32,
    marginRight: 8,
  },
  tituloSecao: {
    fontSize: 26,
    fontWeight: "bold",
  },
  subtituloNotificacoes: {
    fontSize: 16,
    marginBottom: 16,
  },
  negrito: {
    fontWeight: "bold",
  },
  cardNotificacao: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 12,
    borderWidth: 1,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  botaoFechar: {
    position: "absolute",
    top: 8,
    right: 10,
    padding: 4,
    zIndex: 1,
  },
  textoFechar: {
    fontSize: 14,
  },
  textoNotificacao: {
    fontSize: 14,
    lineHeight: 20,
    paddingRight: 16,
  },
  statusEmAndamento: {
    fontWeight: "bold",
  },
  footer: {
    height: 65,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
  },
  itemFooter: {
    alignItems: "center",
  },
  iconeFooter: {
    fontSize: 22,
  },
  labelFooter: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 2,
  },
  ativoFooter: {
    fontWeight: "bold",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -10,
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  textoBadge: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
});