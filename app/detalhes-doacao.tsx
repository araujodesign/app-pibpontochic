// app/detalhes-doacao.tsx

import { ThemedText } from '@/components/themed-text';
import { useLocalSearchParams } from 'expo-router';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { db } from '../firebaseConfig';

interface DoacaoDetalhes {
  nomeMembro: string;
  valor: number;
  data: Timestamp;
  tipo: string;
  comprovanteUrl?: string;
}

export default function DetalhesDoacaoScreen() {
  const { doacaoId } = useLocalSearchParams<{ doacaoId: string }>();
  const [doacao, setDoacao] = useState<DoacaoDetalhes | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!doacaoId) return;

    const fetchDetalhes = async () => {
      try {
        const docRef = doc(db, "doacoes", doacaoId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setDoacao(docSnap.data() as DoacaoDetalhes);
        }
      } catch (error) {
        console.error("Erro ao buscar detalhes da doação:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetalhes();
  }, [doacaoId]);

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  }

  if (!doacao) {
    return <View style={styles.container}><ThemedText>Doação não encontrada.</ThemedText></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.infoBlock}>
        <ThemedText style={styles.label}>Membro</ThemedText>
        <ThemedText style={styles.value}>{doacao.nomeMembro}</ThemedText>
      </View>
      <View style={styles.infoBlock}>
        <ThemedText style={styles.label}>Valor</ThemedText>
        <ThemedText style={styles.valueValor}>
          {(doacao.valor /100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </ThemedText>
      </View>
      <View style={styles.infoBlock}>
        <ThemedText style={styles.label}>Data</ThemedText>
        <ThemedText style={styles.value}>
          {doacao.data.toDate().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}
        </ThemedText>
      </View>
      <View style={styles.infoBlock}>
        <ThemedText style={styles.label}>Destino</ThemedText>
        <ThemedText style={styles.value}>{doacao.tipo}</ThemedText>
      </View>
      {!!doacao.comprovanteUrl && (
        <View style={styles.infoBlock}>
          <ThemedText style={styles.label}>Comprovante</ThemedText>
          <TouchableOpacity onPress={() => Linking.openURL(doacao.comprovanteUrl!)}>
            <Image source={{ uri: doacao.comprovanteUrl }} style={styles.comprovante} />
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor:'#001e2dff' },
  infoBlock: { marginBottom: 24 },
  label: { fontSize: 18, fontWeight:'600', color: '#ffff', marginBottom: 4 },
  value: { fontSize: 16, color:'#A9C2BB' },
  valueValor: { fontSize: 16, fontWeight:'900', color: '#04D9A1' },
  comprovante: {
    width: '100%',
    height: 300,
    resizeMode: 'contain',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#04D9A1',
  },
});