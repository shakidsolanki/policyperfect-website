import { site } from '../../../src/data/site.js';
import { VEHICLE_NOTICE, vehicleGroups } from './vehicle';

// A4 in millimetres.
const WIDTH = 210, HEIGHT = 297, EDGE = 18, VALUE_AT = 78, LINE = 5;
const BOTTOM = HEIGHT - 42;
const INK = '#10223f', MUTED = '#5f6c82', BLUE = '#1b4f9c', RULE = '#dbe3ee';

const loadLogo = async () => {
  const image = new Image();
  image.src = '/logo.png';
  await image.decode();
  return image;
};

const style = (pdf, size, weight, colour) => pdf.setFont('helvetica', weight).setFontSize(size).setTextColor(colour);
// The fonts inside every PDF reader know only Latin letters.
const plain = (text) => text.replace(/[^\x20-\x7e]/g, ' ').replace(/ {2,}/g, ' ').trim();

const drawHead = (pdf, logo, { plate, searchedAt }) => {
  pdf.addImage(logo, 'PNG', EDGE, 14, 54, 54 * logo.naturalHeight / logo.naturalWidth);
  style(pdf, 9, 'normal', MUTED);
  pdf.text([site.phone, site.email, 'policyperfect.in'], WIDTH - EDGE, 17, { align: 'right', lineHeightFactor: 1.4 });
  pdf.setDrawColor(RULE).line(EDGE, 32, WIDTH - EDGE, 32);
  style(pdf, 20, 'bold', INK).text(plate, EDGE, 44);
  const day = new Date(searchedAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  style(pdf, 10, 'normal', MUTED).text(plain(`Vehicle details as received on ${day}`), EDGE, 50.5);
  return 61;
};

const drawFoot = (pdf) => {
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page).setDrawColor(RULE).line(EDGE, BOTTOM + 4, WIDTH - EDGE, BOTTOM + 4);
    const [first, second] = VEHICLE_NOTICE.map((text, index) => style(pdf, 8.5, index ? 'normal' : 'bold', index ? MUTED : INK).splitTextToSize(text, WIDTH - 2 * EDGE));
    style(pdf, 8.5, 'bold', INK).text(first, EDGE, BOTTOM + 10, { lineHeightFactor: 1.35 });
    style(pdf, 8.5, 'normal', MUTED).text(second, EDGE, BOTTOM + 11.5 + first.length * 4.1, { lineHeightFactor: 1.35 });
    if (pages > 1) pdf.text(`Page ${page} of ${pages}`, WIDTH - EDGE, HEIGHT - 10, { align: 'right' });
  }
};

/** One search as a PDF with all its details. */
export const vehiclePdf = async (search) => {
  const [{ jsPDF }, logo] = await Promise.all([import('jspdf'), loadLogo()]);
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({ title: `Vehicle details ${search.plate}`, creator: 'Policy Perfect Insurance' });
  let y = drawHead(pdf, logo, search);
  const makeRoom = (height) => {
    if (y + height <= BOTTOM) return;
    pdf.addPage();
    y = EDGE + 4;
  };
  for (const [title, rows] of vehicleGroups(search.vehicle, true)) {
    makeRoom(20);
    style(pdf, 12, 'bold', BLUE).text(title, EDGE, y);
    y += 6.5;
    for (const [label, text] of rows) {
      const lines = style(pdf, 10, 'bold', INK).splitTextToSize(plain(text), WIDTH - EDGE - VALUE_AT);
      const names = style(pdf, 10, 'normal', MUTED).splitTextToSize(plain(label), VALUE_AT - EDGE - 4);
      const height = Math.max(lines.length, names.length) * LINE;
      makeRoom(height);
      pdf.text(names, EDGE, y, { lineHeightFactor: 1.4 });
      style(pdf, 10, 'bold', INK).text(lines, VALUE_AT, y, { lineHeightFactor: 1.4 });
      y += height + 0.8;
    }
    y += 5;
  }
  drawFoot(pdf);
  return pdf;
};

export const downloadVehiclePdf = async (search) => (await vehiclePdf(search)).save(`vehicle-${search.plate}.pdf`, { returnPromise: true });
