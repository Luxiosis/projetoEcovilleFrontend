// src/pages/NovaColeta.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl,
  InputLabel, Alert, Paper, Divider, IconButton
} from '@mui/material';
import { Add, Remove } from '@mui/icons-material';
import dayjs from 'dayjs';

const materiais = ['PLASTICO', 'VIDRO', 'PAPEL', 'METAL'];
const estados = ['RUIM', 'BOM', 'OTIMO'];

export default function NovaColeta() {
  const navigate = useNavigate();
  const [itens, setItens] = useState([
    { tipo: 'PLASTICO', quantidade: 1, estado: 'BOM' },
    { tipo: '', quantidade: 1, estado: 'BOM' }
  ]);
  const [dataAgendada, setDataAgendada] = useState(dayjs().add(1, 'day').format('YYYY-MM-DD'));
  const [observacoes, setObservacoes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    if (itens.length < 4) {
      setItens([...itens, { tipo: '', quantidade: 1, estado: 'BOM' }]);
    }
  };

  const removeItem = (index) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const novos = [...itens];
    novos[index][field] = value;
    setItens(novos);
  };

  const validar = () => {
    const preenchidos = itens.filter(i => i.tipo && i.quantidade >= 1);
    if (preenchidos.length === 0) return 'Adicione pelo menos 1 material';
    if (!dataAgendada) return 'Escolha uma data';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);

    const erro = validar();
    if (erro) {
      setError(erro);
      setLoading(false);
      return;
    }

    const payload = {
      dataAgendada,
      observacoes: observacoes || null,
      itens: itens
        .filter(i => i.tipo)
        .map(i => ({
          tipo: i.tipo,
          quantidadeEstimadaKg: Number(i.quantidade),
          estado: i.estado
        }))
    };

    try {
      await api.post('/coletas', payload);
      setSuccess('Coleta agendada com sucesso!');
      setTimeout(() => navigate('/minhas'), 1500);
    } catch (err) {
      setError('Erro ao agendar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" color="#7cb342" fontWeight="bold" mb={3}>
        Nova Solicitação de Coleta
      </Typography>

      <Paper elevation={6} sx={{ borderRadius: 3, p: { xs: 3, md: 4 } }}>
        <form onSubmit={handleSubmit}>
          {/* MATERIAIS */}
          <Typography variant="h6" color="#7cb342" mb={2}>
            Materiais Recicláveis (máx. 4)
          </Typography>
          {itens.map((item, i) => (
            <Box key={i} sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { md: '2fr 1fr 2fr auto' }, alignItems: 'end' }}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={item.tipo}
                  onChange={e => updateItem(i, 'tipo', e.target.value)}
                  disabled={i >= materiais.filter(m => !itens.slice(0, i).some(x => x.tipo === m)).length}
                >
                  <MenuItem value=""><em>Selecione</em></MenuItem>
                  {materiais
                    .filter(m => !itens.slice(0, i).some(x => x.tipo === m))
                    .map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => updateItem(i, 'quantidade', Math.max(1, item.quantidade - 1))} disabled={!item.tipo}>
                  <Remove />
                </IconButton>
                <TextField
                  value={item.quantidade}
                  onChange={e => updateItem(i, 'quantidade', Math.max(1, Number(e.target.value)))}
                  type="number"
                  inputProps={{ min: 1 }}
                  sx={{ width: 80, mx: 1 }}
                  disabled={!item.tipo}
                />
                <IconButton onClick={() => updateItem(i, 'quantidade', item.quantidade + 1)} disabled={!item.tipo}>
                  <Add />
                </IconButton>
                <Typography ml={1}>kg</Typography>
              </Box>

              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={item.estado}
                  onChange={e => updateItem(i, 'estado', e.target.value)}
                  disabled={!item.tipo}
                >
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

          {/* DATA */}
          <Typography variant="h6" color="#7cb342" mb={2}>
            Agendamento
          </Typography>
          <TextField
            label="Data da Coleta"
            type="date"
            fullWidth
            value={dataAgendada}
            onChange={e => setDataAgendada(e.target.value)}
            inputProps={{ min: dayjs().format('YYYY-MM-DD') }}
            sx={{ mb: 3 }}
            required
          />

          {/* OBSERVAÇÃO */}
          <TextField
            label="Observações (opcional)"
            multiline
            rows={3}
            fullWidth
            value={observacoes}
            onChange={e => setObservacoes(e.target.value)}
            placeholder="Ex: Coleta após 14h, entrada lateral..."
            sx={{ mb: 3 }}
          />

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/minhas')}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading || !!validar()}
              sx={{
                bgcolor: '#7cb342',
                '&:hover': { bgcolor: '#689f38' },
                px: 5
              }}
            >
              {loading ? 'Agendando...' : 'Cadastrar Coleta'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}