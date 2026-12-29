/** fill('Step {step}', { step: 2 }) gives 'Step 2'. */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
