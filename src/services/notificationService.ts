import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    AuthorizationStatus,
    getMessaging,
    getToken,
    onTokenRefresh,
    requestPermission,
} from '@react-native-firebase/messaging';
import { API_URL } from './api';

async function sendTokenToBackEnd(fcmToken: string) {
    
    const token = await AsyncStorage.getItem("@avisa_ai_access_token");
    if(!token) return;

    const response = await fetch(`${API_URL}/usuario/fcm-token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application-json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(fcmToken)
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || "Erro ao registrar o fcmToken no backend.");
    }

    return await response.text();


    
}

export async function pedirPermissaoParaNotificar(){
    const messaging = await getMessaging();
    const authStatus = await requestPermission(messaging);

    const enabled = authStatus === AuthorizationStatus.AUTHORIZED || authStatus === AuthorizationStatus.PROVISIONAL;
    
    if(enabled){
        const fcmToken = await getToken(messaging);

        if(fcmToken){
            await sendTokenToBackEnd(fcmToken);
        }
    }

      onTokenRefresh(messaging, token => {
        sendTokenToBackend(token)});
    });
}