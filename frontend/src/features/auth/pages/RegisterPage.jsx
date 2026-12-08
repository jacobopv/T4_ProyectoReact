import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, InputAdornment, Link, MenuItem, TextField, Typography } from '@mui/material';
import AuthCard from '../components/AuthCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useForm } from '../hooks/useForm.js';
import { CURRENCIES } from '../constants.js';
import { fieldErrors } from '../../../shared/utils/format.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { values, errors, setErrors, handleChange } = useForm({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    currency: 'COP',
    monthlyBudget: '',
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    // Validación del lado del cliente (la API valida de nuevo)
    if (values.password !== values.confirmPassword) {
      setErrors({ confirmPassword: 'Las contraseñas no coinciden' });
      return;
    }
    setSubmitting(true);
    try {
      const { name, email, password, currency, monthlyBudget } = values;
      await register({ name, email, password, currency, ...(monthlyBudget !== '' && { monthlyBudget: Number(monthlyBudget) }) });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setErrors(fieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    error: Boolean(errors[name]),
    helperText: errors[name],
  });

  return (
    <AuthCard title="Crear cuenta" subtitle="Te crearemos categorías iniciales para empezar">
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'grid', gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Nombre" autoComplete="name" required autoFocus {...field('name')} />
        <TextField label="Correo electrónico" type="email" autoComplete="email" required {...field('email')} />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          required
          {...field('password')}
          helperText={errors.password || 'Mínimo 8 caracteres, con letras y números'}
        />
        <TextField label="Confirmar contraseña" type="password" autoComplete="new-password" required {...field('confirmPassword')} />
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <TextField select id="register-currency" label="Moneda" {...field('currency')}>
            {CURRENCIES.map((c) => (
              <MenuItem key={c.code} value={c.code}>
                {c.code}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Presupuesto mensual"
            type="number"
            {...field('monthlyBudget')}
            slotProps={{
              htmlInput: { min: 0 },
              input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
            }}
          />
        </Box>
        <Button type="submit" variant="contained" size="large" loading={submitting}>
          Crear cuenta
        </Button>
        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          ¿Ya tienes cuenta?{' '}
          <Link component={RouterLink} to="/login">
            Inicia sesión
          </Link>
        </Typography>
      </Box>
    </AuthCard>
  );
}
