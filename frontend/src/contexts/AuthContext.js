import React, { createContext, useContext, useState } from 'react';
import { authAPI, tokenStorage } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(false);

  async function login(email, senha) {
    setCarregando(true);
    try {
      const dados = await authAPI.login(email, senha);
      tokenStorage.set(dados.token);
      setUsuario(dados.usuario);
      return { sucesso: true };
    } catch (erro) {
      return { sucesso: false, mensagem: erro.message };
    } finally {
      setCarregando(false);
    }
  }

  function logout() {
    tokenStorage.clear();
    setUsuario(null);
  }

  const isAdmin = usuario?.perfil === 'ADMIN';

  return (
    <AuthContext.Provider value={{ usuario, isAdmin, login, logout, carregando }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
