import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function Header() {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  return (
    <View style={[styles.header, { backgroundColor: colors.primario }]}>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    position: "relative",
  },
  tituloHeader: {
    fontSize: 24,
    fontWeight: "bold",
    fontStyle: "italic",
  },
  botaoTema: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
  iconeTema: {
    fontSize: 20,
  },
  logo: {
    width: 160,
    height: 150,
    marginRight: 12,
  },
});
