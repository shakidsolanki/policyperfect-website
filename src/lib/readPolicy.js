/**
 * Reads the details of a policy from its PDF, on the device of the person who chose it. Nothing is sent anywhere.
 * The reader is large, so it is loaded only when somebody chooses a PDF.
 */
import { findDetails } from './policyDetails.js';

const MOST_PAGES = 6;
const LONGEST = 20000;

const openReader = async () => {
  const [reader, { default: PdfWorker }] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.min.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker')]);
  return { reader, port: new PdfWorker() };
};

/** Words at the same height form a line, and a wide gap starts a new cell. */
export const toLines = (items) => {
  const words = items.flatMap(({ str, transform, width, height }) => {
    const size = height || Math.abs(transform[3]) || 10;
    let from = 0;
    return str.split(/(\s{3,})/).map((text) => {
      const word = { text: text.trim(), x: transform[4] + (width * from) / (str.length || 1), y: transform[5], size };
      from += text.length;
      return { ...word, end: transform[4] + (width * from) / (str.length || 1) };
    }).filter(({ text }) => text);
  });
  const rows = [];
  words.sort((a, b) => b.y - a.y).forEach((word) => {
    const row = rows.at(-1);
    if (row && row.y - word.y < Math.min(row.size, word.size) * 0.5) row.words.push(word);
    else rows.push({ y: word.y, size: word.size, words: [word] });
  });
  return rows.map(({ words: row }) => row.sort((a, b) => a.x - b.x).reduce((cells, { text, x, end, y, size }) => {
    const last = cells.at(-1);
    const gap = last ? x - last.end : Infinity;
    if (gap > size * 0.9) return [...cells, { text, x, end, y, size }];
    last.text += (gap > size * 0.12 ? ' ' : '') + text;
    last.end = Math.max(last.end, end);
    return cells;
  }, []).map((cell) => ({ ...cell, text: cell.text.replace(/\s+/g, ' ') })));
};

export const readPages = async (pdf) => {
  const numbers = Array.from({ length: Math.min(pdf.numPages, MOST_PAGES) }, (_, index) => index + 1);
  return Promise.all(numbers.map(async (number) => toLines((await (await pdf.getPage(number)).getTextContent()).items)));
};

const inTime = (work) => Promise.race([work, new Promise((_, stop) => { setTimeout(() => stop(new Error('Reading took too long')), LONGEST); })]);

/** Returns { details } or { problem: 'photo' | 'locked' | 'scan' | 'unread' }. */
export const readPolicy = async (file) => {
  if (!file.info.type.endsWith('pdf')) return { problem: 'photo' };
  let port;
  try {
    const opened = await openReader();
    ({ port } = opened);
    const data = new Uint8Array(await new Blob(file.parts).arrayBuffer());
    const pages = await inTime(opened.reader.getDocument({ data, worker: new opened.reader.PDFWorker({ port }), isEvalSupported: false, disableFontFace: true }).promise.then(readPages));
    if (pages.flat(2).reduce((sum, { text }) => sum + text.length, 0) < 80) return { problem: 'scan' };
    const details = findDetails(pages);
    return Object.keys(details).length ? { details } : { problem: 'unread' };
  } catch (error) {
    if (error.name === 'PasswordException') return { problem: 'locked' };
    console.error('Policy could not be read:', error);
    return { problem: 'unread' };
  } finally {
    port?.terminate();
  }
};
