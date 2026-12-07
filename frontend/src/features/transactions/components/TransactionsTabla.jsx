import {
  Box,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CategoryIcon from "../../../shared/components/CategoryIcon.jsx";
import { formatCurrency, formatDate } from "../../../shared/utils/format.js";

const Amount = ({ transaction, currency }) => (
  <Typography
    component="span"
    sx={{ fontWeight: 600, whiteSpace: "nowrap" }}
    color={transaction.type === "INCOME" ? "success.main" : "error.main"}
  >
    {transaction.type === "INCOME" ? "+" : "−"}
    {formatCurrency(transaction.amount, currency)}
  </Typography>
);

const Actions = ({ transaction, onEdit, onDelete }) => (
  <Box sx={{ whiteSpace: "nowrap" }}>
    <Tooltip title="Editar">
      <IconButton
        size="small"
        aria-label="Editar movimiento"
        onClick={() => onEdit(transaction)}
      >
        <EditIcon fontSize="small" />
      </IconButton>
    </Tooltip>
    <Tooltip title="Eliminar">
      <IconButton
        size="small"
        aria-label="Eliminar movimiento"
        onClick={() => onDelete(transaction)}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  </Box>
);

// Tabla en escritorio y lista compacta en celular (Mobile-First, sin CSS manual).
export default function TransactionTable({
  transactions,
  currency,
  total,
  page,
  limit,
  sort,
  onPageChange,
  onLimitChange,
  onSort,
  onEdit,
  onDelete,
}) {
  const sortable = (field, label, align) => (
    <TableCell
      align={align}
      sortDirection={sort.sortBy === field ? sort.order : false}
    >
      <TableSortLabel
        active={sort.sortBy === field}
        direction={sort.sortBy === field ? sort.order : "desc"}
        onClick={() => onSort(field)}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  );

  return (
    <Paper variant="outlined">
      {/* Celular */}
      <List sx={{ display: { xs: "block", md: "none" } }}>
        {transactions.map((t) => (
          <ListItem
            key={t.id}
            divider
            secondaryAction={
              <Actions transaction={t} onEdit={onEdit} onDelete={onDelete} />
            }
            sx={{ pr: 12 }}
          >
            <ListItemAvatar>
              <CategoryIcon icon={t.category?.icon} color={t.category?.color} />
            </ListItemAvatar>
            <ListItemText
              primary={<Amount transaction={t} currency={currency} />}
              secondary={`${t.description || t.category?.name} · ${formatDate(t.date)}`}
            />
          </ListItem>
        ))}
      </List>

      {/* Escritorio */}
      <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {sortable("date", "Fecha")}
              <TableCell>Descripción</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Tipo</TableCell>
              {sortable("amount", "Monto", "right")}
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.map((t) => (
              <TableRow key={t.id} hover>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {formatDate(t.date)}
                </TableCell>
                <TableCell>{t.description || "—"}</TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CategoryIcon
                      icon={t.category?.icon}
                      color={t.category?.color}
                      size={26}
                    />
                    {t.category?.name}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    color={t.type === "INCOME" ? "success" : "error"}
                    label={t.type === "INCOME" ? "Ingreso" : "Gasto"}
                  />
                </TableCell>
                <TableCell align="right">
                  <Amount transaction={t} currency={currency} />
                </TableCell>
                <TableCell align="right">
                  <Actions
                    transaction={t}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={limit}
        rowsPerPageOptions={[10, 25, 50]}
        onPageChange={(_, value) => onPageChange(value)}
        onRowsPerPageChange={(e) => onLimitChange(Number(e.target.value))}
        labelRowsPerPage="Filas"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} de ${count}`
        }
      />
    </Paper>
  );
}
