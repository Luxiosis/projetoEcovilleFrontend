// src/pages/EditarColeta.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl,
  InputLabel, Alert, Paper, Divider, IconButton
} from '@mui/material';
import { Add, Remove, ArrowBack } from '@mui/icons-material';
import dayjs from 'dayjs';

const materiais = ['PLASTICO', 'VIDRO', 'PAPEL', 'METAL'];
const estados = ['RUIM', 'BOM', 'OTIMO'];

export default function EditarColeta() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itens, setItens] = useState([]);
  const [dataAgendada, setDataAgendada] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/coletas/minhas/${id}`);
        const s = res.data;
        setItens(s.itens || []);
        setDataAgendada(s.dataAgendada);
        setObservacoes(s.observacoes || '');
      } catch (err) {
        setError('Coleta não encontrada');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const addItem = () => {
    if (itens.length < 4) {
      setItens([...itens, { tipo: '', quantidadeEstimadaKg: 1, estado: 'BOM' }]);
    }
  };

  const removeItem = (i) => setItens(itens.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const novos = [...itens];
    novos[i][field] = value;
    setItens(novos);
  };

  const validar = () => {
    const preenchidos = itens.filter(i => i.tipo && i.quantidadeEstimadaKg >= 1);
    if (preenchidos.length === 0) return 'Adicione pelo menos 1 material';
    if (!dataAgendada) return 'Escolha uma data';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);

    const erro = validar();
    if (erro) { setError(erro); setLoading(false); return; }

    const payload = {
      dataAgendada,
      observacoes: observacoes || null,
      itens: itens
        .filter(i => i.tipo)
        .map(i => ({
          tipo: i.tipo,
          quantidadeEstimadaKg: Number(i.quantidadeEstimadaKg),
          estado: i.estado
        }))
    };

    try {
      await api.put(`/coletas/minhas/${id}`, payload);
      setSuccess('Coleta atualizada com sucesso!');
      setTimeout(() => navigate('/minhas'), 1500);
    } catch (err) {
      setError('Erro ao salvar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Typography>Carregando...</Typography>;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, mx: 'auto' }}>
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <IconButton onClick={() => navigate('/minhas')} color="primary">
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" color="#7cb342" fontWeight="bold">
          Editar Coleta #{String(id).padStart(6, '0')}
        </Typography>
      </Box>

      <Paper elevation={6} sx={{ borderRadius: 3, p: { xs: 3, md: 4 } }}>
        <form onSubmit={handleSubmit}>
          <Typography variant="h6" color="#7cb342" mb={2}>Materiais</Typography>
          {itens.map((item, i) => (
            <Box key={i} sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { md: '2fr 1fr 2fr auto' }, alignItems: 'end' }}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select value={item.tipo} onChange={e => updateItem(i, 'tipo', e.target.value)}>
                  <MenuItem value=""><em>Selecione</em></MenuItem>
                  {materiais.filter(m => !itens.slice(0, i).some(x => x.tipo === m)).map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => updateItem(i, 'quantidadeEstimadaKg', Math.max(1, item.quantidadeEstimadaKg - 1))} disabled={!item.tipo}>
                  <Remove />
                </IconButton>
                <TextField value={item.quantidadeEstimadaKg} onChange={e => updateItem(i, 'quantidadeEstimadaKg', Math.max(1, Number(e.target.value)))} type="number" inputProps={{ min: 1 }} sx={{ width: 80, mx: 1 }} disabled={!item.tipo} />
                <IconButton onClick={() => updateItem(i, 'quantidadeEstimadaKg', item.quantidadeEstimadaKg + 1)} disabled={!item.tipo}>
                  <Add />
                </IconButton>
                <Typography ml={1}>kg</Typography>
              </Box>

              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select value={item.estado} onChange={e => updateItem(i, 'estado', e.target.value)} disabled={!item.tipo}>
                  {estados.map(e => <MenuItem key={e} value={e}>{e}</MenuItem>)}
                </Select>
              </FormControl>

              {itens.length > 1 && (
                <IconButton color="error" onClick={() => removeItem(i)}>
                  <Remove />
                </IconButton>
              )}
            </Box>
          ))}

          {itens.length < 4 && (
            <Button startIcon={<Add />} onClick={addItem} variant="outlined" sx={{ mb: 3 }}>
              Adicionar Material
            </Button>
          )}

          <Divider sx={{ my: 4 }} />

          <TextField label="Data da Coleta" type="date" fullWidth value={dataAgendada} onChange={e => setDataAgendada(e.target.value)} inputProps={{ min: dayjs().format('YYYY-MM-DD') }} sx={{ mb: 3 }} required />
          <TextField label="Observações" multiline rows={3} fullWidth value={observacoes} onChange={e => setObservacoes(e.target.value)} sx={{ mb: 3 }} />

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/minhas')}>Cancelar</Button>
            <Button type="submit" variant="contained" size="large" disabled={loading || !!validar()} sx={{ bgcolor: '#7cb342', '&:hover': { bgcolor: '#689f38' }, px: 5 }}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}