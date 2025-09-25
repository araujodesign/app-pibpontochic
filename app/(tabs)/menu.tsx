import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { Href, Link, useFocusEffect } from 'expo-router';
import { collection, doc, getDocs, limit, orderBy, query, setDoc, Timestamp, where } from 'firebase/firestore';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../../firebaseConfig';

// --- LÓGICA PARA REGISTRAR O DISPOSITIVO PARA NOTIFICAÇÕES ---
async function registerForPushNotificationsAsync() {
  let token;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Se não tivermos permissão, vamos pedir ao usuário
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Se o usuário recusar, saímos da função
  if (finalStatus !== 'granted') {
    console.log('Permissão para notificações não concedida!');
    return;
  }
  
  // Pega o token único que identifica este dispositivo
  try {
    const expoPushToken = await Notifications.getExpoPushTokenAsync({
      projectId: 'SEU_PROJECT_ID_AQUI', // <-- SUBSTITUA AQUI
    });
    token = expoPushToken.data;
    console.log("Seu Expo Push Token:", token);
  } catch (e) {
    console.error("Erro ao obter o Expo Push Token", e);
    return;
  }

  // Configurações visuais para notificações no Android
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }
  return token;
}

// Interface para o evento em destaque
interface EventoDestaque {
  titulo: string;
  data: Timestamp;
}

// Componente reutilizável para cada cartão do menu
const MenuCard = ({ href, icon, title, description }: { href: Href, icon: keyof typeof Ionicons.glyphMap, title: string, description: string }) => (
  <Link href={href} asChild>
    <TouchableOpacity style={styles.menuCard}>
      <Ionicons name={icon} size={32} color="#007AFF" style={styles.menuCardIcon} />
      <ThemedText style={[styles.menuCardTitle, {color:"#049dd9"}]}>{title}</ThemedText>
      <ThemedText style={[styles.menuCardDescription, {color:'#71912cff'}]}>{description}</ThemedText>
    </TouchableOpacity>
  </Link>
);

export default function MenuScreen() {
  const [nextEvent, setNextEvent] = useState<EventoDestaque | null>(null);
  const [loading, setLoading] = useState(true);

  // --- PEDE A PERMISSÃO PARA NOTIFICAÇÕES E SALVA O TOKEN ---
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      const currentUser = auth.currentUser;
      
      if (token && currentUser) {
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          await setDoc(userDocRef, { pushToken: token }, { merge: true });
        } catch (error) {
          console.error("Erro ao salvar o push token no Firestore:", error);
        }
      }
    };
    setupNotifications();
  }, []); // O array vazio [] garante que rode só uma vez

  // Busca o próximo evento quando a tela foca
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchNextEvent = async () => {
        if (!isActive) return;
        setLoading(true);
        try {
          const eventosQuery = query(
            collection(db, "eventos"),
            where("data", ">=", new Date()),
            orderBy("data", "asc"),
            limit(1)
          );
          const querySnapshot = await getDocs(eventosQuery);
          
          if (isActive) {
            if (!querySnapshot.empty) {
              setNextEvent(querySnapshot.docs[0].data() as EventoDestaque);
            } else {
              setNextEvent(null);
            }
          }
        } catch (error) {
          console.error("Erro ao buscar próximo evento: ", error);
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };

      fetchNextEvent();

      return () => {
        isActive = false;
      };
    }, [])
  );


  return (
    <ScrollView style={styles.container}>
        <View style={styles.headerWrapper}>
  <Image source={require('@/assets/images/logohorizontal.png')} style={styles.logo} />
      <ImageBackground
          source={require('@/assets/images/patern.png')} // <-- Sua imagem de fundo
          style={styles.imageBackground}
          imageStyle={{ tintColor:'#ffffff', opacity: 0.1, // Opacidade da imagem de fundo
          borderBottomLeftRadius: 30, borderBottomRightRadius: 30}} // <-- BORDA ARREDONDADA NA IMAGEM
      >
        </ImageBackground> 
      </View>
    


      {/* Card de Destaque do Próximo Evento */}
      <View style={styles.highlightSection}>
        <ThemedText style={styles.sectionTitle}>Próximo Evento</ThemedText>
        {loading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : nextEvent ? (
          <View style={styles.highlightCard}>
            <Ionicons name="sparkles-sharp" size={24} color="#FFD700" />
            <View style={styles.highlightTextContainer}>
              <ThemedText style={[styles.highlightTitle, {color:'#049dd9'}]}>{nextEvent.titulo}</ThemedText>
              <ThemedText style={[styles.highlightDate, {color:'#71912cff'}]}>
                {nextEvent.data.toDate().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </ThemedText>
            </View>
          </View>
        ) : (
          <ThemedText style={styles.noEventText}>Nenhum evento futuro agendado.</ThemedText>
        )}
      </View>

      {/* Grade de Navegação */}
      <View style={styles.gridContainer}>
 
  <MenuCard href="/doacoes" icon="heart-sharp" title="Doações" description="Ver histórico" />
  <MenuCard href="/membros" icon="people-sharp" title="Membros" description="Visualizar membros" />
  <MenuCard href="/saibamais" icon="newspaper-sharp" title="Informativo" description="Eventos e contatos" />
   <MenuCard href="/perfil" icon="person-circle" title="Meu perfil" description="Configurações" />
</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#003145ff',
  },
  imageBackground: {
    backgroundColor: '#007AFF',
    width: 400,
    height: 260, // Altura do fundo azul
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    justifyContent: 'flex-end', // Alinha os textos na parte de baixo
    alignItems: 'center',
    paddingBottom: 20, // Espaço para os textos não colarem na borda

  },
  logoContainer: {
    alignItems: 'center', // Centraliza a logo horizontalmente
    marginTop: 10, // Espaço do topo da tela
    marginBottom: 0, // Espaço entre a logo e o cabeçalho azul
  },
  logo:{
    width: 250, // Largura da logo (ajuste conforme precisar)
    height: 170, // Altura da logo (ajuste conforme precisar)
    resizeMode: 'contain', // Garante que a logo inteira apareça sem distorcer
    alignItems:'center',
    top: 95,
    position:'absolute',
    zIndex: 1
  },  
  headerWrapper:{
    backgroundColor: '#007AFF', // Cor de fundo do retângulo (azul)
    marginTop: -90, // Preenchimento vertical para o retângulo
    borderBottomLeftRadius: 30, // Cantos arredondados
    borderBottomRightRadius: 30, // Cantos arredondados
    marginBottom: 20, // Espaço abaixo do retângulo e antes da próxima seção
    // Remover paddingHorizontal se o ImageBackground já tiver padding
    paddingHorizontal: 20,
    alignItems: 'center',
     // Centraliza o texto horizontalmente dentro do retângulo
  },
  highlightSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color:"#ffffff"
  },
  highlightCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5,
  },
  highlightTextContainer: {
    marginLeft: 16,
    flex: 1, // Garante que o texto quebre a linha se for muito grande
  },
  highlightTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  highlightDate: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  noEventText: {
    fontSize: 16,
    color: '#888',
    padding: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '48%', // Quase metade da tela, para criar 2 colunas
    padding: 20,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5,
  },
  menuCardIcon: {
    marginBottom: 12,
  },
  menuCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  menuCardDescription: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
});