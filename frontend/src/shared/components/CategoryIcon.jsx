import { Avatar } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import SavingsIcon from '@mui/icons-material/Savings';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import HomeIcon from '@mui/icons-material/Home';
import MovieIcon from '@mui/icons-material/Movie';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PetsIcon from '@mui/icons-material/Pets';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import SchoolIcon from '@mui/icons-material/School';
import BoltIcon from '@mui/icons-material/Bolt';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CategoryIconDefault from '@mui/icons-material/Category';

// Íconos que se pueden elegir para una categoría (se guardan por nombre en la BD).
export const CATEGORY_ICONS = {
  Work: WorkIcon,
  Savings: SavingsIcon,
  TrendingUp: TrendingUpIcon,
  Restaurant: RestaurantIcon,
  ShoppingCart: ShoppingCartIcon,
  DirectionsBus: DirectionsBusIcon,
  Home: HomeIcon,
  Bolt: BoltIcon,
  Movie: MovieIcon,
  SportsEsports: SportsEsportsIcon,
  LocalHospital: LocalHospitalIcon,
  School: SchoolIcon,
  Pets: PetsIcon,
  FlightTakeoff: FlightTakeoffIcon,
  CardGiftcard: CardGiftcardIcon,
  Category: CategoryIconDefault,
};

// Ícono circular con el color de la categoría
export default function CategoryIcon({ icon, color = '#1976d2', size = 36 }) {
  const Icon = CATEGORY_ICONS[icon] || CategoryIconDefault;
  return (
    <Avatar sx={{ bgcolor: color, width: size, height: size }}>
      <Icon sx={{ fontSize: size * 0.55, color: '#fff' }} />
    </Avatar>
  );
}
