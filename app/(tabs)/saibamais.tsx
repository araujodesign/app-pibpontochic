import { ThemedText } from '@/components/themed-text';
import { Entypo, Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect } from 'expo-router';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Image, ImageBackground, Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebaseConfig';

// Define a "forma" de um objeto de evento
interface Evento {
  id: string;
  titulo: string;
  descricao: string;
  bannerUrl: string;
  data: {
    toDate: () => Date;
  };
}

// Componente para renderizar cada banner de evento
const EventCard = ({ evento }: { evento: Evento }) => (
  <View style={styles.card}>
    <Image source={{ uri: evento.bannerUrl }} style={styles.cardImage} />
    <View style={styles.cardContent}>
      <ThemedText style={styles.cardTitle}>{evento.titulo}</ThemedText>
      <ThemedText style={styles.cardDate}>
        {evento.data.toDate().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </ThemedText>
      <ThemedText style={styles.cardDescription}>{evento.descricao}</ThemedText>
    </View>
  </View>
);

// Componente para o rodapé com as redes sociais
const SocialFooter = () => (
  <ImageBackground source={require('@/assets/images/patern.png')} // <-- COLOQUE O NOME DO SEU ARQUIVO AQUI
    resizeMode="cover" // <-- A MÁGICA PARA REPETIR O PADRÃO 
    style={styles.footer} imageStyle={{ opacity: 0.2 }} >
    <ThemedText style={styles.footerTitle}>Contatos e Redes Sociais</ThemedText>
    <View style={styles.socialIconsContainer}>
      <TouchableOpacity onPress={() => Linking.openURL('mailto:primeiraigrejabatistapontochic@gmail.com')}>
        <View style={[styles.socialButton, styles.emailBg]}>
          <Ionicons name="at-circle" size={32} color='#ff0800ff' />
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => Linking.openURL('https://instagram.com/pib.chic/?hl=pt-br')}>
        <View style={[styles.socialButton, styles.instagramBg]}>
          <Entypo name="instagram-with-circle" size={32} color='#C13584' />
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => Linking.openURL('https://facebook.com/pib.chic')}>
        <View style={[styles.socialButton, styles.facebookBg]}>
          <Ionicons name="logo-facebook" size={32} color="#3b5998" />
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => Linking.openURL('https://youtube.com/@pib.chic_canal')}>
        <View style={[styles.socialButton, styles.youtubeBg]}>
          <Ionicons name="logo-youtube" size={32} color='#ff0000ff' />
        </View> 
        </TouchableOpacity>
      
    </View>
  </ImageBackground>
);

export default function SaibaMaisScreen() {
  const { user } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollOffsetY = useRef(0);
  const fabAnimation = useRef(new Animated.Value(1)).current;
  const [isFabVisible, setIsFabVisible] = useState(true);

   useFocusEffect(
    useCallback(() => {
      let isActive = true; // Flag para saber se a tela ainda está ativa

      const fetchEventos = async () => {
        // Não precisamos do setLoading(true) aqui, pois o estado inicial já é true
        try {
          const eventosQuery = query(
            collection(db, "eventos"),
            where("data", ">=", new Date()),
            orderBy("data", "asc")
          );
          const querySnapshot = await getDocs(eventosQuery);
          const eventosList = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Evento[];
          
          // SÓ atualiza o estado se a tela ainda estiver em foco
          if (isActive) {
            setEventos(eventosList);
          }
        } catch (error) {
          console.error("Erro ao buscar eventos: ", error);
        } finally {
          // SÓ para o loading se a tela ainda estiver em foco
          if (isActive) {
            setLoading(false);
          }
        }
      };

      fetchEventos();

      // Esta é a função de "limpeza"
      return () => {
        isActive = false; // Avisa que a tela perdeu o foco ou foi desmontada
      };
    }, [])
  );
const hideFab = () => {
    setIsFabVisible(false);
    Animated.timing(fabAnimation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const showFab = () => {
    setIsFabVisible(true);
    Animated.timing(fabAnimation, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleScroll = (event: any) => {
    const currentOffsetY = event.nativeEvent.contentOffset.y;
    const previousOffsetY = scrollOffsetY.current;
    if (currentOffsetY > previousOffsetY && isFabVisible && currentOffsetY > 50) {
      hideFab();
    }
    if (currentOffsetY < previousOffsetY && !isFabVisible) {
      showFab();
    }
    scrollOffsetY.current = currentOffsetY;
  };
  if (loading) {
    return <View style={styles.containerLoading}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={eventos}
        renderItem={({ item }) => <EventCard evento={item} />}
        keyExtractor={item => item.id}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        ListHeaderComponent={<ThemedText type="title" style={styles.title}>Próximos Eventos</ThemedText>}
        ListFooterComponent={eventos.length > 0 ? <SocialFooter /> : null}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText>Nenhum evento futuro cadastrado.</ThemedText>
            <SocialFooter />
          </View>
        }
      />
      <Animated.View style={[styles.fabContainer, {
    transform: [{
      translateX: fabAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [150, 0]
      })
    }]
}]}>
  {user?.role === 'admin' && (
  <Link href="/adicionar-evento" asChild>
      <TouchableOpacity>
          <View style={styles.fab}>
              <Ionicons name="add" size={30} color="white" />
          </View>
      </TouchableOpacity>
  </Link>)}
</Animated.View>
    </View>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001e2dff' }, // background geral
  containerLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { marginTop: 40, marginBottom: 10, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30, left: 5 },
  card: {
    backgroundColor: "#02587aff", // base da foto
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000000ff', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
  },
  cardImage: { width: '100%', height: 180 },
  cardContent: { padding: 16 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  cardDate: { fontSize: 14, color: '#BED984', marginBottom: 8 }, // cor da data
  cardDescription: { fontSize: 16 },
  footer: { marginTop: 20, padding: 20, borderTopWidth: 10, borderTopColor: '#bed984', backgroundColor: '#02587aff' }, //linha de baixo //e cor do fundo
  footerTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color:'#ffffffff'},//titulo das redes
  socialIconsContainer: { flexDirection: 'row', justifyContent: 'space-around' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 50 },
  fabContainer:{
     position: 'absolute',
    right: 20,
    bottom: 40,
  },
  fab: {
    width: 60, height: 60, alignItems: 'center',
    justifyContent: 'center', backgroundColor: '#049DD9', //botão de adicionar
    borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOpacity: 0.3,
    shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
  },socialButton: {
    width: 60,
    height: 60,
    borderRadius: 30, // Bordas arredondadas
    justifyContent: 'center',
    alignItems: 'center',
    // Sombra para dar um efeito de profundidade
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  emailBg:{
    backgroundColor:'#ffffff'
  },
  instagramBg: {
    backgroundColor: '#ffffffff',
  },
  facebookBg: {
    backgroundColor: '#ffffffff',
  },
  youtubeBg:{
    backgroundColor: '#ffffffff',
  }
});