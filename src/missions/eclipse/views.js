// Partes propias de la misión. Se descargan juntas la primera vez que se abre Explora o Retos.
import Explore from './EclipseExplore';
import PanamaTime from './PanamaTime';
import WhichPhase from './WhichPhase';
import PhaseCycle from './PhaseCycle';

export { Explore };
export const levels = [PanamaTime, WhichPhase, PhaseCycle];
