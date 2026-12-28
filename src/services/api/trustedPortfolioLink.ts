/** Strictly restrict remotely supplied project/product links to published portfolio hosts. */
const TRUSTED_PORTFOLIO_HOSTS = new Set([
  'play.google.com',
  'www.realplaza.com',
  'realplaza.com',
  'zocopagos.com',
  'www.zocopagos.com',
  'www.zocotickets.com',
  'zocotickets.com',
  'trinidadsalud.com.ar',
  'www.trinidadsalud.com.ar',
  'maurotrejoportafolio.com',
  'www.maurotrejoportafolio.com',
]);

export function trustedPortfolioHost(url: unknown): string | null {
  if (typeof url !== 'string' || /[\\\s]/.test(url) || Array.from(url).some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) {
    return null;
  }
  // Require a plain HTTPS authority: no credentials, port, escapes or suffix tricks.
  const match = /^https:\/\/([a-z0-9.-]+)(?=[/?#]|$)/i.exec(url);
  const host = match?.[1].toLowerCase();
  return host && TRUSTED_PORTFOLIO_HOSTS.has(host) ? host : null;
}