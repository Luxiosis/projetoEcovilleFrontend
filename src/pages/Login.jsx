// src/pages/Login.jsx
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Typography, Box, Alert, Link } from '@mui/material';
import RecyclingIcon from '@mui/icons-material/Recycling';

export default function Login() {
  const [form, setForm] = useState({ nomeDeUsuario: '', senha: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(form.nomeDeUsuario, form.senha);
    
    if (result.success) {
      if (result.perfil === 'RESIDENCIAL') navigate('/minhas');
      if (result.perfil === 'COLETOR') navigate('/disponiveis');
    } else {
      setError(result.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Box
        sx={{
          width: { xs: '100%', sm: 400 },
          bgcolor: 'white',
          borderRadius: 3,
          p: 4,
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          textAlign: 'center',
        }}
      >
        <RecyclingIcon sx={{ fontSize: 60, color: '#7cb342' }} />
        <Typography variant="h4" color="#7cb342" fontWeight="bold" mb={3}>
          Login
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Usuário"
            margin="normal"
            value={form.nomeDeUsuario}
            onChange={(e) => setForm({ ...form, nomeDeUsuario: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Senha"
            type="password"
            margin="normal"
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
            required
          />

          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 3,
              py: 1.5,
              background: '#7cb342',
              '&:hover': { background: '#689f38' },
            }}
          >
            Logar
          </Button>
        </Box>

        <Typography variant="body2" mt={3}>
          Ainda não tem conta?{' '}
          <Link href="/register" underline="hover" color="#7cb342">
            Cadastre-se
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}