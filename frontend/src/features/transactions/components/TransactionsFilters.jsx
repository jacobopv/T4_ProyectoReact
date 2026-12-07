import {
  Badge,
  Button,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";

// Filtros y búsqueda avanzada (requisito 4): texto, tipo, categoría y rango de fechas.
export default function TransactionFilters({
  filters,
  onChange,
  onClear,
  activeFilters,
  categories,
}) {
  const visibleCategories = categories.filter(
    (c) => !filters.type || c.type === filters.type,
  );

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Grid container spacing={2} sx={{ alignItems: "center" }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            size="small"
            label="Buscar"
            placeholder="Descripción o categoría"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField
            select
            id="filter-type"
            fullWidth
            size="small"
            label="Tipo"
            value={filters.type}
            // al cambiar el tipo se limpia la categoría (podría no coincidir)
            onChange={(e) => onChange({ type: e.target.value, categoryId: "" })}
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="INCOME">Ingresos</MenuItem>
            <MenuItem value="EXPENSE">Gastos</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField
            select
            id="filter-category"
            fullWidth
            size="small"
            label="Categoría"
            value={filters.categoryId}
            onChange={(e) => onChange({ categoryId: e.target.value })}
          >
            <MenuItem value="">Todas</MenuItem>
            {visibleCategories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: "grow" }}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Desde"
            value={filters.from}
            onChange={(e) => onChange({ from: e.target.value })}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: filters.to || undefined },
            }}
          />
        </Grid>
        <Grid size={{ xs: 6, md: "grow" }}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Hasta"
            value={filters.to}
            onChange={(e) => onChange({ to: e.target.value })}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: filters.from || undefined },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: "auto" }}>
          <Badge badgeContent={activeFilters} color="primary">
            <Button
              fullWidth
              variant="text"
              startIcon={<FilterAltOffIcon />}
              onClick={onClear}
              disabled={!activeFilters}
            >
              Limpiar
            </Button>
          </Badge>
        </Grid>
      </Grid>
    </Paper>
  );
}
