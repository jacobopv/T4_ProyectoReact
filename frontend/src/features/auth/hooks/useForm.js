import { useState } from 'react';

// Custom Hook para formularios controlados: valores, cambios y errores por campo.
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  return { values, setValues, errors, setErrors, handleChange };
}
