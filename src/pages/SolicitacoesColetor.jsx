import { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip, TextField,
  FormControl, InputLabel, Select, MenuItem, Modal, Fade, Alert, Fab, Tooltip
} from '@mui/material';
import { AddLocation, CheckCircle, Cancel } from '@mui/icons-material';
import dayjs from 'dayjs';

const ICONS = { PLASTICO: '🟦', VIDRO: '🟩', PAPEL: '📄', METAL: '🔩' };
const STATUS_COLOR = {
  AGUARDANDO: 'warning', ACEITA: 'info', COLETADA: 'primary',
  FINALIZADA: 'success', CANCELADA: 'error'
};

export default function SolicitacoesColetor() {
  const [lista, setLista] = useState([]);
  const [filtroData, setFiltroData] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('TODOS');
  const [modalMapa, setModalMapa] = useState(null);
  const [modalValidar, setModalValidar] = useState(null);
  const [validacao, setValidacao] = useState({});
  const navigate = useNavigate();

  useEffect(() => { load(); }, [filtroData, filtroStatus]);

  const load = async () => {
    try {
      const res = await api.get('/coletas/disponiveis');
      let dados = res.data;
      if (filtroData) dados = dados.filter(d => d.dataAgendada === filtroData);
      if (filtroStatus !== 'TODOS') dados = dados.filter(d => d.status === filtroStatus);
      setLista(dados.sort((a, b) => a.id - b.id));
    } catch (e) { console.error(e); }
  };

  const coletar = async (id) => {
    if (!confirm('Iniciar coleta?')) return;
    await api.patch(`/coletas/${id}/coletar`);
    load();
  };

  const abrirValidar = (s) => {
    const init = {};
    s.itens.forEach((i, idx) => {
      init[idx] = { quantidadeValidadaKg: i.quantidadeEstimadaKg, estado: 'BOM' };
    });
    setValidacao(init);
    setModalValidar(s);
  };

  const salvarValidacao = async () => {
    const dto = {
      feedback: validacao.feedback || '',
      itens: Object.values(validacao).filter((_, i) => i !== 'feedback')
    };
    await api.patch(`/coletas/${modalValidar.id}/validar`, dto);
    setModalValidar(null);
    load();
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" color="#7cb342" fontWeight="bold" mb={3}>
        Bem vindo, Coletor {localStorage.getItem('nome') || 'Douglas'}
      </Typography>

      <Box display="flex" gap={2} flexWrap="wrap" mb={4}>
        <TextField
          label="Data" type="date" value={filtroData}
          onChange={e => setFiltroData(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>Status</InputLabel>
          <Select value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
            {['TODOS', 'AGUARDANDO', 'ACEITA', 'COLETADA', 'FINALIZADA', 'CANCELADA'].map(s => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {lista.map(s => (
          <Grid item xs={12} sm={6} md={4} key={s.id}>
            <Card elevation={6} sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6" fontWeight="bold">
                    #{String(s.id).padStart(6, '0')}
                  </Typography>
                  <Chip label={s.status} color={STATUS_COLOR[s.status]} />
                </Box>

                <Typography mt={1} color="text.secondary">
                  Data: {dayjs(s.dataAgendada).format('DD/MM/YYYY')}
                </Typography>

                <Box mt={2}>
                  {s.itens.map((i, idx) => (
                    <Box key={idx} display="flex" alignItems="center" gap={1} my={1}>
                      <Typography fontSize={28}>{ICONS[i.tipo]}</Typography>
                      <Typography>{i.quantidadeEstimadaKg} kg {i.tipo.toLowerCase()}</Typography>
                    </Box>
                  ))}
                </Box>

                {s.observacoes && (
                  <Alert severity="info" sx={{ mt: 2, fontSize: '0.85rem' }}>
                    {s.observacoes}
                  </Alert>
                )}
              </CardContent>

              <CardActions sx={{ justifyContent: 'center', gap: 1 }}>
                {s.status === 'AGUARDANDO' && (
                  <Button variant="contained" color="primary" onClick={() => coletar(s.id)}>
                    Coletar
                  </Button>
                )}
                {s.status === 'COLETADA' && (
                  <Button variant="contained" color="success" onClick={() => abrirValidar(s)}>
                    Validar
                  </Button>
                )}
                <Button startIcon={<AddLocation />} size="small" onClick={() => setModalMapa(s)}>
                  Mapa
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* MODAL MAPA */}
      <Modal open={!!modalMapa} onClose={() => setModalMapa(null)}>
        <Fade in={!!modalMapa}>
          <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: '95%', md: '70%' }, height: '70%', bgcolor: 'white', borderRadius: 3, p: 2 }}>
            <iframe
              title="mapa"
              width="100%" height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyD0F0W3mK2v0t8zZ8Z8Z8Z8Z8Z8Z8Z8Z8&q=${modalMapa?.usuarioResidencial?.endereco?.latitude},${modalMapa?.usuarioResidencial?.endereco?.longitude}`}
            />
          </Box>
        </Fade>
      </Modal>

      {/* MODAL VALIDAR */}
      <Modal open={!!modalValidar} onClose={() => setModalValidar(null)}>
        <Fade in={!!modalValidar}>
          <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: '95%', md: 500 }, bgcolor: 'white', borderRadius: 3, p: 4, maxHeight: '90vh', overflow: 'auto' }}>
            <Typography variant="h6" color="#7cb342" mb={3}>
              Validar Coleta #{String(modalValidar?.id).padStart(6, '0')}
            </Typography>
            {modalValidar?.itens.map((i, idx) => (
              <Box key={idx} mb={3}>
                <Typography fontWeight="bold">{i.tipo}</Typography>
                <TextField
                  label="Peso real (kg)" type="number" fullWidth
                  value={validacao[idx]?.quantidadeValidadaKg || ''}
                  onChange={e => setValidacao({ ...validacao, [idx]: { ...validacao[idx], quantidadeValidadaKg: Number(e.target.value) } })}
                  sx={{ mt: 1 }}
                />
                <FormControl fullWidth sx={{ mt: 1 }}>
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={validacao[idx]?.estado || 'BOM'}
                    onChange={e => setValidacao({ ...validacao, [idx]: { ...validacao[idx], estado: e.target.value } })}
                  >
                    <MenuItem value="RUIM">Ruim</MenuItem>
                    <MenuItem value="BOM">Bom</MenuItem>
                    <MenuItem value="OTIMO">Ótimo</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            ))}
            <TextField
              label="Feedback" multiline rows={3} fullWidth
              value={validacao.feedback || ''}
              onChange={e => setValidacao({ ...validacao, feedback: e.target.value })}
              sx={{ mb: 3 }}
            />
            <Box display="flex" gap={2} justifyContent="flex-end">
              <Button variant="outlined" onClick={() => setModalValidar(null)}>Cancelar</Button>
              <Button variant="contained" color="success" onClick={salvarValidacao}>
                Finalizar Coleta
              </Button>
            </Box>
          </Box>
        </Fade>
      </Modal>

      <Tooltip title="Sair">
        <Fab color="secondary" sx={{ position: 'fixed', bottom: 20, right: 20 }} onClick={() => { localStorage.clear(); navigate('/login'); }}>
          <Cancel />
        </Fab>
      </Tooltip>
    </Box>
  );
}