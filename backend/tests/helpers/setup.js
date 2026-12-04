  // Se importa PRIMERO en cada archivo de pruebas: configura el entorno antes de cargar la app.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET ||= "secreto-de-pruebas";