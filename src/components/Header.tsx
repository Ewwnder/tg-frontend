import { StyleSheet, Text, View } from 'react-native';

export default function Header() {
    return (
        <View style={styles.header}>
            <Text style={styles.tituloHeader}>Avisa Aí</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        width: '100%',
        alignItems: 'center',
        height: 60,
        backgroundColor: '#C62828',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    tituloHeader: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
        fontStyle: 'italic',
    },
});