// context/AuthContext.tsx

import * as Notifications from 'expo-notifications';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { auth, db } from '../firebaseConfig';

// --- Lógica para registrar o dispositivo para notificações ---
async function registerForPushNotificationsAsync() {
  let token;
  // Verifica se é um dispositivo físico
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Pede permissão se ainda não tiver
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    console.log('Permissão para notificações não concedida!');
    return;
  }
  
  // Pega o token único do dispositivo
  token = (await Notifications.getExpoPushTokenAsync({
    projectId: 'apppibpc', // Encontre isso nas configurações do seu projeto Expo
  })).data;
  console.log("Expo Push Token:", token);

  // Configurações para Android
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }
  return token;
}

interface AuthUser extends User {
  role?: string;
}
interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
}
const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Busca o perfil do usuário
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        const role = userDoc.exists() ? userDoc.data().role : 'comum';
        
        setUser({ ...firebaseUser, role });

        // Tenta registrar o push token e salvar no perfil do usuário
        try {
          const token = await registerForPushNotificationsAsync();
          if (token) {
            await setDoc(userDocRef, { pushToken: token }, { merge: true });
          }
        } catch (error) {
          console.error("Erro ao registrar push token:", error);
        }

      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);