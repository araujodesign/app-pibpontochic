// app/(tabs)/_layout.tsx

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Image } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FFFFFF',    // Cor para a aba ativa (branco)
        tabBarInactiveTintColor: '#88a4be',  // Cor para as abas inativas (um azul-acinzentado claro)
        tabBarStyle: {
          backgroundColor: '#001e2dff', // Sua cor de fundo principal (azul escuro)
          borderTopWidth: 1,
          borderTopColor: '#04D9A1', // Uma linha fina com a cor de destaque
          height: 65,
          paddingBottom: 10,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false, // Esconde o cabeçalho padrão em todas as telas de aba
      }}
    >
      <Tabs.Screen
        name="menu" // Ou "index" se o seu arquivo se chamar index.tsx
        options={{
          title: 'Início',
          tabBarIcon: () => (
            <Image
              source={require('@/assets/images/sologo.png')} // Use o caminho correto para sua logo
              style={{ width: 24, height: 24, borderRadius: 17 }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="doacoes"
        options={{
          title: 'Doações',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="membros"
        options={{
          title: 'Membros',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="saibamais"
        options={{
          title: 'Saiba Mais',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'paper-plane' : 'paper-plane-outline'} size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Meu Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={28} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}