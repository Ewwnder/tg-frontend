import { Ionicons } from "@expo/vector-icons";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import React from "react";

export type TipoFeedback = "erro" | "sucesso" | "aviso" | "confirmacao";

interface ModalFeedbackProps {
  visivel: boolean;
  tipo: TipoFeedback;
  titulo?: string;
  mensagem: string;
  textoBotao?: string;
  destrutivo?: boolean;
  aoFechar: () => void;
  aoConfirmar?: () => void;
}

const CONFIGURACOES = {
  erro: {
    cor: "#DC2626",
    fundoIcone: "#FEE2E2",
    icone: "alert-circle-outline",
    titulo: "Não foi possível continuar",
  },
  sucesso: {
    cor: "#15803D",
    fundoIcone: "#DCFCE7",
    icone: "checkmark-circle-outline",
    titulo: "Sucesso!",
  },
  aviso: {
    cor: "#B45309",
    fundoIcone: "#FEF3C7",
    icone: "warning-outline",
    titulo: "Atenção",
  },
  confirmacao: {
    cor: "#2563EB",
    fundoIcone: "#DBEAFE",
    icone: "help-circle-outline",
    titulo: "Confirmação",
  },
} as const;

export default function ModalFeedback({
  visivel,
  tipo,
  titulo,
  mensagem,
  textoBotao,
  destrutivo = false,
  aoFechar,
  aoConfirmar,
}: ModalFeedbackProps) {
  const { colors } = useTheme();

  const config = CONFIGURACOES[tipo];
  const ehConfirmacao = tipo === "confirmacao";

  const corDestaque = destrutivo ? CONFIGURACOES.erro.cor : config.cor;

  const fundoIcone = destrutivo
    ? CONFIGURACOES.erro.fundoIcone
    : config.fundoIcone;

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={aoFechar}
    >
      <View style={styles.overlay}>
        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              backgroundColor: colors.superficie,
              borderColor: colors.borda,
            },
          ]}
        >
          {/* ÍCONE */}

          <View
            style={[styles.iconeContainer, { backgroundColor: fundoIcone }]}
          >
            <Ionicons name={config.icone} size={38} color={corDestaque} />
          </View>

          {/* TÍTULO */}

          <Text
            accessibilityRole="header"
            style={[styles.titulo, { color: colors.textoPrincipal }]}
          >
            {titulo || config.titulo}
          </Text>

          {/* MENSAGEM */}

          <ScrollView
            style={styles.scrollMensagem}
            showsVerticalScrollIndicator
            bounces={false}
          >
            <Text style={[styles.mensagem, { color: colors.textoPrincipal }]}>
              {mensagem}
            </Text>
          </ScrollView>

          {/* BOTÕES */}

          <View style={styles.botoes}>
            {ehConfirmacao && (
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.75}
                style={[
                  styles.botao,
                  styles.botaoCancelar,
                  {
                    backgroundColor: colors.secundarioFundo,
                    borderColor: colors.borda,
                  },
                ]}
                onPress={aoFechar}
              >
                <Text
                  style={[styles.textoBotao, { color: colors.textoPrincipal }]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.75}
              disabled={ehConfirmacao && !aoConfirmar}
              style={[styles.botao, { backgroundColor: corDestaque }]}
              onPress={ehConfirmacao ? aoConfirmar : aoFechar}
            >
              <Text style={[styles.textoBotao, { color: "#FFFFFF" }]}>
                {textoBotao || (ehConfirmacao ? "Confirmar" : "Entendido")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.60)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "85%",
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 6,
    },
  },

  iconeContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  titulo: {
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },

  scrollMensagem: {
    width: "100%",
    flexGrow: 0,
    flexShrink: 1,
  },

  mensagem: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    paddingVertical: 4,
  },

  botoes: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },

  botao: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoCancelar: {
    borderWidth: 1,
  },

  textoBotao: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
});
