// src/pages/Register.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  TextField, Button, Typography, Box, Alert, FormControlLabel, Checkbox,
  Select, MenuItem, InputLabel, FormControl, Paper, Divider
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nomeDeUsuario: '', senha: '', confirmarSenha: '',
    cep: '', logradouro: '', estado: '', cidade: '', bairro: '',
    numero: '', complemento: '',
    latitude: '', longitude: '', mapaConfirmado: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // ViaCEP
  useEffect(() => {
    if (form.cep.replace(/\D/g, '').length === 8) {
      fetch(`https://viacep.com.br/ws/${form.cep}/json/`)
        .then(r => r.json())
        .then(data => {
          if (!data.erro) {
            setForm(f => ({
              ...f,
              logradouro: data.logradouro,
              estado: data.uf,
              cidade: data.localidade,
              bairro: data.bairro
            }));
          }
        });
    }
  }, [form.cep]);

  // Mapa URL
  const mapUrl = form.latitude && form.longitude
    ? `https://maps.google.com/maps?q=${form.latitude},${form.longitude}&z=17&output=embed`
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (form.senha.length < 10) return setError('Senha deve ter no mínimo 10 caracteres');
    if (form.senha !== form.confirmarSenha) return setError('Senhas não coincidem');
    if (!form.mapaConfirmado) return setError('Confirme a localização no mapa');

    setLoading(true);
    try {
      await api.post('/usuarios', {
        nomeDeUsuario: form.nomeDeUsuario,
        senha: form.senha,
        perfil: 'RESIDENCIAL',
        cep: form.cep.replace(/\D/g, ''),
        logradouro: form.logradouro,
        estado: form.estado,
        cidade: form.cidade,
        bairro: form.bairro,
        numero: form.numero,
        complemento: form.complemento || null,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude)
      });
      setSuccess('Conta criada! Redirecionando para login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2
    }}>
      <Paper elevation={12} sx={{
        width: { xs: '100%', md: 800 },
        borderRadius: 4,
        overflow: 'hidden',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <Box sx={{
          bgcolor: '#7cb342',
          color: 'white',
          p: 4,
          textAlign: 'center'
        }}>
          <Typography variant="h4" fontWeight="bold">
            Criar conta EcoVille
          </Typography>
          <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
            Junte-se à revolução verde!
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} sx={{ p: { xs: 3, md: 5 } }}>
          {/* DADOS DA CONTA */}
          <Typography variant="h6" color="#7cb342" gutterBottom>
            Dados da conta
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, mb: 4 }}>
            <TextField
              fullWidth label="Nome de usuário" required
              value={form.nomeDeUsuario}
              onChange={e => setForm({ ...form, nomeDeUsuario: e.target.value })}
            />
            <TextField
              fullWidth label="Senha" type="password" required
              value={form.senha}
              onChange={e => setForm({ ...form, senha: e.target.value })}
              helperText="Mínimo 10 caracteres"
            />
            <TextField
              fullWidth label="Confirmar senha" type="password" required
              value={form.confirmarSenha}
              onChange={e => setForm({ ...form, confirmarSenha: e.target.value })}
            />
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* ENDEREÇO */}
          <Typography variant="h6" color="#7cb342" gutterBottom>
            Endereço
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, mb: 4, gridTemplateColumns: { md: '1fr 1fr' } }}>
            <TextField
              label="CEP" required
              value={form.cep}
              onChange={e => setForm({ ...form, cep: e.target.value.replace(/\D/g, '') })}
              inputProps={{ maxLength: 8 }}
            />
            <TextField label="Logradouro" required value={form.logradouro}
              onChange={e => setForm({ ...form, logradouro: e.target.value })} />
            
            <FormControl fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })}>
                {['SP', 'RJ', 'MG', 'RS', 'PR', 'SC', 'BA'].map(uf => (
                  <MenuItem key={uf} value={uf}>{uf}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Cidade" required value={form.cidade} disabled />
            <TextField label="Bairro" required value={form.bairro} disabled />
            <TextField label="Número" required value={form.numero}
              onChange={e => setForm({ ...form, numero: e.target.value })} />
            <TextField label="Complemento" value={form.complemento}
              onChange={e => setForm({ ...form, complemento: e.target.value })} />
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* GEOLOCALIZAÇÃO */}
          <Typography variant="h6" color="#7cb342" gutterBottom>
            <LocationOnIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
            GeoLocalização
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { md: '1fr 1fr' } }}>
            <TextField
              label="Latitude" required type="number" step="any"
              value={form.latitude}
              onChange={e => setForm({ ...form, latitude: e.target.value })}
            />
            <TextField
              label="Longitude" required type="number" step="any"
              value={form.longitude}
              onChange={e => setForm({ ...form, longitude: e.target.value })}
            />
          </Box>

          {mapUrl && (
            <Box sx={{ mb: 3, border: '2px solid #7cb342', borderRadius: 2, overflow: 'hidden' }}>
              <iframe
                width="100%"
                height="300"
                frameBorder="0"
                src={mapUrl}
                allowFullScreen
                title="Mapa da sua localização"
              />
            </Box>
          )}

          <FormControlLabel
            control={
              <Checkbox
                checked={form.mapaConfirmado}
                onChange={e => setForm({ ...form, mapaConfirmado: e.target.checked })}
                color="success"
              />
            }
            label="Confirmo que essa é a localização informada"
          />

          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/login')}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                bgcolor: '#7cb342',
                '&:hover': { bgcolor: '#689f38' },
                px: 5
              }}
            >
              {loading ? 'Criando...' : 'Cadastrar'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}