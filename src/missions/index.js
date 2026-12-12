// Registro de las partes propias de cada misión: el simulador del paso Explora y los 3 niveles de Retos.
// Despegue, la estructura de Retos y Cierre son comunes (components/mission).
import OrbitalExplore from './orbital/OrbitalExplore';
import OrderPlanets from './orbital/OrderPlanets';
import PlanetRace from './orbital/PlanetRace';
import WhoAmI from './orbital/WhoAmI';
import SorterExplore from './sorter/SorterExplore';
import SortPlanets from './sorter/SortPlanets';
import BeltCrossing from './sorter/BeltCrossing';
import MysteryPlanet from './sorter/MysteryPlanet';
import EclipseExplore from './eclipse/EclipseExplore';
import PanamaTime from './eclipse/PanamaTime';
import WhichPhase from './eclipse/WhichPhase';
import PhaseCycle from './eclipse/PhaseCycle';
import GravityExplore from './gravity/GravityExplore';
import SizeOrder from './gravity/SizeOrder';
import WeightOrder from './gravity/WeightOrder';
import Backpack from './gravity/Backpack';

export const MISSION_VIEWS = {
  orbital: { Explore: OrbitalExplore, levels: [OrderPlanets, PlanetRace, WhoAmI] },
  sorter: { Explore: SorterExplore, levels: [SortPlanets, BeltCrossing, MysteryPlanet] },
  eclipse: { Explore: EclipseExplore, levels: [PanamaTime, WhichPhase, PhaseCycle] },
  gravity: { Explore: GravityExplore, levels: [SizeOrder, WeightOrder, Backpack] },
};
