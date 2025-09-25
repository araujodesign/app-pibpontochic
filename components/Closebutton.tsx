// components/CloseButton.tsx

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

export function CloseButton() {
  const router = useRouter();

  return (
    <TouchableOpacity onPress={() => router.back()} style={styles.container}>
      <Ionicons name="close" size={24} color="#ffffffff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'red',   // Fundo branco
    borderRadius: 20,           // Deixa o fundo circular
    width: 40,                  // Largura do círculo
    height: 40,                 // Altura do círculo
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
    marginRight:15,             // Espaçamento da borda da tela
    // Sombra sutil (opcional)
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
});