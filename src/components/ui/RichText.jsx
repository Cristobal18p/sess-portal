import { Fragment } from 'react';
import { TERM_PATTERN } from '../../data/glossary';
import Term from './Term';

// Muestra un texto convirtiendo las marcas [[id]] o [[id|texto]] en palabras con definición.
export default function RichText({ text }) {
  const str = String(text ?? '');
  const parts = [];
  let last = 0;
  for (const m of str.matchAll(TERM_PATTERN)) {
    if (m.index > last) parts.push(str.slice(last, m.index));
    parts.push(
      <Term key={m.index} id={m[1]}>
        {m[2]}
      </Term>,
    );
    last = m.index + m[0].length;
  }
  if (last < str.length) parts.push(str.slice(last));
  return parts.map((p, i) => <Fragment key={i}>{p}</Fragment>);
}
