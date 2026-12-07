// Formatos compartidos (Integrante 1): dinero, fechas y meses en español.

export const formatCurrency = (amount, currency = 'COP') => {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'COP' ? 0 : 2,
    }).format(value);
  } catch {
    // moneda desconocida: número con el código al lado
    return `${new Intl.NumberFormat('es-CO').format(value)} ${currency}`;
  }
};

// "2026-12-03" -> "3 dic 2026" (sin problemas de zona horaria)
export const formatDate = (isoDate) => {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d))
  );
};

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const monthLabel = (year, month) => `${MONTHS[month - 1]} ${year}`;

// Fecha de hoy en formato AAAA-MM-DD (hora local del usuario)
export const todayISO = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const currentPeriod = () => {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
};

// Mes anterior / siguiente
export const shiftPeriod = ({ year, month }, delta) => {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

export const TYPE_LABELS = { INCOME: 'Ingreso', EXPENSE: 'Gasto' };

// { details: [{ field: 'body.amount', message }] } -> { amount: message } para mostrar en los TextField
export const fieldErrors = (error) =>
  Object.fromEntries((error?.details || []).map((d) => [d.field.split('.').pop(), d.message]));