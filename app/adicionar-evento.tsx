import { ThemedText } from '@/components/themed-text';
import { db } from '@/firebaseConfig';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRouter } from 'expo-router';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function AdicionarEventoScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
  const [isSaving, setIsSaving] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  // Hook para o botão "Voltar" do Android funcionar corretamente
  useEffect(() => {
    console.log("ADICIONANDO listener do BackHandler na tela Adicionar Evento.");

    const backAction = () => {
    console.log("Botão VOLTAR do Android foi pressionado! Usando o truque do setTimeout.");

    // A ação de voltar é adiada por um instante minúsculo.
    // Isso dá tempo para o 'return true' ser processado primeiro.
    setTimeout(() => {
        router.back();
    }, 0);

    return true; // Este 'true' é a parte mais importante e acontece imediatamente.
};

    const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
    );

    // Esta é a função de limpeza
    return () => {
        console.log("REMOVENDO listener do BackHandler da tela Adicionar Evento.");
        backHandler.remove();
    };
}, [router]); // Adicionamos 'router' como dependência para garantir a estabilidade

  // Funções para o novo seletor de data
  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirmDate = (selectedDate: Date) => {
    setDate(selectedDate);
    hideDatePicker();
  };

  // Função para escolher a imagem da galeria
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Atenção", "É preciso dar permissão para acessar a galeria!");
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });
    if (!pickerResult.canceled) {
      setImageUri(pickerResult.assets[0].uri);
    }
  };

  // Função para salvar o evento
  const handleSalvar = async () => {
    if (!titulo || !imageUri) {
      Alert.alert("Atenção", "O título e o banner são obrigatórios.");
      return;
    }
    setIsSaving(true);
    try {
      const CLOUDINARY_CLOUD_NAME = 'dtolbupid'; // SEU CLOUD NAME
      const UPLOAD_PRESET = 'app_igreja_banners'; // SEU PRESET
      
      const formData = new FormData();
      formData.append('file', { uri: imageUri, type: 'image/jpeg', name: 'banner.jpg' } as any);
      formData.append('upload_preset', UPLOAD_PRESET);
      
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      
      if (!data.secure_url) {
        throw new Error('Falha no upload do banner para a Cloudinary.');
      }
      const bannerUrl = data.secure_url;
      
      await addDoc(collection(db, "eventos"), {
        titulo: titulo,
        descricao: descricao,
        bannerUrl: bannerUrl,
        data: Timestamp.fromDate(date),
      });

      Alert.alert("Sucesso!", "Novo evento cadastrado.");
      router.back();

    } catch (error) {
      console.error("Erro ao salvar evento: ", error);
      Alert.alert("Erro", "Não foi possível cadastrar o evento.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.contentScrollView}>
          <ThemedText type="title" style={styles.title}>Criar Evento</ThemedText>
          
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.bannerPreview} />
            ) : (
              <>
                <Ionicons name="camera" size={40} color="#001e2dff" />
                <ThemedText style={{marginTop: 10, color: '#001e2dff'}}>Enviar o Banner</ThemedText>
              </>
            )}
          </TouchableOpacity>

          <ThemedText style={styles.label}>Título do Evento</ThemedText>
          <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ex: Culto de Domingo" placeholderTextColor='#A9C2BB'/>
          
          <ThemedText style={styles.label}>Descrição do Evento</ThemedText>
          <TextInput style={[styles.input, {height: 100, textAlignVertical: 'top', paddingTop: 10}]} value={descricao} onChangeText={setDescricao} multiline placeholder="Detalhes sobre o evento..." placeholderTextColor="#A9C2BB"/>
          
          <ThemedText style={styles.label}>Data e Hora do Evento</ThemedText>
          <TouchableOpacity onPress={showDatePicker} style={styles.input}>
            <ThemedText style={{ color: '#A9C2BB' }}>{date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</ThemedText>
          </TouchableOpacity>
          
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="datetime"
            onConfirm={handleConfirmDate}
            onCancel={hideDatePicker}
            date={date}
            locale="pt_BR"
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
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer:{
    flex: 1,
    backgroundColor: '#001e2dff', padding:20
  },
   contentScrollView: {
    paddingTop: 30, // Reduzido o espaço no topo
    paddingBottom: 20
  },
  innerContainer: {paddingLeft:15, paddingRight:15, paddingTop:20
  },
  container: { flex: 1 },
  titleContainer: {  marginBottom: 5, paddingTop:20 },
  title:{}
  ,
  label: { color:"#ffffff", fontSize: 16, marginBottom: 8, marginTop: 16, fontWeight: '600' },
  input: {
    height: 50,
    borderColor: '#04D9A1',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    justifyContent: 'center',
  },
  imagePicker: {
    height: 180,
    width: '100%',
    backgroundColor: '#04D9A1',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
    borderWidth: 2,
    borderColor: '#04D9A1',
    borderStyle: 'solid',
  },
  bannerPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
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