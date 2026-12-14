import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToString } from 'react-dom/server';
import App from '../src/App';

test('SSR renders home page with all 6 apps and legal directory', () => {
  const html = renderToString(<App initialRoute="/" />);
  assert.ok(html.includes('Small, well-made apps for everyday devices.'));
  assert.ok(html.includes('LG TV Remote'));
  assert.ok(html.includes('Reports Unfollowers Followers'));
  assert.ok(html.includes('Star Finder: Constellation Map'));
  assert.ok(html.includes('Conduit Bending: EMT Pipe Calc'));
  assert.ok(html.includes('Yestero: Film &amp; Digicam Camera'));
  assert.ok(html.includes('SetupSpeaker'));
  assert.ok(html.includes('/child-safety-standards'));
});

test('SSR renders studio and app legal pages with tables, blockquotes, links, and code', () => {
  const pottoPolicy = renderToString(<App initialRoute="/potto/policy" />);
  assert.ok(pottoPolicy.includes('<table'));
  assert.ok(pottoPolicy.includes('Cloudflare (Workers, D1, R2, Workers AI)'));

  const pottoTerms = renderToString(<App initialRoute="/potto/terms" />);
  assert.ok(pottoTerms.includes('<blockquote'));
  assert.ok(pottoTerms.includes('If you have a food allergy'));

  const conduitPolicy = renderToString(<App initialRoute="/conduit-bending/policy" />);
  assert.ok(conduitPolicy.includes('href="mailto:nganmaster13@gmail.com"'));

  const speakerSupport = renderToString(<App initialRoute="/speaker-remote/support" />);
  assert.ok(speakerSupport.includes('<code'));
  assert.ok(speakerSupport.includes('<ul'));

  for (const route of [
    '/policy',
    '/terms',
    '/child-safety-standards',
    '/yestero/policy',
    '/star-finder/policy',
  ]) {
    const html = renderToString(<App initialRoute={route} />);
    assert.ok(html.includes('<article'), `Expected <article> on ${route}`);
  }

  const notFound = renderToString(<App initialRoute="/unknown-app/policy" />);
  assert.ok(notFound.includes('Page not found'));
});
