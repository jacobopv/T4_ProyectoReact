// Conversores compartidos para que las respuestas JSON sean consistentes.

// Prisma devuelve los DECIMAL como objetos Decimal: en la API se envían como número.
export const toNumber = (value) =>
  value === null || value === undefined ? null : Number(value);

// Las columnas DATE llegan como Date a medianoche UTC: en la API se envían como "AAAA-MM-DD".
export const toDateString = (value) =>
  value ? value.toISOString().slice(0, 10) : null;

// "AAAA-MM-DD" -> Date a medianoche UTC (lo que espera una columna DATE).
export const parseDate = (value) => new Date(`${value}T00:00:00.000Z`);

// Primer día del mes y primer día del mes siguiente (rango [inicio, fin) en UTC).
export const monthRange = (year, month) => ({
  start: new Date(Date.UTC(year, month - 1, 1)),
  end: new Date(Date.UTC(year, month, 1)),
});
