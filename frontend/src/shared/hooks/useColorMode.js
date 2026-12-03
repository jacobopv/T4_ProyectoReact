import { useContext } from 'react';
import { ColorModeContext } from '../theme/ColorModeContext.js';

// Custom Hook: así cualquier componente lee/cambia el tema sin tocar el contexto directamente.
export const useColorMode = () => useContext(ColorModeContext);