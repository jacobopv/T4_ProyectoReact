import { useState } from "react";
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
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { useCategoryOptions } from "../hooks/useCategoryOptions.js";
import { fieldErrors, todayISO } from "../../../shared/utils/format.js";

// Registrar o editar un ingreso/gasto (requisito 3). Se monta de nuevo cada vez que se abre.
export default function TransactionFormDialog({
  open,
  transaction,
  onClose,
  onSubmit,
}) {
  const [type, setType] = useState(transaction?.type ?? "EXPENSE");
  const [values, setValues] = useState({
    categoryId: transaction?.categoryId ?? "",
    amount: transaction ? String(transaction.amount) : "",
    date: transaction?.date ?? todayISO(),
    description: transaction?.description ?? "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const { options } = useCategoryOptions(type);

  const set = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!values.categoryId) next.categoryId = "Elige una categoría";
    if (!(Number(values.amount) > 0))
      next.amount = "El monto debe ser mayor que 0";
    if (!values.date) next.date = "La fecha es obligatoria";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        type,
        categoryId: Number(values.categoryId),
        amount: Number(values.amount),
        date: values.date,
        description: values.description.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
      setErrors(fieldErrors(err));
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>
          {transaction ? "Editar movimiento" : "Nuevo movimiento"}
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          <ToggleButtonGroup
            exclusive
            fullWidth
            color={type === "INCOME" ? "success" : "error"}
            value={type}
            onChange={(_, value) => {
              if (!value) return;
              setType(value);
              set("categoryId", ""); // la categoría depende del tipo
            }}
          >
            <ToggleButton value="EXPENSE">Gasto</ToggleButton>
            <ToggleButton value="INCOME">Ingreso</ToggleButton>
          </ToggleButtonGroup>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            }}
          >
            <TextField
              label="Monto"
              type="number"
              value={values.amount}
              onChange={(e) => set("amount", e.target.value)}
              error={Boolean(errors.amount)}
              helperText={errors.amount}
              autoFocus
              required
              slotProps={{
                htmlInput: { min: 0, step: "any" },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="Fecha"
              type="date"
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              error={Boolean(errors.date)}
              helperText={errors.date}
              required
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
          <TextField
            select
            id="transaction-category"
            label="Categoría"
            value={
              options.some((c) => c.id === values.categoryId)
                ? values.categoryId
                : ""
            }
            onChange={(e) => set("categoryId", e.target.value)}
            error={Boolean(errors.categoryId)}
            helperText={errors.categoryId}
            required
          >
            {options.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Descripción"
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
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
    