import {
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '../../../shared/components/CategoryIcon.jsx';

// Lista de categorías de un tipo (Ingresos o Gastos) con acciones editar/eliminar.
export default function CategoryList({ title, categories, onEdit, onDelete }) {
  return (
    <Paper variant="outlined">
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 2 }}>
        <Typography variant="h6">{title}</Typography>
        <Chip label={categories.length} size="small" />
      </Stack>
      {categories.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2 }}>
          Aún no hay categorías.
        </Typography>
      ) : (
        <List>
          {categories.map((category) => (
            <ListItem
              key={category.id}
              secondaryAction={
                <>
                  <Tooltip title="Editar">
                    <IconButton aria-label={`Editar ${category.name}`} onClick={() => onEdit(category)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar">
                    <IconButton aria-label={`Eliminar ${category.name}`} onClick={() => onDelete(category)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </>
              }
            >
              <ListItemAvatar>
                <CategoryIcon icon={category.icon} color={category.color} />
              </ListItemAvatar>
              <ListItemText
                primary={category.name}
                secondary={`${category.transactionCount ?? 0} movimiento(s)`}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}
