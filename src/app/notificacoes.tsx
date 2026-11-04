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
import Header from "@/components/Header";

export default function NotificacoesScreen() {
  const router = useRouter();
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
    <SafeAreaView style={styles.container}>
      
      <Header />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.tituloContainer}>
          <Text style={styles.iconeNotificacaoTitulo}>🔔</Text>
          <Text style={styles.tituloSecao}>Notificações</Text>
        </View>

        <Text style={styles.subtituloNotificacoes}>
          Você possui{" "}
          <Text style={styles.negrito}>
            {naoVistas.length}{" "}
            {naoVistas.length === 1
              ? "notificação não vista"
              : "notificações não vistas"}
          </Text>
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#C62828" style={{ marginTop: 20 }} />
        ) : (
          naoVistas.map((item) => (
            <View key={item.id} style={styles.cardNotificacao}>
              <TouchableOpacity
                style={styles.botaoFechar}
                onPress={() => lidarComMarcarComoLida(item.id)}
              >
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>

              <Text style={styles.textoNotificacao}>
                {item.mensagem.includes("EM ANDAMENTO") ? (
                  <>
                    Sua ocorrência <Text style={styles.negrito}>#{item.ocorrenciaId}</Text> teve o status atualizado para{" "}
                    <Text style={styles.statusEmAndamento}>EM ANDAMENTO</Text>
                  </>
                ) : (
                  item.mensagem
                )}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/perfil" as any)}
        >
          <Text style={styles.iconeFooter}>👤</Text>
          <Text style={styles.labelFooter}>Meu perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemFooter}
          onPress={() => router.push("/listar-ocorrencias-cidadao" as any)}
        >
          <Text style={styles.iconeFooter}>📑</Text>
          <Text style={styles.labelFooter}>Ocorrências</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemFooter}>
          <View>
            <Text style={styles.iconeFooter}>🔔</Text>
            {naoVistas.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.textoBadge}>{naoVistas.length}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.labelFooter, styles.ativoFooter]}>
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
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 60,
    backgroundColor: "#B1282B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  botaoVoltar: {
    position: "absolute",
    left: 16,
  },
  textoVoltar: {
    fontSize: 22,
    color: "#FFFFFF",
  },
  tituloHeader: {
    fontSize: 26,
    fontWeight: "900",
    color: "#000000",
    fontStyle: "italic",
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
    color: "#000000",
  },
  subtituloNotificacoes: {
    fontSize: 16,
    color: "#000000",
    marginBottom: 16,
  },
  negrito: {
    fontWeight: "bold",
  },
  cardNotificacao: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#333333",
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
    color: "#333333",
  },
  textoNotificacao: {
    fontSize: 14,
    color: "#000000",
    lineHeight: 20,
    paddingRight: 16,
  },
  statusEmAndamento: {
    color: "#E5A100",
    fontWeight: "bold",
  },
  footer: {
    height: 65,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#000000",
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
    color: "#000000",
    marginTop: 2,
  },
  ativoFooter: {
    color: "#000000",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -10,
    backgroundColor: "#00840D",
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