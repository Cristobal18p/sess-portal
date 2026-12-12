// Partes propias de la misión. Se descargan juntas la primera vez que se abre Explora o Retos.
import Explore from './GravityExplore';
import SizeOrder from './SizeOrder';
import WeightOrder from './WeightOrder';
import Backpack from './Backpack';

export { Explore };
export const levels = [SizeOrder, WeightOrder, Backpack];
