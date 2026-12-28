import {trustedPortfolioHost} from '../src/services/api/trustedPortfolioLink';
import {bundledPortfolio} from '../src/data/portfolioData';

test('accepts all bundled project and product links in both languages', () => {
  for (const language of ['es', 'en'] as const) {
    for (const project of bundledPortfolio.projects[language]) {
      for (const link of project.links) expect(trustedPortfolioHost(link.url)).not.toBeNull();
    }
    for (const experience of bundledPortfolio.experience[language]) {
      if (experience.productUrl) expect(trustedPortfolioHost(experience.productUrl)).not.toBeNull();
    }
  }
});

test('recognizes Google Play only as an exact trusted HTTPS authority', () => {
  expect(trustedPortfolioHost('https://play.google.com/store/apps/details?id=com.realplazago.app')).toBe('play.google.com');
  expect(trustedPortfolioHost('https://PLAY.GOOGLE.COM/store/apps/details?id=test')).toBe('play.google.com');
  expect(trustedPortfolioHost('https://trinidadsalud.com.ar/?next=play.google.com')).toBe('trinidadsalud.com.ar');
});

test.each([
  'https://play.google.com.attacker.invalid/',
  'https://attacker.invalid/play.google.com',
  'https://play.google.com@attacker.invalid/',
  'https://attacker.invalid@play.google.com/',
  'https://play.google.com:444/',
  'https://play.google.com\\\\@attacker.invalid/',
  'https://play%2egoogle.com/',
  'https://play.google.com./',
  'http://play.google.com/',
  'javascript:alert(1)',
  'intent://play.google.com/',
  ' https://play.google.com/',
  'https://play.google.com/\n',
  null,
  3,
])('rejects untrusted or malformed destinations: %s', term => {
  expect(trustedPortfolioHost(term)).toBeNull();
});