// app/(auth)/register.tsx

import { ThemedText } from '@/components/themed-text';
import { Link } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaskInput from 'react-native-mask-input';
import { auth, db } from '../../firebaseConfig';

export default function RegisterScreen() {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // Validações
    if (!nome.trim() || !email.trim() || !password.trim()) {
      return Alert.alert("Atenção", "Por favor, preencha todos os campos.");
    }
    if (password !== confirmPassword) {
      return Alert.alert("Atenção", "As senhas não coincidem.");
    }
    if (password.length < 6) {
      return Alert.alert("Atenção", "A senha deve ter no mínimo 6 caracteres.");
    }

    setLoading(true);
    try {
      // 1. Cria o usuário na Autenticação do Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const newUser = userCredential.user;

      // 2. Cria o documento na coleção 'users' com o perfil
      await setDoc(doc(db, "users", newUser.uid), {
        role: 'comum',
        email: newUser.email,
      });

      // 3. Cria o documento na coleção 'membros' com os dados do perfil
      await setDoc(doc(db, "membros", newUser.uid), {
        nomeCompleto: nome.trim(),
        telefone: telefone,
        email: newUser.email,
      });

      // O onAuthStateChanged no AuthContext vai detectar o novo usuário e redirecionar automaticamente!

    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert("Erro", "Este e-mail já está em uso.");
      } else {
        Alert.alert("Erro de Cadastro", "Não foi possível criar a conta.");
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={styles.contentScrollView}>
          <ThemedText type="title" style={styles.title}>Crie sua Conta</ThemedText>

          <ThemedText style={styles.label}>Nome Completo</ThemedText>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Digite seu nome completo" placeholderTextColor="#A9C2BB" />

          <ThemedText style={styles.label}>Telefone</ThemedText>
          <MaskInput style={styles.input} value={telefone} onChangeText={(m, u) => setTelefone(u)} mask={['(',/\d/,/\d/,')',' ',/\d/,/\d/,/\d/,/\d/,/\d/,'-',/\d/,/\d/,/\d/,/\d/]} keyboardType="phone-pad" placeholder="(21) 99999-8888" placeholderTextColor="#A9C2BB" />
          
          <ThemedText style={styles.label}>E-mail</ThemedText>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Digite seu e-mail" placeholderTextColor="#A9C2BB" />
          
          <ThemedText style={styles.label}>Senha</ThemedText>
          <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="Mínimo de 6 caracteres" placeholderTextColor="#A9C2BB" />

          <ThemedText style={styles.label}>Confirmar Senha</ThemedText>
          <TextInput style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="Repita a senha" placeholderTextColor="#A9C2BB" />

          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#001e2dff" /> : <ThemedText style={styles.buttonText}>Cadastrar</ThemedText>}
          </TouchableOpacity>

          <Link href="/login" asChild>
            <TouchableOpacity style={styles.loginButton}>
                <ThemedText style={styles.loginButtonText}>Já tem uma conta? <ThemedText style={{fontWeight: 'bold'}}>Faça Login</ThemedText></ThemedText>
            </TouchableOpacity>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// Estilos (muito parecidos com os da tela de login)
const styles = StyleSheet.create({
    outerContainer: { flex: 1, backgroundColor: '#001e2dff' },
    contentScrollView: { justifyContent: 'center', padding: 24, paddingTop: 60 },
    title:{ textAlign: 'center', marginBottom: 24, fontSize: 32, color: '#FFFFFF' },
    label: { fontSize: 16, marginBottom: 8, color: '#FFFFFF' },
    input: { height: 50, borderColor: '#04D9A1', borderWidth: 1, borderRadius: 8, marginBottom: 16, paddingHorizontal: 10, fontSize: 16, color: '#FFFFFF' },
    button: { backgroundColor: '#04D9A1', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 16, minHeight: 52, justifyContent: 'center' },
    buttonText: { color: '#001e2dff', fontWeight: 'bold', fontSize: 16 },
    loginButton: { marginTop: 24, alignItems: 'center' },
    loginButtonText: { color: '#A9C2BB', fontSize: 16 },
});