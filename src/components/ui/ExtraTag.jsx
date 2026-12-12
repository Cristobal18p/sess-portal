// Etiqueta "Descubre más" para los recursos adicionales del equipo (juegos, infografía, encuesta, insignia).
// Invitan a seguir aprendiendo; la ruta, las estrellas y el certificado no dependen de ellos.
export default function ExtraTag({ text = 'Descubre más' }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-control/50 bg-control/10 px-2.5 py-0.5 align-middle text-xs font-bold uppercase tracking-wide text-control">
      <span aria-hidden="true">✨</span> {text}
    </span>
  );
}
