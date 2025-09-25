import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';


// Componente para cada linha de opção no menu de perfil
const ProfileMenuItem = ({ 
  icon, 
  text, 
  onPress, 
  isLogout = false,
  iconColor, // <-- NOVA PROP
  iconBackgroundColor // <-- NOVA PROP
}: { 
  icon: keyof typeof Ionicons.glyphMap, 
  text: string, 
  onPress: () => void, 
  isLogout?: boolean,
  iconColor?: string, // <-- NOVO TIPO
  iconBackgroundColor?: string // <-- NOVO TIPO
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={[
      styles.iconContainer, 
      isLogout && styles.logoutIconContainer,
      // Se uma cor de fundo foi passada, usa ela
      iconBackgroundColor && { backgroundColor: iconBackgroundColor } 
    ]}>
      <Ionicons 
        name={icon} 
        size={22} 
        // Se for logout, a cor é branca. Senão, usa a cor passada ou o azul padrão.
        color={isLogout ? 'white' : iconColor || '#007AFF'} 
      />
    </View>
    <ThemedText style={[styles.menuText, isLogout && styles.logoutText]}>{text}</ThemedText>
    {!isLogout && <Ionicons name="chevron-forward" size={22} color="#C7C7CD" />}
  </TouchableOpacity>
);

export default function PerfilScreen() {
  const { user } = useAuth();
   const router = useRouter();

  const handleLogout = () => {
    signOut(auth).catch(error => Alert.alert("Erro", "Não foi possível sair."));
  };

  return (
    <ScrollView style={styles.container}>
      {/* Seção do Cabeçalho do Perfil */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <ThemedText style={styles.avatarText}>
            {user?.email?.[0].toUpperCase()}
          </ThemedText>
        </View>
        <ThemedText type="title" style={styles.emailText}>{user?.email}</ThemedText>
        <ThemedText style={styles.roleText}>{user?.role === 'admin' ? 'Administrador' : 'Membro'}</ThemedText>
      </View>
      
      {/* Seção de Menu de Opções */}
       <View style={styles.menuSection}>
        <ProfileMenuItem 
          icon="person-outline" 
          text="Editar Meus Dados" 
          onPress={() => router.push('/edit-profile')} // <-- MUDANÇA AQUI
        />
        <ProfileMenuItem 
          icon="notifications-outline" 
          text="Notificações" 
          onPress={() => router.push('/notifications')} // <-- MUDANÇA AQUI
        />
        <ProfileMenuItem 
          icon="lock-closed-outline" 
          text="Segurança e Senha" 
          onPress={() => router.push('/security')} // <-- MUDANÇA AQUI
        />
      </View>
      
      {/* Seção de Logout */}
      <View style={styles.menuLoggout}>
        <ProfileMenuItem 
          icon="log-out-outline" 
          text="Sair (Logout)" 
          onPress={handleLogout} 
          isLogout // Marca este item como sendo o de logout
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#001621ff', // Fundo neutro
  },
  profileHeader: {
    padding: 30,
    backgroundColor: '#00448dff',
    alignItems: 'center',
    borderBottomWidth: 25,
    borderBottomColor: '#00448dff',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#04D9A1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    top:15
  },
  avatarText: {
    color: 'white',
    fontSize: 40,
    fontWeight: 'bold',
  },
  emailText:{
    fontSize: 20,
    fontWeight: '600',
    top:32,
  },
  roleText: {
    fontSize: 16,
    color: '#A9C2BB',
    marginTop: 4,
    textTransform: 'capitalize',
    top:23,
    fontWeight:'400',
    fontStyle:'italic'
  },
  menuSection: {
    marginTop: 24,
  },
  menuItem: {
    backgroundColor: '#001e2dff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 30,
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderColor: '#001e2dff', top:25},
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#001e2dff',
    marginRight: 16,
  },
  menuText: {
    flex: 1, // Faz o texto ocupar o espaço disponível
    fontSize: 17,
    fontWeight:'600'
  },
  menuLoggout:{
 top:25

  },
  logoutIconContainer: {
    backgroundColor: '#FF3B30', // Fundo vermelho para logout
  },
  logoutText: {
    color: '#ffff',
    fontWeight:'600' // Texto vermelho para logout
  },
});