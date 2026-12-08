import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  TextField,
} from '@mui/material';
import { fieldErrors, monthLabel } from '../../../shared/utils/format.js';

// Crear (categoría + monto) o editar (solo monto) el presupuesto de un mes.
export default function BudgetFormDialog({ open, budget, categories, period, onClose, onSubmit }) {
  const [categoryId, setCategoryId] = useState(budget?.categoryId ?? categories[0]?.id ?? '');
  const [amount, setAmount] = useState(budget ? String(budget.amount) : '');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!(Number(amount) > 0)) {
      setErrors({ amount: 'El monto debe ser mayor que 0' });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ categoryId: Number(categoryId), amount: Number(amount) });
      onClose();
    } catch (err) {
      setError(err.message);
      setErrors(fieldErrors(err));
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>
          {budget ? 'Editar presupuesto' : 'Nuevo presupuesto'} · {monthLabel(period.year, period.month)}
        </DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
          {error && <Alert severity="error">{error}</Alert>}
          {!budget && categories.length === 0 && (
            <Alert severity="info">Todas tus categorías de gasto ya tienen presupuesto este mes.</Alert>
          )}
          <TextField
            select
            id="budget-category"
            label="Categoría de gasto"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={Boolean(budget)}
            error={Boolean(errors.categoryId)}
            helperText={errors.categoryId}
          >
            {budget ? (
              <MenuItem value={budget.categoryId}>{budget.category?.name}</MenuItem>
            ) : (
              categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))
            )}
          </TextField>
          <TextField
            label="Límite de gasto mensual"
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setErrors({});
            }}
            error={Boolean(errors.amount)}
            helperText={errors.amount}
            autoFocus
            slotProps={{
              htmlInput: { min: 0 },
              input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={saving} disabled={!budget && !categoryId}>
            Guardar
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
