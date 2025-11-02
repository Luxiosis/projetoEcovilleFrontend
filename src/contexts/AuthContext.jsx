// src/contexts/AuthContext.jsx
import { createContext, useContext, useState } from 'react';
import api from '../services/api';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = async (nomeDeUsuario, senha) => {
    try {
      const res = await api.post('/login', { nomeDeUsuario, senha });
      const token = res.data;
      localStorage.setItem('token', token);

      // CORREÇÃO: Spring devolve "ROLE_COLETOR" ou "ROLE_RESIDENCIAL"
      const decoded = jwtDecode(token);
      const role = decoded.roles[0];                 // "ROLE_COLETOR"
      const perfil = role.replace('ROLE_', '');      // → "COLETOR"

      setUser({ nomeDeUsuario, perfil });
      return { success: true, perfil };
    } catch (err) {
      return { success: false, message: 'Conta não encontrada.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);