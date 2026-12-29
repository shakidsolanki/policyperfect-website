/** The account page also signs people in by SMS, for which Google first checks that they are no robot. */
const ROBOT_CHECK = 'https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/';

const SIGN_IN = {
  'script-src': ROBOT_CHECK,
  'connect-src': 'https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google.com/recaptcha/',
  'frame-src': 'https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/',
};

export const allowSignIn = (html) => Object.entries(SIGN_IN).reduce((page, [rule, addresses]) => {
  const next = page.replace(`${rule} `, `${rule} ${addresses} `);
  if (next === page) throw new Error(`The security policy has no ${rule}`);
  return next;
}, html);

/**
 * Adds a content security policy to the built page: the browser then refuses scripts,
 * frames and connections that are not on the list, even if someone manages to inject them.
 * Left out in development, where Vite needs its own inline code.
 */
export const contentSecurityPolicy = (connect, frame = "'none'") => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        `connect-src 'self' ${connect.join(' ')}`,
        "object-src 'none'",
        `frame-src ${frame}`,
        "base-uri 'none'",
        "form-action 'self'",
      ].join('; '),
    },
  }, {
    tag: 'meta',
    injectTo: 'head',
    attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' },
  }],
});
