import { TYPES, answersOf } from './leads';

const head = (titles) => titles.map((value) => ({ value, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: '#14294f' }));
const text = (value) => ({ type: String, value: String(value ?? ''), wrap: true, alignVertical: 'top' });
const day = (value) => (value ? { type: Date, value, format: 'dd mmm yyyy, h:mm AM/PM', alignVertical: 'top' } : text(''));
// Excel shows times without a time zone, so the clock time of the office is written as it is.
const clock = (date) => date && new Date(date.getTime() - date.getTimezoneOffset() * 60000);

/** One row per enquiry, and a second sheet with one row per answer for sorting and filtering. */
export const sheetsFor = (leads) => [
  {
    sheet: 'Enquiries',
    stickyRowsCount: 1,
    columns: [22, 11, 24, 14, 30, 11, 44, 40, 40].map((width) => ({ width })),
    data: [
      head(['Date', 'Kind', 'Name', 'Mobile', 'Insurance', 'Status', 'Answers', 'Message', 'Our note']),
      ...leads.map((lead) => [day(clock(lead.createdAt)), ...[TYPES[lead.type], lead.name, lead.mobile, lead.product, lead.status, lead.details, lead.message, lead.note].map(text)]),
    ],
  },
  {
    sheet: 'Answers',
    stickyRowsCount: 1,
    columns: [22, 24, 14, 30, 30, 34].map((width) => ({ width })),
    data: [
      head(['Date', 'Name', 'Mobile', 'Insurance', 'Question', 'Answer']),
      ...leads.flatMap((lead) => answersOf(lead).map(([question, answer]) => [day(clock(lead.createdAt)), ...[lead.name, lead.mobile, lead.product, question, answer].map(text)])),
    ],
  },
];

export const downloadExcel = async (leads, kind) => {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const today = new Date().toLocaleDateString('en-CA');
  await writeExcelFile(sheetsFor(leads)).toFile(`policy-perfect-${kind}-${today}.xlsx`);
};
