// Importa as funções necessárias do SDK do Firebase
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Cole aqui as suas credenciais do Firebase que você copiou do site
const firebaseConfig = {
  apiKey: "AIzaSyBCGYq6gCVMykrqk0hkclOR7SbZzW5k0zA",
  authDomain: "apppibpc.firebaseapp.com",
  projectId: "apppibpc",
  storageBucket: "apppibpc.firebasestorage.app",
  messagingSenderId: "684624686250",
  appId: "1:684624686250:web:c032a71e7da72644c574d3",
  measurementId: "G-6CQTKL2Y7Q"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta os serviços do Firebase que você vai usar no resto do app
// O 'db' é para o banco de dados Firestore
export const db = getFirestore(app);
// O 'auth' é para a autenticação/login (usaremos depois)
export const auth = getAuth(app);