import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Grid, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import { useAuth } from '../hooks/useAuth.js';
import { useForm } from '../hooks/useForm.js';
import { CURRENCIES } from '../constants.js';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import ConfirmDialog from '../../../shared/components/ConfirmDialog.jsx';
import { fieldErrors, formatCurrency } from '../../../shared/utils/format.js';

// Perfil: datos, moneda y presupuesto base (requisito 1), cambio de contraseña y eliminar cuenta.
export default function ProfilePage() {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const profile = useForm({ name: user.name, currency: user.currency, monthlyBudget: String(user.monthlyBudget) });
  const password = useForm({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ ...profile.values, monthlyBudget: Number(profile.values.monthlyBudget) || 0 });
      setMessage({ severity: 'success', text: 'Perfil actualizado' });
    } catch (err) {
      profile.setErrors(fieldErrors(err));
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setChanging(true);
    try {
      await changePassword(password.values);
      password.setValues({ currentPassword: '', newPassword: '' });
      setMessage({ severity: 'success', text: 'Contraseña actualizada' });
    } catch (err) {
      password.setErrors(fieldErrors(err));
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setChanging(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  const bind = (form, name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: Boolean(form.errors[name]),
    helperText: form.errors[name],
  });

  return (
    <>
      <PageHeader title="Mi perfil" subtitle={user.email} />
      {message && (
        <Alert severity={message.severity} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card component="form" onSubmit={saveProfile}>
            <CardContent sx={{ display: 'grid', gap: 2 }}>
              <Typography variant="h6">Datos y preferencias</Typography>
              <TextField label="Nombre" {...bind(profile, 'name')} />
              <TextField select id="profile-currency" label="Moneda" {...bind(profile, 'currency')}>
                {CURRENCIES.map((c) => (
                  <MenuItem key={c.code} value={c.code}>
                    {c.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Presupuesto base mensual"
                type="number"
                {...bind(profile, 'monthlyBudget')}
                helperText={
                  profile.errors.monthlyBudget ||
                  `Actual: ${formatCurrency(user.monthlyBudget, user.currency)} · se compara con tus gastos del mes`
                }
                slotProps={{
                  htmlInput: { min: 0 },
                  input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                }}
              />
              <Box>
                <Button type="submit" variant="contained" loading={saving}>
                  Guardar cambios
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card component="form" onSubmit={savePassword} sx={{ mb: 3 }}>
            <CardContent sx={{ display: 'grid', gap: 2 }}>
              <Typography variant="h6">Cambiar contraseña</Typography>
              <TextField label="Contraseña actual" type="password" autoComplete="current-password" {...bind(password, 'currentPassword')} />
              <TextField label="Nueva contraseña" type="password" autoComplete="new-password" {...bind(password, 'newPassword')} />
              <Box>
                <Button type="submit" variant="outlined" loading={changing} disabled={!password.values.currentPassword || !password.values.newPassword}>
                  Actualizar contraseña
                </Button>
              </Box>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
            <CardContent sx={{ display: 'grid', gap: 1 }}>
              <Typography variant="h6" color="error">
                Eliminar cuenta
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Se borrarán tus categorías, transacciones y presupuestos. No se puede deshacer.
              </Typography>
              <Box>
                <Button color="error" onClick={() => setConfirmOpen(true)}>
                  Eliminar mi cuenta
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <ConfirmDialog
        open={confirmOpen}
        title="¿Eliminar tu cuenta?"
        message="Esta acción borra todos tus datos y no se puede deshacer."
        confirmText="Eliminar cuenta"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
