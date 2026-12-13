// Partes propias de la misión. Se descargan juntas la primera vez que se abre Explora o Retos.
import Explore from './EclipseExplore';
import PanamaTime from './PanamaTime';
import MoonPlace from './MoonPlace';
import PhaseCycle from './PhaseCycle';

export { Explore };
export const levels = [PanamaTime, MoonPlace, PhaseCycle];
