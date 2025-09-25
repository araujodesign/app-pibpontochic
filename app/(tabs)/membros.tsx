// app/(tabs)/membros.tsx

// ----- VERIFIQUE SEUS IMPORTS -----
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import React, { useCallback, useRef, useState } from 'react'; // <-- useRef com "u" minúsculo
import { Animated, FlatList, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext'; // Verifique o caminho
import { db } from '../../firebaseConfig';

interface Membro {
  id: string;
  nomeCompleto: string;
  telefone?: string;
}

export default function MembrosScreen() {
  const { user } = useAuth();
  const [membros, setMembros] = useState<Membro[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollOffsetY = useRef(0);
  const fabAnimation = useRef(new Animated.Value(1)).current;
  const [isFabVisible, setIsFabVisible] = useState(true);

  useFocusEffect(
    useCallback(() => {
    const fetchMembros = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, "membros"));
        const membrosList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Membro[];
        setMembros(membrosList);
      } catch (error) {
        console.error("Erro ao buscar membros: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMembros();
  }, [])
);

  // ----- VERIFIQUE SE ESTAS FUNÇÕES EXISTEM -----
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
  
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return '';
    if (phone.length === 11) return `(${phone.substring(0, 2)}) ${phone.substring(2, 7)}-${phone.substring(7)}`;
    if (phone.length === 10) return `(${phone.substring(0, 2)}) ${phone.substring(2, 6)}-${phone.substring(6)}`;
    return phone;
  };
  // -------------------------------------------

  const filteredMembros = membros.filter(membro =>
    membro.nomeCompleto.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dentro de MembrosScreen, mas antes do 'return' principal
const renderItem = ({ item }: { item: Membro }) => {
  // O conteúdo visual do cartão
  const cardContent = (
    <View style={styles.card}>
      <View style={styles.cardAvatar}>
        <ThemedText style={styles.cardAvatarText}>{item.nomeCompleto.substring(0, 1)}</ThemedText>
      </View>
      <View style={styles.cardInfo}>
        <ThemedText style={styles.cardTitle} numberOfLines={1}>{item.nomeCompleto}</ThemedText>
        {item.telefone && <ThemedText style={styles.cardSubtitle}>{formatPhoneNumber(item.telefone)}</ThemedText>}
      </View>
      {/* Mostra a seta apenas para admins */}
      {user?.role === 'admin' && <Ionicons name="chevron-forward" size={24} color="#C7C7CD" />}
    </View>
  );

  // Se for admin, o cartão é um link clicável
  if (user?.role === 'admin') {
    return (
      <Link href={{ pathname: "/edit-member", params: { memberId: item.id } }} asChild>
        <TouchableOpacity>{cardContent}</TouchableOpacity>
      </Link>
    );
  }

  // Se for usuário comum, o cartão não é clicável
  return cardContent;
};

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>Lista de Membros</ThemedText>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#ffffffff" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar membro..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#8E8E93"
        />
      </View>

      <FlatList
        data={filteredMembros}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
        onScroll={handleScroll}
        scrollEventThrottle={16}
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
        <Link href="/adicionar-membro" asChild>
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

// ----- VERIFIQUE SE SEUS ESTILOS ESTÃO COMPLETOS -----
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001e2dff',
  },
  containerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginTop: 60,
    marginBottom: 20,
    marginLeft: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffff',
    borderRadius: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  searchIcon: {
    marginRight: 8,
    color:'#000000ff'
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },
  list: {
    width: '100%',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#02587aff',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardAvatarText: {
    color: '#001e2dff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '300',
    color:'#ffffff'
  },
  cardSubtitle: {
    fontSize: 15,
    color: '#04d9b9ff',
    marginTop: 2,
    fontWeight:'500'
  },
  fabContainer: {
    position: 'absolute',
    right: 30,
    bottom: 30,
  },
  fab: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#049dd9',
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});