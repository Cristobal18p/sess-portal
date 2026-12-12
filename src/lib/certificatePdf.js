// Certificado en PDF, generado en el navegador (A4 horizontal). El nombre no se guarda ni se envía.
// jsPDF se carga solo al descargar, para no agrandar la aplicación.

const W = 297;
const H = 210;

// Nombre limpio: solo letras, espacios, apóstrofo y guion; máximo 35 caracteres
export function cleanName(raw) {
  return raw
    .replace(/[^\p{L}\p{M}' -]/gu, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, 35);
}

// Dibujo SVG de Astro (el que está en pantalla) convertido a PNG para el PDF
function svgToPng(svg, px = 360) {
  return new Promise((resolve) => {
    if (!svg) {
      resolve(null);
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const ratio = svg.viewBox.baseVal.height / svg.viewBox.baseVal.width || 1;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = px;
      canvas.height = Math.round(px * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve({ data: canvas.toDataURL('image/png'), ratio });
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  });
}

function star(doc, cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  const deltas = pts.slice(1).map(([x, y], i) => [x - pts[i][0], y - pts[i][1]]);
  doc.lines(deltas, pts[0][0], pts[0][1], [1, 1], 'F', true);
}

function planet(doc, x, y, r, rgb) {
  doc.setFillColor(...rgb);
  doc.circle(x, y, r, 'F');
}

/**
 * @param {{ name: string, score: number, stars: number, astroSvg?: SVGSVGElement }} data
 */
export async function downloadCertificate({ name, score, stars, astroSvg }) {
  const [{ jsPDF }, astro] = await Promise.all([import('jspdf'), svgToPng(astroSvg)]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Fondo espacial
  doc.setFillColor(11, 16, 32);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(255, 255, 255);
  [
    [20, 30], [60, 18], [110, 26], [180, 14], [240, 30], [275, 60], [30, 120], [15, 180], [70, 195],
    [150, 190], [220, 196], [280, 150], [265, 110], [95, 60], [200, 55],
  ].forEach(([x, y], i) => doc.circle(x, y, i % 3 === 0 ? 0.7 : 0.4, 'F'));

  // Planetas de adorno
  planet(doc, 262, 182, 14, [194, 65, 12]);
  planet(doc, 238, 196, 5, [251, 146, 60]);
  planet(doc, 30, 26, 9, [37, 99, 235]);
  doc.setFillColor(34, 197, 94);
  doc.circle(27, 23, 3, 'F');

  // Marco dorado
  doc.setDrawColor(251, 191, 36);
  doc.setLineWidth(1.6);
  doc.roundedRect(10, 10, W - 20, H - 20, 6, 6, 'S');
  doc.setLineWidth(0.4);
  doc.roundedRect(14, 14, W - 28, H - 28, 5, 5, 'S');

  // Títulos
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(56, 189, 248);
  doc.setFontSize(13);
  doc.text('CERTIFICADO', W / 2, 38, { align: 'center', charSpace: 2 });
  doc.setTextColor(251, 191, 36);
  doc.setFontSize(34);
  doc.text('Explorador del Sistema Solar', W / 2, 54, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(15);
  doc.text('Se otorga con orgullo a', W / 2, 72, { align: 'center' });

  // Nombre
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(241, 245, 249);
  let size = 40;
  doc.setFontSize(size);
  while (doc.getTextWidth(name) > 200 && size > 22) {
    size -= 2;
    doc.setFontSize(size);
  }
  doc.text(name, W / 2, 92, { align: 'center' });
  doc.setDrawColor(251, 191, 36);
  doc.setLineWidth(0.6);
  doc.line(W / 2 - 80, 97, W / 2 + 80, 97);

  // Logro
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(203, 213, 225);
  doc.text('por completar las 4 misiones, descubrir los secretos del Sistema Solar', W / 2, 110, { align: 'center' });
  doc.text(`y aprobar el examen final con ${score} de 10.`, W / 2, 118, { align: 'center' });

  // Estrellas
  doc.setFillColor(251, 191, 36);
  const gap = 11;
  const startX = W / 2 - ((stars - 1) * gap) / 2;
  for (let i = 0; i < stars; i += 1) star(doc, startX + i * gap, 134, 4.2);
  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text(`${stars} estrellas ganadas`, W / 2, 146, { align: 'center' });

  // Fecha
  const date = new Date().toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.setFontSize(12);
  doc.setTextColor(203, 213, 225);
  doc.text(date, 52, 176, { align: 'center' });
  doc.setDrawColor(71, 85, 105);
  doc.line(27, 170, 77, 170);
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Fecha', 52, 182, { align: 'center' });

  // Astro
  if (astro) {
    const w = 34;
    doc.addImage(astro.data, 'PNG', W / 2 - w / 2, 150, w, w * astro.ratio > 42 ? 42 : w * astro.ratio);
  }
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Astro, tu guía', W / 2 + 26, 190);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(56, 189, 248);
  doc.text('Explorando el Sistema Solar', 214, 176, { align: 'center' });

  const file = `certificado-${name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z]+/g, '-').toLowerCase()}.pdf`;
  doc.save(file);
}
