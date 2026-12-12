// Animación del dato de cada descubrimiento, por id. Cada misión agrega las suyas.
import { ORBITAL_FACTS } from './OrbitalFacts';
import { SORTER_FACTS } from './SorterFacts';
import { ECLIPSE_FACTS } from './EclipseFacts';

export const FACT_VISUALS = { ...ORBITAL_FACTS, ...SORTER_FACTS, ...ECLIPSE_FACTS };
