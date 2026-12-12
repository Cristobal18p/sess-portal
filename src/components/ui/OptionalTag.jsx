// Etiqueta "Opcional" para los recursos adicionales del equipo: se pueden ver si el niño desea descubrir más,
// pero la ruta, las estrellas y el certificado no dependen de ellos.
export default function OptionalTag({ text = 'Opcional' }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-ink-soft/40 px-2.5 py-0.5 align-middle text-xs font-bold uppercase tracking-wide text-ink-soft">
      {text}
    </span>
  );
}
