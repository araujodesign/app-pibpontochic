// app/(tabs)/doacoes.tsx

import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect } from 'expo-router';
import { collection, getDocs, orderBy, query, Timestamp } from 'firebase/firestore';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native'; // <-- IMPORT DO LINKING CORRIGIDO
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebaseConfig';

interface Doacao {
  id: string;
  nomeMembro: string;
  valor: number;
  data: Timestamp;
  tipo: string;
  comprovanteUrl?: string; // A '?' torna o campo opcional
}

const DonationCard = ({ item }: { item: Doacao }) => (
  
  <Link href={{ pathname: "/detalhes-doacao", params: { doacaoId: item.id } }} asChild>
    <TouchableOpacity>
      <View style={styles.card}>
        <View style={styles.cardIcon}>
          <Ionicons name="heart" size={30} color="#c02c2cff" />
        </View>
        <View style={styles.cardInfo}>
          <ThemedText style={styles.cardTitle} numberOfLines={1}>{item.nomeMembro}</ThemedText>
          <ThemedText style={styles.cardSubtitle} numberOfLines={1}>{item.tipo}</ThemedText>
          <ThemedText style={styles.cardDate}>
            {item.data.toDate().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
          </ThemedText>
        </View>
           <Ionicons name="chevron-forward" size={24} color="#bed984" />
      </View>
    </TouchableOpacity>
  </Link>
);

export default function DoacoesScreen() {
  const { user } = useAuth();
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  useFocusEffect(
    useCallback(() => {
      const fetchDoacoes = async () => {
        setLoading(true);
        try {
          const doacoesQuery = query(collection(db, "doacoes"), orderBy("data", "desc"));
          const querySnapshot = await getDocs(doacoesQuery);
          const doacoesList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Doacao[];
          setDoacoes(doacoesList);
        } catch (error) {
          console.error("Erro ao buscar doações: ", error);
        } finally {
          setLoading(false);
        }
      };
      fetchDoacoes();
    }, [])
  );

  const filteredDoacoes = doacoes.filter(doacao =>
    doacao.nomeMembro.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <View style={styles.containerLoading}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>Histórico de Doações</ThemedText>
   <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar doações por membro..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#8E8E93"
        />
      </View>

      <FlatList
        data={filteredDoacoes} // <-- Usa a lista filtrada
        renderItem={({ item }) => <DonationCard item={item} />}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText>Nenhuma doação encontrada.</ThemedText>
          </View>
        }
      />
      {user?.role === 'admin' && (
      <Link href="/adicionar-doacao" asChild>
        <TouchableOpacity style={styles.fab}>
          <Ionicons name="add" size={30} color="white" />
        </TouchableOpacity>
      </Link>)}
    </View>
  );
}


const styles = StyleSheet.create({
  // ... Seus estilos aqui ...
  container: { flex: 1, backgroundColor: '#001e2dff' },
  containerLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { marginTop: 60, marginBottom: 20, marginLeft: 20 },
  searchContainer:{flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    borderRadius: 10, marginHorizontal: 20, marginBottom: 20, paddingHorizontal: 10,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 40, fontSize: 16 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  card: {
    backgroundColor: '#02587aff', flexDirection: 'row', alignItems: 'center',
    padding: 16, marginHorizontal: 20, marginBottom: 12, borderRadius: 12, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2,
  },
  cardIcon: {
    backgroundColor: '#e8f5e9', width: 50, height: 50, borderRadius: 25,
    justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 17, fontWeight: '300' },
  cardSubtitle: { fontSize: 14, color: '#04d9b9ff', marginTop: 2, fontWeight: '800' },
  cardDate: { fontSize: 13, color: '#bed984', marginTop: 4, fontWeight:'500' },
  rightSide: { alignItems: 'flex-end' },
  cardValue: { fontSize: 17, fontWeight: 'bold', color: '#00e235ff' },
  fab: {
    position: 'absolute', width: 60, height: 60, alignItems: 'center',
    justifyContent: 'center', right: 30, bottom: 30, backgroundColor: '#049dd9',
    borderRadius: 30, elevation: 8,
  },
});