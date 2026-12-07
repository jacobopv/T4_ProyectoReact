// Categorías que se crean automáticamente al registrar un usuario (y en el seed).
export const DEFAULT_CATEGORIES = [
  { name: "Salario", type: "INCOME", color: "#2e7d32", icon: "Work" },
  { name: "Otros ingresos", type: "INCOME", color: "#00897b", icon: "Savings" },
  {
    name: "Alimentación",
    type: "EXPENSE",
    color: "#ef6c00",
    icon: "Restaurant",
  },
  {
    name: "Transporte",
    type: "EXPENSE",
    color: "#1565c0",
    icon: "DirectionsBus",
  },
  { name: "Vivienda", type: "EXPENSE", color: "#6a1b9a", icon: "Home" },
  { name: "Entretenimiento", type: "EXPENSE", color: "#c2185b", icon: "Movie" },
  { name: "Salud", type: "EXPENSE", color: "#d32f2f", icon: "LocalHospital" },
];
