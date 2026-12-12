import { widthText } from '../../components/sims/GravityStage';
import OrderTap from './OrderTap';

// Nivel 1 · Tamaños: del más chico al más grande. Los íconos tienen el mismo tamaño: hay que recordar.
export default function SizeOrder({ challenge, ...level }) {
  return (
    <OrderTap
      {...level}
      order={challenge.planets}
      facts={challenge.sizeFacts}
      notYet="Todavía queda uno más chico."
      tag={widthText}
      from="más chico"
      to="más grande"
    />
  );
}
