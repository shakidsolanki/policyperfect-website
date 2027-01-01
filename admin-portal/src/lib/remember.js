/** Small choices kept in this browser only. Without storage they last until the page closes. */
export const remembered = (name) => {
  try {
    return localStorage.getItem(`admin-${name}`) === '1';
  } catch {
    return false;
  }
};

export const remember = (name, on) => {
  try {
    if (on) localStorage.setItem(`admin-${name}`, '1');
    else localStorage.removeItem(`admin-${name}`);
  } catch {
    // Nothing to do. The choice still works until the page closes.
  }
};
