// src/pages/Minhas.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip,
  Modal, Backdrop, Fade, Fab, Tooltip, Alert
} from '@mui/material';
import { DeleteForever, Edit, Feedback, Add } from '@mui/icons-material';
import dayjs from 'dayjs';

const TODAY = dayjs('2025-11-02');

const materialIcon = (tipo) => ({
  PLASTICO: '🟦', VIDRO: '🟩', PAPEL: '📄', METAL: '🔩'
}[tipo] || '♻️');

export default function Minhas() {
  const [solicitacoes, setSolicitacoes] = useState([]); // ← ARRAY!
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadSolicitacoes();
  }, []);

  const loadSolicitacoes = async () => {
    try {
      const res = await api.get('/coletas/minhas');
      const sorted = res.data.sort((a, b) => 
        dayjs(b.dataSolicitacao).diff(dayjs(a.dataSolicitacao))
      );
      setSolicitacoes(sorted);
    } catch (err) {
      console.error('Erro ao carregar:', err);
    } finally {
      setLoading(false);
    }
  };

  const tempoRelativo = (data) => {
    const dias = dayjs(data).diff(TODAY, 'day');
    if (dias > 0) return `Daqui ${dias} dia${dias > 1 ? 's' : ''}`;
    if (dias < 0) return `Há ${Math.abs(dias)} dia${dias < -1 ? 's' : ''}`;
    return 'Hoje';
  };

  const cancelar = async (id) => {
    if (!window.confirm('Cancelar coleta?')) return;
    try {
      await api.patch(`/coletas/${id}/cancelar`);
      loadSolicitacoes();
    } catch (err) {
      alert('Erro ao cancelar');
    }
  };

  if (loading) return <Typography>Carregando...</Typography>;

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" color="#7cb342" fontWeight="bold" mb={3}>
        Minhas Solicitações
      </Typography>

      {solicitacoes.length === 0 ? (
        <Alert severity="info">Nenhuma coleta ainda. Clique no +!</Alert>
      ) : (
        <Grid container spacing={3}>
          {solicitacoes.map((s) => (  // ← MAP NO ARRAY!
            <Grid item xs={12} sm={6} md={4} key={s.id}>
              <Card elevation={6} sx={{ borderRadius: 3, bgcolor: s.status === 'CANCELADA' ? '#ffebee' : 'white' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="h6" fontWeight="bold">
                      #{String(s.id).padStart(6, '0')}
                    </Typography>
                    <Chip label={s.status} color={
                      s.status === 'AGUARDANDO' ? 'warning' :
                      s.status === 'FINALIZADA' ? 'success' : 'error'
                    } size="small" />
                  </Box>

                  <Box mt={2}>
                    {s.itens?.map((item, i) => (  // ← SAFE MAP
                      <Box key={i} display="flex" alignItems="center" gap={1} my={1}>
                        <Typography fontSize={28}>{materialIcon(item.tipo)}</Typography>
                        <Typography>{item.quantidadeEstimadaKg} kg de {item.tipo.toLowerCase()}</Typography>
                      </Box>
                    ))}
                  </Box>

                  <Typography mt={2} fontWeight="medium">
                    Agendado para {dayjs(s.dataAgendada).format('DD [de] MMMM [de] YYYY')}
                  </Typography>

                  <Chip label={tempoRelativo(s.dataAgendada)} size="small" sx={{ mt: 1, bgcolor: '#e8f5e9' }} />
                </CardContent>

                <CardActions sx={{ justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
                  {s.status === 'AGUARDANDO' && (
                    <>
                      <Button startIcon={<DeleteForever />} color="error" onClick={() => cancelar(s.id)}>
                        Cancelar
                      </Button>
                      <Button startIcon={<Edit />} color="primary" onClick={() => navigate(`/editar-coleta/${s.id}`)}>
                        Editar
                      </Button>
                    </>
                  )}
                  {s.feedback && (
                    <Button startIcon={<Feedback />} color="success" onClick={() => { setFeedback(s.feedback); setModalOpen(true); }}>
                      Feedback
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Tooltip title="Nova coleta">
        <Fab color="primary" sx={{ position: 'fixed', bottom: 30, right: 30, bgcolor: '#7cb342' }}
          onClick={() => navigate('/nova-coleta')}>
          <Add />
        </Fab>
      </Tooltip>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} closeAfterTransition>
        <Fade in={modalOpen}>
          <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: '90%', sm: 500 }, bgcolor: 'white', borderRadius: 3, boxShadow: 24, p: 4 }}>
            <Typography variant="h6" color="#7cb342" mb={2}>Feedback do Coletor</Typography>
            <Typography whiteSpace="pre-line">{feedback}</Typography>
            <Button fullWidth variant="contained" sx={{ mt: 3, bgcolor: '#7cb342' }} onClick={() => setModalOpen(false)}>
              Fechar
            </Button>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}