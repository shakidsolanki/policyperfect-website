import nodemailer from 'nodemailer';
import { site } from '../src/data/site.js';

const { MAIL_USER, MAIL_PASSWORD, MAIL_HOST = 'smtp.hostinger.com', MAIL_PORT = '465' } = process.env;

const transport = nodemailer.createTransport({
  host: MAIL_HOST,
  port: Number(MAIL_PORT),
  secure: MAIL_PORT === '465',
  ...(MAIL_PASSWORD && { auth: { user: MAIL_USER, pass: MAIL_PASSWORD } }),
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 12000,
});

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const asHtml = (line) => {
  if (line.code) return `<p style="margin:20px 0;font-size:30px;font-weight:bold;letter-spacing:6px">${escapeHtml(line.code)}</p>`;
  if (line.links) return `<p style="margin:0 0 16px">${line.links.map(([words, address]) => `<a href="${escapeHtml(address)}" style="display:inline-block;margin:0 20px 8px 0;color:#1b4f9c;font-weight:bold">${escapeHtml(words)}</a>`).join('')}</p>`;
  return `<p style="margin:0 0 16px">${escapeHtml(line).replace(/\n/g, '<br>')}</p>`;
};

/** `lines` are paragraphs. A line written as { code } is shown large, for the code. { links } holds [words, address] pairs. */
export const sendMail = ({ to, subject, lines }) => {
  const all = [...lines, `${site.name}\n${site.phone}\n${site.url}`];
  return transport.sendMail({
    from: { name: site.name, address: MAIL_USER },
    to,
    subject,
    text: all.map((line) => line.code ?? line.links?.map(([words, address]) => `${words}: ${address}`).join('\n') ?? line).join('\n\n'),
    html: `<div style="max-width:520px;font:16px/1.5 Arial,sans-serif;color:#14294f">${all.map(asHtml).join('')}</div>`,
  });
};
