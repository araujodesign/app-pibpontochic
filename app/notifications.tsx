// app/notifications.tsx

import { ThemedText } from '@/components/themed-text';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Switch, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebaseConfig';

// Componente reutilizável para cada linha de configuração
const NotificationSetting = ({ label, value, onValueChange, disabled }: { label: string, value: boolean, onValueChange: (newValue: boolean) => void, disabled: boolean }) => {
  return (
    <View style={styles.settingRow}>
      <ThemedText style={styles.settingLabel}>{label}</ThemedText>
      <Switch
        trackColor={{ false: '#767577', true: '#04D9A1' }}
        thumbColor={value ? '#f4f3f4' : '#f4f3f4'}
        ios_backgroundColor="#3e3e3e"
        onValueChange={onValueChange}
        value={value}
        disabled={disabled}
      />
    </View>
  );
};

export default function NotificationsScreen() {
  const { user } = useAuth(); // Pega o usuário logado
  const [preferences, setPreferences] = useState({
    avisosGerais: true,
    novosEventos: true,
    lembretes: false,
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Busca as preferências do usuário no Firestore quando a tela abre
  useEffect(() => {
    const fetchPreferences = async () => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists() && docSnap.data().notificationPreferences) {
          setPreferences(docSnap.data().notificationPreferences);
        }
      }
      setLoading(false);
    };
    fetchPreferences();
  }, [user]);

  // Função para salvar a nova preferência
  const handleToggle = async (key: keyof typeof preferences, value: boolean) => {
    if (!user) return;

    setIsSaving(true);
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences); // Atualiza o estado visual imediatamente

    try {
      const userDocRef = doc(db, 'users', user.uid);
      // Salva o objeto inteiro de preferências no perfil do usuário
      await setDoc(userDocRef, { notificationPreferences: newPreferences }, { merge: true });
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar sua preferência.");
      // Reverte a mudança visual em caso de erro
      setPreferences(preferences);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>Notificações</ThemedText>
      <ThemedText style={styles.description}>
        Escolha quais notificações você deseja receber da sua igreja.
      </ThemedText>

      <View style={styles.settingsGroup}>
        <NotificationSetting 
          label="Avisos Gerais" 
          value={preferences.avisosGerais} 
          onValueChange={(value) => handleToggle('avisosGerais', value)}
          disabled={isSaving}
        />
        <NotificationSetting 
          label="Novos Eventos" 
          value={preferences.novosEventos} 
          onValueChange={(value) => handleToggle('novosEventos', value)}
          disabled={isSaving}
        />
        <NotificationSetting 
          label="Lembretes de Cultos" 
          value={preferences.lembretes} 
          onValueChange={(value) => handleToggle('lembretes', value)}
          disabled={isSaving}
        />
      </View>
      {isSaving && <ActivityIndicator style={{ marginTop: 20 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 24, 
    paddingTop: 80, 
    backgroundColor: '#001e2dff' 
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 17,
    color: '#A9C2BB',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 25,
  },
  settingsGroup: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingLabel: {
    fontSize: 16,
    color: 'white',
  },
});