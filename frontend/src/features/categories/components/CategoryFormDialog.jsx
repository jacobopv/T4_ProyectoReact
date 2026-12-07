import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CategoryIcon, { CATEGORY_ICONS } from '../../../shared/components/CategoryIcon.jsx';
import { fieldErrors } from '../../../shared/utils/format.js';

const EMPTY = { name: '', type: 'EXPENSE', color: '#1976d2', icon: 'Category' };

// Crear o editar una categoría. Se monta de nuevo cada vez que se abre (key en el padre).
export default function CategoryFormDialog({ open, category, onClose, onSubmit }) {
  const [values, setValues] = useState(() =>
    category ? { name: category.name, type: category.type, color: category.color, icon: category.icon || 'Category' } : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const typeLocked = Boolean(category?.transactionCount);

  const set = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!values.name.trim()) {
      setErrors({ name: 'El nombre es obligatorio' });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values);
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
        <DialogTitle>{category ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Nombre"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
            autoFocus
            required
          />
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Tipo
            </Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              color={values.type === 'INCOME' ? 'success' : 'error'}
              value={values.type}
              onChange={(_, type) => type && set('type', type)}
              disabled={typeLocked}
            >
              <ToggleButton value="EXPENSE">Gasto</ToggleButton>
              <ToggleButton value="INCOME">Ingreso</ToggleButton>
            </ToggleButtonGroup>
            {typeLocked && (
              <Typography variant="caption" color="text.secondary">
                No se puede cambiar el tipo: la categoría ya tiene movimientos.
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2 }}>
            <TextField
              label="Color"
              type="color"
              value={values.color}
              onChange={(e) => set('color', e.target.value)}
              error={Boolean(errors.color)}
            />
            <TextField select id="category-icon" label="Ícono" value={values.icon} onChange={(e) => set('icon', e.target.value)}>
              {Object.keys(CATEGORY_ICONS).map((name) => (
                <MenuItem key={name} value={name}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CategoryIcon icon={name} color={values.color} size={24} /> {name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={saving}>
            Guardar
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
