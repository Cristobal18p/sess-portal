// Partes propias de la misión. Se descargan juntas la primera vez que se abre Explora o Retos.
import Explore from './OrbitalExplore';
import OrderPlanets from './OrderPlanets';
import PlanetRace from './PlanetRace';
import WhoAmI from './WhoAmI';

export { Explore };
export const levels = [OrderPlanets, PlanetRace, WhoAmI];
