// app/edit-member.tsx

import { ThemedText } from '@/components/themed-text';
import { useLocalSearchParams, useRouter } from 'expo-router'; // Importa o useLocalSearchParams
import { doc, getDoc, updateDoc } from 'firebase/firestore'; // Importa funções de update
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import MaskInput from 'react-native-mask-input';
import { db } from '../firebaseConfig';
// ... outros imports

export default function EditMemberScreen() {
  const router = useRouter();
  const { memberId } = useLocalSearchParams<{ memberId: string }>(); // Pega o ID da rota
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);


  // Busca os dados do membro ao carregar a tela
  useEffect(() => {
    if (!memberId) return;

    const fetchMemberData = async () => {
      try {
        const memberRef = doc(db, "membros", memberId);
        const docSnap = await getDoc(memberRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setNome(data.nomeCompleto);
          setTelefone(data.telefone);
        } else {
          Alert.alert("Erro", "Membro não encontrado.");
          router.back();
        }
      } catch (error) {
        console.error("Erro ao buscar dados do membro:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMemberData();
  }, [memberId]); 

  // Função para ATUALIZAR os dados
  const handleSalvar = async () => {
    if (!nome.trim() || !memberId) return;

    setIsSaving(true);
    try {
      const memberRef = doc(db, "membros", memberId);
      await updateDoc(memberRef, {
        nomeCompleto: nome,
        telefone: telefone,
      });

      Alert.alert("Sucesso!", "Dados do membro atualizados.");
      router.back();

    } catch (error) {
      console.error("Erro ao atualizar documento: ", error);
      Alert.alert("Erro", "Não foi possível atualizar os dados.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  }

 return (
     <KeyboardAvoidingView style={styles.container} behavior= {Platform.OS === 'ios' ? 'padding' : 'height'}> 
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <ThemedText type="title">Editar Membro</ThemedText>
      
      <ThemedText style={styles.label}>Nome Completo</ThemedText>
      <TextInput // Usando um TextInput normal para o nome
          value={nome}
          onChangeText={setNome}
          style={[styles.input, { color: 'white' }]} // Assumindo tema escuro, ajuste se necessário
          placeholderTextColor="#8E8E93"
          placeholder="Nome completo do membro"
      />

      <ThemedText style={styles.label}>Telefone</ThemedText>
      <MaskInput // Usando o MaskInput para o telefone
          value={telefone}
          onChangeText={(masked, unmasked) => setTelefone(unmasked)}
          mask={['(', /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]}
          style={[styles.input, { color: 'white' }]} // Assumindo tema escuro
          keyboardType="phone-pad"
          placeholderTextColor="#8E8E93"
          placeholder="(21) 99999-8888"
      />

      <View style={{marginTop: 20}}>
        <Button 
          title={isSaving ? "Salvando..." : "Salvar Alterações"} 
          onPress={handleSalvar} 
          disabled={isSaving} 
        />
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#000000ff',
    justifyContent: "center"
    
    
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    marginTop: 16,
    color:"#ffffffff",
  },
  input: {
    height: 50,
    borderColor: '#0066b99a',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,

  },
  buttonContainer: {
    bottom:40,
    top: 40
  }, 
  logoContainer: {
    height:'30%',
    alignItems: 'center', // Centraliza a logo horizontalmente
    top: -50
    // Dá um espaço entre a logo e o título
  },
  logo: {
    width: 200,
    height: 200,
    resizeMode: "contain", // Garante que a logo não seja distorcida
  }
  
});