// Animación del dato de cada descubrimiento, por id. Cada misión agrega las suyas.
import { ORBITAL_FACTS } from './OrbitalFacts';
import { SORTER_FACTS } from './SorterFacts';
import { ECLIPSE_FACTS } from './EclipseFacts';
import { GRAVITY_FACTS } from './GravityFacts';

export const FACT_VISUALS = { ...ORBITAL_FACTS, ...SORTER_FACTS, ...ECLIPSE_FACTS, ...GRAVITY_FACTS };
