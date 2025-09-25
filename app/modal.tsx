// app/modal.tsx

import { ThemedText } from '@/components/themed-text';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, Button, StyleSheet, View } from 'react-native';
import { useAuth } from '../context/AuthContext'; // Nosso hook de autenticação
import { auth } from '../firebaseConfig'; // Nossa configuração do Firebase

export default function ModalScreen() {
  const { user } = useAuth(); // Pega o usuário que está logado

  // Função para fazer o logout
  const handleLogout = () => {
    signOut(auth).catch(error => Alert.alert("Erro", "Não foi possível sair."));
  };

  return (
    <View style={styles.container}>
      <ThemedText type="title">Perfil do Usuário</ThemedText>
      
      {/* Mostra o e-mail do usuário logado */}
      <ThemedText style={styles.emailText}>
        Logado como: {user?.email}
      </ThemedText>

      <View style={styles.buttonContainer}>
        <Button title="Sair (Logout)" color="#FF3B30" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 20 
  },
  emailText: { 
    marginVertical: 20, 
    fontSize: 16, 
    color: '#888' 
  },
  buttonContainer: {
    marginTop: 30,
    width: '80%', // Deixa o botão um pouco menor que a tela
  }
});