// app/(auth)/login.tsx

import { ThemedText } from '@/components/themed-text';
import { auth } from '@/firebaseConfig'; // <-- Verifique se o caminho está correto
import { Link } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // ----- A FUNÇÃO DE LOGIN COMPLETA E FUNCIONAL -----
  const handleLogin = () => {
    // 1. Validação para não enviar campos vazios
    if (!email.trim() || !password.trim()) {
      return Alert.alert("Atenção", "Por favor, preencha e-mail e senha.");
    }
    setLoading(true); // Ativa o "carregando..."

    // 2. Tenta fazer o login com o Firebase
    signInWithEmailAndPassword(auth, email.trim(), password)
      .catch((error) => {
        // 3. Se der erro (senha errada, etc.), mostra um alerta
        Alert.alert("Erro de Login", "E-mail ou senha inválidos.");
        console.error("Erro de autenticação:", error);
      })
      .finally(() => {
        // 4. Aconteça o que acontecer (sucesso ou erro), desativa o "carregando..."
        setLoading(false);
      });
  };

  return (
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView 
        style={styles.innerContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.contentScrollView}>
          <View style={styles.logoContainer}>
            <Image source={require('@/assets/images/pibg.png')} style={styles.logoImage} /> 
            <Image source={require('@/assets/images/sotexto.png')} style={styles.logoText} /> 
          </View>

          <ThemedText style={styles.title}>Seja Bem-vindo(a)</ThemedText>
          
          <ThemedText style={styles.label}>E-mail</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Digite seu e-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor="#A9C2BB"
          />
          
          <ThemedText style={styles.label}>Senha</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#A9C2BB"
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#001e2dff" />
            ) : (
              <ThemedText style={styles.buttonText}>Entrar</ThemedText>
            )}
          </TouchableOpacity>
          <Link href="/register" asChild>
  <TouchableOpacity style={styles.registerButton}>
    <ThemedText style={styles.registerButtonText}>
      Não tem uma conta? <ThemedText style={{fontWeight: 'bold'}}>Cadastre-se</ThemedText>
    </ThemedText>
  </TouchableOpacity>
</Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
    outerContainer: {
      flex: 1,
      backgroundColor: '#001e2dff',
    },
    innerContainer: {
      flex: 1,
    },
    contentScrollView: {
      flexGrow: 1,
      justifyContent: 'center', 
      paddingHorizontal: 24,
      paddingVertical: 40,
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: 32,
    },
    logoImage: {
      width: 110,
      height: 110,
      resizeMode: 'contain',
    },
    logoText: {
      width: 250,
      height: 70,
      resizeMode: 'contain',
      marginTop: 20,
    },
    title:{ 
      textAlign: 'center', 
      marginBottom: 24, 
      fontSize: 22,
      color: '#FFFFFF',
    },
    label: { 
      fontSize: 16, 
      marginBottom: 8, 
      color: '#FFFFFF'
    },
    input: { 
      height: 50, 
      borderColor: '#04D9A1', 
      borderWidth: 1, 
      borderRadius: 8, 
      marginBottom: 16, 
      paddingHorizontal: 10, 
      fontSize: 16,
      color: '#FFFFFF',
    },
    button: { 
      backgroundColor: '#04D9A1', 
      padding: 15, 
      borderRadius: 8, 
      alignItems: 'center',
      marginTop: 16,
      minHeight: 52,
      justifyContent: 'center'
    },
    buttonText: { 
      color: '#001e2dff',
      fontWeight: 'bold', 
      fontSize: 16 
    },
     registerButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  registerButtonText: {
    color: '#A9C2BB',
    fontSize: 16,
  },
});