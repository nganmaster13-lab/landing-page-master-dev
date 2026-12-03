import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { appDocumentGroups } from '../src/data/appDocuments';

const template = await readFile('dist/index.html', 'utf8');
const root = '<div id="root"></div>';
if (!template.includes(root)) {
  throw new Error('The built index.html is missing the app root.');
}

for (const { appName, pages } of appDocumentGroups) {
  for (const page of pages) {
    const routePath = join('dist', page.route.slice(1));
    const markup = renderToString(<App initialRoute={page.route} />);
    const title = renderToString(<title>{`${appName} ${page.title}`}</title>);
    const html = template
      .replace(/<title>[^<]*<\/title>/, () => title)
      .replace(root, () => `<div id="root" data-route="${page.route}">${markup}</div>`);
    await mkdir(routePath, { recursive: true });
    await writeFile(join(routePath, 'index.html'), html);
  }
}
