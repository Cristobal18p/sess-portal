import { weightOn } from '../../data/planetsData';
import OrderTap from './OrderTap';

// Nivel 2 · ¿Dónde pesarías más?: de donde pesarías más a donde pesarías menos.
// El peso de Astro (35 kg en la Tierra) se ve solo cuando el planeta ya está en su lugar.
export default function WeightOrder({ challenge, ...level }) {
  return (
    <OrderTap
      {...level}
      order={challenge.planets}
      facts={challenge.weightFacts}
      notYet="Todavía queda uno donde pesarías más."
      tag={(id) => `Astro: ${weightOn(id, 35)} kg`}
      from="pesarías más"
      to="pesarías menos"
    />
  );
}
