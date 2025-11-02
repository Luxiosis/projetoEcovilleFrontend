// src/pages/Home.jsx
import { Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <Box sx={{ p: 4, textAlign: 'center' }}>
      <Typography variant="h3" color="#7cb342" gutterBottom>
        Bem-vindo, Residente!
      </Typography>
      <Button
        variant="contained"
        size="large"
        sx={{ mt: 4, px: 6, background: '#7cb342' }}
        onClick={() => navigate('/minhas')}
      >
        Minhas Solicitações
      </Button>
      <Button variant="outlined" sx={{ mt: 2, ml: 2 }} onClick={logout}>
        Sair
      </Button>
    </Box>
  );
}