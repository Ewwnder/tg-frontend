import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export const cores = {
  claro: {
    fundo: "#F5F5F5",
    superficie: "#FFFFFF",
    textoPrincipal: "#000000",
    textoSecundario: "#4B5563",
    borda: "#DDDDDD",

    // Padrão
    primario: "#00654D",
    textoPrimario: "#FFFFFF",

    // Botões
    sucesso: "#059669",
    alerta: "#D97706",
    erro: "#DC2626",
    secundarioFundo: "#E5E7EB",
    secundarioTexto: "#374151",
  },
  escuro: {
    fundo: "#111813",
    superficie: "#1B2A22",
    textoPrincipal: "#F3F4F6",
    textoSecundario: "#9CA3AF",
    borda: "#2D4A3A",

    // Padrão
    primario: "#087F5B",
    textoPrimario: "#FFFFFF",

    // Botões Dark Mode
    sucesso: "#059669",
    alerta: "#D97706",
    erro: "#EF4444",
    secundarioFundo: "#374151",
    secundarioTexto: "#F3F4F6",
  },
};

interface ThemeContextData {
  isDarkMode: boolean;
  toggleTheme: () => void;
  colors: typeof cores.claro;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("@avisa_ai_dark_mode").then((value) => {
      if (value !== null) {
        setIsDarkMode(JSON.parse(value));
      }
    });
  }, []);

  const toggleTheme = async () => {
    const novoEstado = !isDarkMode;
    setIsDarkMode(novoEstado);
    await AsyncStorage.setItem(
      "@avisa_ai_dark_mode",
      JSON.stringify(novoEstado),
    );
  };

  const colors = isDarkMode ? cores.escuro : cores.claro;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
