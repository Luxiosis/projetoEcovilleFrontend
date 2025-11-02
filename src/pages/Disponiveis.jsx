// src/pages/Disponiveis.jsx
import { Typography, Box, Button } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

export default function Disponiveis() {
  const { logout } = useAuth();

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" color="#7cb342">
        Solicitações Disponíveis
      </Typography>
      <Typography mt={2}>Lista de coletas AGUARDANDO virá aqui...</Typography>
      <Button variant="outlined" sx={{ mt: 4 }} onClick={logout}>
        Logout
      </Button>
    </Box>
  );
}