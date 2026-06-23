import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const { login, carregando } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function handleLogin() {
    setErro('');
    if (!email || !senha) {
      setErro('Preencha email e senha.');
      return;
    }
    const resultado = await login(email.trim(), senha);
    if (!resultado.sucesso) {
      setErro(resultado.mensagem);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.logo}>📦</Text>
          <Text style={styles.titulo}>Estoque SENAI</Text>
          <Text style={styles.subtitulo}>Sistema Distribuído de Controle de Estoque</Text>
        </View>

        {erro ? <Text style={styles.erroText}>{erro}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#94a3b8"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.botao, carregando && styles.botaoDesabilitado]}
          onPress={handleLogin}
          disabled={carregando}
        >
          {carregando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.botaoTexto}>Entrar</Text>
          }
        </TouchableOpacity>

        <View style={styles.credenciaisDemo}>
          <Text style={styles.demoTitulo}>Credenciais de teste:</Text>
          <TouchableOpacity onPress={() => { setEmail('admin@senai.com'); setSenha('admin123'); }}>
            <Text style={styles.demoItem}>admin@senai.com / admin123</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setEmail('joao@senai.com'); setSenha('func123'); }}>
            <Text style={styles.demoItem}>joao@senai.com / func123</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 32,
    width: '100%',
    maxWidth: 420,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  header: { alignItems: 'center', marginBottom: 28 },
  logo: { fontSize: 48, marginBottom: 8 },
  titulo: { fontSize: 26, fontWeight: '700', color: '#f1f5f9', letterSpacing: 0.5 },
  subtitulo: { fontSize: 12, color: '#64748b', marginTop: 4, textAlign: 'center' },
  erroText: {
    backgroundColor: '#450a0a',
    color: '#fca5a5',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    padding: 14,
    color: '#f1f5f9',
    fontSize: 15,
    marginBottom: 14,
  },
  botao: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  credenciaisDemo: {
    marginTop: 24,
    padding: 14,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  demoTitulo: { color: '#64748b', fontSize: 11, marginBottom: 8, fontWeight: '600', textTransform: 'uppercase' },
  demoItem: { color: '#60a5fa', fontSize: 13, paddingVertical: 4 },
});
