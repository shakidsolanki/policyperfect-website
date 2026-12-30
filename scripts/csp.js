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
