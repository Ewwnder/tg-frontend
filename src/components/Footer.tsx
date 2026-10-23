import { StyleSheet, Text, View, Image } from 'react-native';

export default function Footer() {
    return (
        <View style={styles.footerContainer}>
            <Image 
                source={require('../assets/images/brasao_prefeitura.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <Text style={styles.footerText}>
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
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    logo: {
        width: 36,
        height: 45,
        marginRight: 12,
    },
    footerText: {
        flex: 1,
        fontSize: 11,
        color: '#333333',
        lineHeight: 14,
    },
});