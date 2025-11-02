// src/routes/AppRoutes.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Home from '../pages/Home';
import Minhas from '../pages/Minhas';
import Disponiveis from '../pages/Disponiveis';
import Register from '../pages/Register';
import NovaColeta from '../pages/NovaColeta';
import EditarColeta from '../pages/EditarColeta';
import SolicitacoesColetor from '../pages/SolicitacoesColetor';
import { useAuth } from '../contexts/AuthContext';


function ProtectedRoute({ children, allowed }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (allowed && user.perfil !== allowed) return <Navigate to="/" />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute allowed="RESIDENCIAL">
            <Home />
          </ProtectedRoute>
        }
      />
      <Route
        path="/minhas"
        element={
          <ProtectedRoute allowed="RESIDENCIAL">
            <Minhas />
          </ProtectedRoute>
        }
      />
      <Route
        path="/disponiveis"
        element={
          <ProtectedRoute allowed="COLETOR">
            <Disponiveis />
          </ProtectedRoute>
        }
      />
      <Route
        path="/nova-coleta"
        element={
          <ProtectedRoute allowed="RESIDENCIAL">
            <NovaColeta />
          </ProtectedRoute>
        }
      />
      <Route path="/editar-coleta/:id" element={<ProtectedRoute allowed="RESIDENCIAL"><EditarColeta /></ProtectedRoute>} />
      <Route path="/coletor" element={<ProtectedRoute allowed="COLETOR"><SolicitacoesColetor /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}