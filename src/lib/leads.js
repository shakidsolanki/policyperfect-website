const SAVE_TIMEOUT_MS = 15000;

export const cleanMobile = (value) => {
  const digits = String(value).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

export const isValidMobile = (value) => /^[6-9]\d{9}$/.test(cleanMobile(value));

export const formatDetails = (details) =>
  Object.entries(details)
    .filter(([, value]) => String(value ?? '').trim())
    .map(([label, value]) => `${label}: ${String(value).trim()}`)
    .join('\n')
    .slice(0, 1500);

/**
 * Saves one lead as its own document. Resolves only after the database has
 * accepted it, and rejects otherwise, so a form never shows a false success.
 */
export const saveLead = async ({ type, name, mobile, product = '', details = {}, message = '' }) => {
  // Loaded on submit, so visitors do not download the database code to read a page.
  const [{ firestore }, { addDoc, collection, serverTimestamp }] = await Promise.all([
    import('./firebase'),
    import('firebase/firestore/lite'),
  ]);

  const save = addDoc(collection(firestore, 'policy_leads'), {
    type,
    name: name.trim().slice(0, 80),
    mobile: cleanMobile(mobile),
    product: product.slice(0, 80),
    details: formatDetails(details),
    message: message.trim().slice(0, 1000),
    page: window.location.pathname.slice(0, 120),
    status: 'New',
    createdAt: serverTimestamp(),
  });

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Saving the lead timed out')), SAVE_TIMEOUT_MS);
  });
  try {
    await Promise.race([save, timeout]);
  } finally {
    clearTimeout(timer);
  }
};
