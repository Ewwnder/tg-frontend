import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function HeaderComLogout() {
  const router = useRouter();
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const lidarComLogout = async () => {
    try {
      await AsyncStorage.removeItem("@avisa_ai_access_token");
      router.replace("/" as any);
    } catch (error) {
      console.error("Erro ao realizar logout:", error);
    }
  };

  return (
    <View style={[styles.header, { backgroundColor: colors.primario }]}>
      {/* Canto esquerdo */}
      <TouchableOpacity onPress={lidarComLogout} style={styles.botaoLogout}>
        <Image
          source={require("../assets/images/logout.png")}
          style={styles.logout}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Centro */}
      <Image
        source={require("../assets/images/LogoAvisaAi.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Canto direito */}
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
