import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

async function prerender() {
  const distDir = path.resolve('dist');
  const indexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  const rootRegex = /<div id="root">\s*<\/div>/;

  if (!rootRegex.test(template)) {
    throw new Error('Could not find empty <div id="root"></div> in dist/index.html');
  }

  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });

  try {
    const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');

    // 1. Home page prerender
    const { html: homeHtml } = render('/');
    const homePage = template.replace(
      rootRegex,
      `<div id="root">${homeHtml}</div>`
    );
    fs.writeFileSync(indexPath, homePage);

    // 2. About page prerender
    const { html: aboutHtml } = render('/about');
    let aboutPage = template.replace(
      rootRegex,
      `<div id="root">${aboutHtml}</div>`
    );
    aboutPage = aboutPage.replace(
      /<title>[\s\S]*?<\/title>/,
      '<title>About SEASI — Organization Entity Profile</title>'
    );

    const aboutPath = path.join(distDir, 'about.html');
    fs.writeFileSync(aboutPath, aboutPage);

    console.log('✅ Prerendered / and /about successfully.');
  } finally {
    await vite.close();
  }
}

prerender().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});