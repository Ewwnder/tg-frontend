import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function HeaderComLogout() {
  const router = useRouter();
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const lidarComLogout = async () => {
    try {
      await AsyncStorage.removeItem('@avisa_ai_access_token');
      router.replace('/' as any);
    } catch (error) {
      console.error('Erro ao realizar logout:', error);
    }
  };

  return (
    <View style={[styles.header, { backgroundColor: colors.primario }]}>
      <TouchableOpacity onPress={lidarComLogout} style={styles.botaoLogout}>
        <Text style={[styles.textoLogout, { color: colors.textoPrimario }]}>⏻</Text>
      </TouchableOpacity>

      <Text style={[styles.tituloHeader, { color: colors.textoPrimario }]}>
        Avisa Aí
      </Text>

      <TouchableOpacity onPress={toggleTheme} style={styles.botaoTema}>
        <Text style={styles.iconeTema}>{isDarkMode ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    position: 'relative',
  },
  botaoLogout: {
    position: 'absolute',
    left: 16,
    padding: 4,
  },
  textoLogout: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  tituloHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  botaoTema: {
    position: 'absolute',
    right: 16,
    padding: 6,
  },
  iconeTema: {
    fontSize: 20,
  },
});