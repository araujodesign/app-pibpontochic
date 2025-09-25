// app/(auth)/_layout.tsx

import { Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        // Estilos que você quer aplicar a TODAS as telas de autenticação
        headerStyle: {
          backgroundColor: '#001e2dff', // Sua cor de fundo
        },
        headerTintColor: '#FFFFFF', // Cor do texto e da seta de voltar
      }}
    >
      <Stack.Screen 
        name="login" 
        options={{ headerShown: false }} // A tela de login não precisa de cabeçalho
      />
      <Stack.Screen 
        name="register" 
        options={{ 
          title: 'Criar Nova Conta' // <-- O TÍTULO QUE VOCÊ QUER!
        }} 
      />
    </Stack>
  );
}