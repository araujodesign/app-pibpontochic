// app/edit-profile.tsx

import { ThemedText } from '@/components/themed-text';
import { useRouter } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaskInput from 'react-native-mask-input';
import { auth, db } from '../firebaseConfig';

export default function EditProfileScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Busca os dados do usuário logado quando a tela abre
  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDocRef = doc(db, "membros", currentUser.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setNome(data.nomeCompleto);
          setTelefone(data.telefone);
        }
      }
      setLoading(false);
    };
    fetchUserData();
  }, []);

  const handleSalvar = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return Alert.alert("Erro", "Nenhum usuário logado.");

    if (!nome.trim()) {
      return Alert.alert("Atenção", "O nome não pode ficar em branco.");
    }

    setIsSaving(true);
    try {
      const userDocRef = doc(db, "membros", currentUser.uid);
      await updateDoc(userDocRef, {
        nomeCompleto: nome.trim(),
        telefone: telefone,
      });
      Alert.alert("Sucesso", "Seus dados foram atualizados.");
      router.back();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar seus dados.");
    } finally {
      setIsSaving(false);
    }
  };
  
  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <ThemedText style={styles.label}>Nome Completo</ThemedText>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Digite o nome completo" placeholderTextColor="#A9C2BB"/>

      <ThemedText style={styles.label}>Telefone</ThemedText>
      <MaskInput
        style={styles.input}
        value={telefone}
        onChangeText={(masked, unmasked) => setTelefone(unmasked)}
        placeholderTextColor="#A9C2BB"
        mask={['(', /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]}
        keyboardType="phone-pad"
      />

      <View style={styles.buttonContainer}>
                  {isSaving ? (
                    <ActivityIndicator size="large" color="#04D9A1" />
                  ) : (
                    <TouchableOpacity style={styles.customButton} onPress={handleSalvar} disabled={isSaving}>
                      <ThemedText style={styles.customButtonText}>SALVAR EVENTO</ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor:'#001e2dff' },
  label: { fontSize: 16, marginBottom: 8, marginTop: 16, fontWeight: '600' },
  input: {
    height: 50, borderColor: '#04D9A1', borderWidth: 1, borderRadius: 8,
    paddingHorizontal: 10, fontSize: 16,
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