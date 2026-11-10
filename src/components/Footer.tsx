import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext'; // Ajuste o caminho se necessário

export default function Footer() {
  const { colors } = useTheme();

  return (
    <View 
      style={[
        styles.footerContainer, 
        { 
          backgroundColor: colors.superficie, 
          borderTopColor: colors.borda 
        }
      ]}
    >
      <Image 
        source={require('../assets/images/brasao_prefeitura.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={[styles.footerText, { color: colors.textoSecundario }]}>
        Aplicativo de ocorrências da Prefeitura da Estância Turística de Itu
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footerContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  logo: {
    width: 36,
    height: 45,
    marginRight: 12,
  },
  footerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 14,
  },
});