import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { limparSessaoStorage } from "../services/api";

export default function HeaderComLogout() {
  const router = useRouter();
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const lidarComLogout = async () => {
    try {
      await limparSessaoStorage();
      router.replace("/" as any);
    } catch (error) {
      console.error("Erro ao realizar logout:", error);
    }
  };

  return (
    <View style={[styles.header, { backgroundColor: colors.primario }]}>
      <TouchableOpacity onPress={lidarComLogout} style={styles.botaoLogout}>
        <Image
          source={require("../assets/images/logout.png")}
          style={styles.logout}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <Image
        source={require("../assets/images/LogoAvisaAi.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <TouchableOpacity onPress={toggleTheme} style={styles.botaoTema}>
        <Text style={styles.iconeTema}>{isDarkMode ? "☀️" : "🌙"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  botaoLogout: {
    position: "absolute",
    left: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    padding: 4,
  },
  logout: {
    width: 30,
    height: 30,
  },
  logo: {
    width: 160,
    height: 55,
  },
  botaoTema: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    padding: 6,
  },
  iconeTema: {
    fontSize: 20,
  },
});