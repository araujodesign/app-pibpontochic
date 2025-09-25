// app/adicionar-membro.tsx

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { db } from '@/firebaseConfig'; // <-- CAMINHO CORRIGIDO
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaskInput from 'react-native-mask-input';

export default function AdicionarMembroScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSalvar = async () => {
    // Validação corrigida e limpa
    if (!nome.trim()) { // <-- .trim() chamado como função
      Alert.alert("Atenção", "O campo nome é obrigatório.");
      return;
    }
    if (!telefone || telefone.length < 10) {
      Alert.alert("Atenção", "O campo telefone é obrigatório.");
      return;
    }

    setIsSaving(true);
    try {
      // Lógica correta para adicionar o documento
      await addDoc(collection(db, "membros"), {
        nomeCompleto: nome.trim(),
        telefone: telefone,
      });

      Alert.alert("Sucesso", "Novo membro salvo!");
      router.back(); // Volta para a tela anterior

    } catch (error) {
      console.error("Erro ao adicionar documento: ", error);
      Alert.alert("Erro", "Não foi possível cadastrar o membro. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    // Estrutura de layout de camadas para evitar problemas com o teclado
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView
        style={styles.innerContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.contentScrollView}>
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/images/pibg.png")}
              style={styles.logo}
            />
          </View>

          <ThemedText type="title" style={styles.title}>Cadastrar Membro</ThemedText>

          <ThemedText style={styles.label}>Nome Completo</ThemedText>
          <TextInput
            style={[styles.input, { color: Colors[colorScheme].text }]}
            placeholder="Digite o nome completo"
            placeholderTextColor="#A9C2BB"
            value={nome}
            onChangeText={setNome}
          />

          <ThemedText style={styles.label}>Telefone</ThemedText>
          <MaskInput
            value={telefone}
            onChangeText={(masked, unmasked) => {
              setTelefone(unmasked);
            }}
            mask={['(', /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]}
            style={[styles.input, { color: Colors[colorScheme].text }]}
            placeholder="(21) 99999-8888"
            placeholderTextColor="#A9C2BB"
            keyboardType="phone-pad"
          />

         <View style={styles.buttonContainer}>{isSaving ? (<ActivityIndicator size="large" color="#04D9A1" />) : (<TouchableOpacity style={styles.customButton} onPress={handleSalvar} disabled={isSaving}>
                   <ThemedText style={styles.customButtonText}>SALVAR DOAÇÃO</ThemedText>
             </TouchableOpacity>
           )}
         </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// Estilos limpos e organizados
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
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    top:-60
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
    color: 'white',
    lineHeight:40,
    top:-15
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: "#ffffffff",
  },
  input: {
    height: 50,
    borderColor: '#04D9A1',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    marginBottom: 16,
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
    marginTop: 24,
  },
});