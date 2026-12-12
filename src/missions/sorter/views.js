// Partes propias de la misión. Se descargan juntas la primera vez que se abre Explora o Retos.
import Explore from './SorterExplore';
import SortPlanets from './SortPlanets';
import BeltCrossing from './BeltCrossing';
import MysteryPlanet from './MysteryPlanet';

export { Explore };
export const levels = [SortPlanets, BeltCrossing, MysteryPlanet];
