// app/security.tsx

import { ThemedText } from '@/components/themed-text';
import { sendPasswordResetEmail } from 'firebase/auth';
import React, { useState } from 'react'; // Adicionado useState
import { ActivityIndicator, Alert, StyleSheet, TouchableOpacity, View } from 'react-native'; // Removida a vírgula extra e o Button
import { auth } from '../firebaseConfig';

export default function SecurityScreen() {
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const handleResetPassword = () => {
    setLoading(true); // Ativa o "carregando..."
    const user = auth.currentUser;
    if (user && user.email) {
      sendPasswordResetEmail(auth, user.email)
        .then(() => {
          Alert.alert(
            "Verifique seu E-mail",
            `Enviamos um link para ${user.email} para que você possa redefinir sua senha.`
          );
        })
        .catch((error) => {
          Alert.alert("Erro", "Não foi possível enviar o e-mail de redefinição.");
        })
        .finally(() => {
          setLoading(false); // Desativa o "carregando..." no final
        });
    } else {
        Alert.alert("Erro", "Nenhum usuário logado encontrado.");
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>Segurança e Senha</ThemedText>
      <ThemedText style={styles.description}>
        Para alterar sua senha, clique no botão abaixo. Enviaremos um link seguro para o seu e-mail cadastrado.
      </ThemedText>
      
      <View style={styles.buttonContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#04D9A1" />
        ) : (
          <TouchableOpacity style={styles.customButton} onPress={handleResetPassword}>
            <ThemedText style={styles.customButtonText}>REDEFINIR MINHA SENHA</ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 40, backgroundColor:'#001e2dff' },
  title:{ top:20, fontSize:26},
  description: {
    top:20,
    fontSize: 16,
    color: '#A9C2BB',
    textAlign: 'center',
    marginVertical: 18,
    lineHeight: 24,
  },
 customButton: {
    backgroundColor: '#04D9A1', // A cor de fundo do botão
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  customButtonText: {
    color: '#001e2dff', // <-- A COR DO TEXTO QUE VOCÊ QUER!
    fontSize: 16,
    fontWeight:'bold' ,
    
  },
  buttonContainer: {
      marginTop: 32,
      borderRadius: 1,
      bottom: 7,
  
  }
});