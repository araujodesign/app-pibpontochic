import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { addDoc, collection, getDocs, Timestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import MaskInput, { Masks } from 'react-native-mask-input';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { db } from '../firebaseConfig';

interface Membro { id: string; nomeCompleto: string; }

const CATEGORIAS_DOACAO = [
  'Dízimos e Ofertas',
  'Missões',
  'Construção',
  'Ação Social',
  'Ministério Infantil',
  'Outros',
];

export default function AdicionarDoacaoScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';

  const [membros, setMembros] = useState<Membro[]>([]);
  const [membroSelecionado, setMembroSelecionado] = useState<string | undefined>();
  const [valor, setValor] = useState('');
  const [date, setDate] = useState(new Date());
  const [tipo, setTipo] = useState(CATEGORIAS_DOACAO[0]);
  const [comprovanteUri, setComprovanteUri] = useState<string | null>(null);
  
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Busca a lista de membros para preencher o seletor quando a tela abre
    const fetchMembros = async () => {
      const querySnapshot = await getDocs(collection(db, "membros"));
      const membrosList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Membro[];
      setMembros(membrosList);
    };
    fetchMembros();
  }, []);

  const pickComprovante = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });
    if (!result.canceled) {
      setComprovanteUri(result.assets[0].uri);
    }
  };
  
  const handleSalvar = async () => {
    if (!membroSelecionado || !valor) {
      Alert.alert("Atenção", "O membro e o valor são obrigatórios.");
      return;
    }
    setIsSaving(true);
    let comprovanteUrl = '';

    try {
      if (comprovanteUri) {
        const CLOUDINARY_CLOUD_NAME = 'dtolbupid'; // CONFIRA SEU CLOUD NAME
        const UPLOAD_PRESET = 'app_igreja_banners'; // CONFIRA SEU PRESET
        const formData = new FormData();
        formData.append('file', { uri: comprovanteUri, type: 'image/jpeg', name: 'comprovante.jpg' } as any);
        formData.append('upload_preset', UPLOAD_PRESET);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
        const data = await response.json();
        if (data.secure_url) {
          comprovanteUrl = data.secure_url;
        }
      }

      const membro = membros.find(m => m.id === membroSelecionado);
      await addDoc(collection(db, "doacoes"), {
        membroId: membroSelecionado,
        nomeMembro: membro?.nomeCompleto,
        valor: parseFloat(valor),
        data: Timestamp.fromDate(date),
        tipo: tipo,
        comprovanteUrl: comprovanteUrl,
      });

      Alert.alert("Sucesso!", "Doação registrada.");
      router.back();
    } catch (error) {
      console.error("Erro ao salvar doação:", error);
      Alert.alert("Erro", "Não foi possível registrar a doação.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
   <View style={styles.outerContainer}>
      <KeyboardAvoidingView 
        style={styles.innerContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <ScrollView>
        
          <ThemedText type="title" style={styles.pageTitle}>Doe aqui</ThemedText>

          <ThemedText style={styles.label}>Membro</ThemedText>
          <View style={[styles.pickerContainer, {borderColor: "#04D9A1"}]}>
            <Picker 
              selectedValue={membroSelecionado} 
              onValueChange={(itemValue) => setMembroSelecionado(itemValue)}
              style={{ color: "#A9C2BB" }}
              dropdownIconColor={"#04D9A1"}
            >
              <Picker.Item label="Selecione um membro..." value={undefined} />
              {membros.map((m) => <Picker.Item key={m.id} label={m.nomeCompleto} value={m.id} />)}
            </Picker>
          </View>

          <ThemedText style={styles.label}>Destino da Doação</ThemedText>
          <View style={[styles.pickerContainer, {borderColor: "#04D9A1"}]}>
            <Picker 
              selectedValue={tipo} 
              onValueChange={(itemValue) => setTipo(itemValue)} 
              style={{ color: "#A9C2BB" }}
              dropdownIconColor={"#04D9A1"}
            >
              {CATEGORIAS_DOACAO.map((cat) => <Picker.Item key={cat} label={cat} value={cat} />)}
            </Picker>
          </View>

          <ThemedText style={styles.label}>Valor (R$)</ThemedText>
          <MaskInput
            style={[styles.input, { color: "#04D9A1", borderColor:"#04D9A1" }]}
            placeholderTextColor={"#A9C2BB"} // Cor do placeholder
            value={valor}
            onChangeText={(masked, unmasked) => setValor(unmasked)}
            mask={Masks.BRL_CURRENCY}
            keyboardType="numeric"
            placeholder="R$ 0,00"
          />

          <ThemedText style={styles.label}>Data da Doação</ThemedText>
          <TouchableOpacity onPress={() => setDatePickerVisibility(true)} style={[styles.input, {borderColor: "#04D9A1"}]}>
              <ThemedText style={{color: "#A9C2BB"}}>
                  {date.toLocaleDateString('pt-BR')}
              </ThemedText>
          </TouchableOpacity>

          <ThemedText style={styles.label}>Comprovante (Opcional)</ThemedText>
          <TouchableOpacity style={styles.imagePicker} onPress={pickComprovante}>
            {comprovanteUri ? (
              <Image source={{ uri: comprovanteUri }} style={styles.comprovantePreview} />
            ) : (
              <>
                <Ionicons name="camera-outline" size={30} color="#001e2dff" />
                <ThemedText style={{color: '#001e2dff'}}>Anexar Comprovante</ThemedText>
              </>
            )}
          </TouchableOpacity>

          <DateTimePickerModal isVisible={isDatePickerVisible} mode="date" onConfirm={(d) => { setDate(d); setDatePickerVisibility(false); }} onCancel={() => setDatePickerVisibility(false)} date={date} />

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

const styles = StyleSheet.create({
  outerContainer:{
    flex: 1,
    backgroundColor: '#001e2dff',
  },
  innerContainer: {paddingLeft:15, paddingRight:15, paddingTop:20
  },
  pageTitle: { marginBottom: 5, paddingTop:20 },
  label: { fontSize: 16, marginBottom: 10, marginTop: 15, fontWeight: '600', color:'#ffffffff' },
  input: {
    height: 50, borderWidth: 1, borderRadius: 8,
    paddingHorizontal: 10, fontSize: 16, justifyContent: 'center',
  },
  pickerContainer: { borderColor: '#04D9A1', borderWidth: 1, borderRadius: 8, justifyContent: 'center' },
  buttonContainer: { marginTop: 32 },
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
  imagePicker: {
    height: 100, width: '100%', backgroundColor: '#04D9A1',
    borderRadius: 8, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '"#04d9a1"', borderStyle: "solid",
  },
  comprovantePreview: {
    width: '100%', height: '100%', borderRadius: 8, resizeMode: 'contain',
  },
});