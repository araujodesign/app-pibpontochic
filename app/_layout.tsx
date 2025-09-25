// app/_layout.tsx

import { CloseButton } from '@/components/Closebutton'; // Corrigido: 'B' maiúsculo
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Mantém a splash screen visível
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (user) {
      router.replace('/(tabs)/menu');
    } else {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    // Retorna um componente de loading centralizado
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Define a estrutura de navegação principal
  return (
    <Stack>
      {/* Grupos de Rotas Principais */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      
      {/* Telas Modais (que abrem por cima) */}
      <Stack.Screen name="adicionar-membro" options={{ presentation: 'modal', title: 'Novo Membro', headerLeft: () => <CloseButton /> }} />
      <Stack.Screen name="edit-member" options={{ presentation: 'modal', title: 'Editar Membro', headerLeft: () => <CloseButton /> }} />
      <Stack.Screen name="adicionar-evento" options={{ presentation: 'modal', title: 'Novo Evento', headerLeft: () => <CloseButton /> }} />
      <Stack.Screen name="adicionar-doacao" options={{ presentation: 'modal', title: 'Nova Doação', headerLeft: () => <CloseButton /> }} />
      <Stack.Screen name="edit-profile" options={{ presentation: 'modal', title: 'Editar Perfil', headerLeft: () => <CloseButton /> }} />
      <Stack.Screen name="notifications"  options={{ presentation: 'modal', title: 'Notificações', headerLeft: () => <CloseButton />  }} />
      <Stack.Screen name="security" options={{ presentation: 'modal', title: 'Segurança', headerLeft: () => <CloseButton /> }} />
      
      {/* Telas de Navegação Padrão */}
      <Stack.Screen name="detalhes-doacao" options={{ title: 'Detalhes da Doação' }} />
      

    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  useEffect(() => {
    // Esconde a splash screen quando o layout principal estiver pronto
    SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootLayoutNav />
      </ThemeProvider>
    </AuthProvider>
  );
}