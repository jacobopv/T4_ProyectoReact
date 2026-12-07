import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { monthLabel, shiftPeriod } from '../utils/format.js';

// Selector de mes: ‹ Diciembre 2026 ›   (value = { year, month })
export default function MonthSelector({ value, onChange }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Tooltip title="Mes anterior">
        <IconButton onClick={() => onChange(shiftPeriod(value, -1))} aria-label="Mes anterior">
          <ChevronLeftIcon />
        </IconButton>
      </Tooltip>
      <Typography sx={{ minWidth: 140, textAlign: 'center', fontWeight: 500 }}>
        {monthLabel(value.year, value.month)}
      </Typography>
      <Tooltip title="Mes siguiente">
        <IconButton onClick={() => onChange(shiftPeriod(value, 1))} aria-label="Mes siguiente">
          <ChevronRightIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
}