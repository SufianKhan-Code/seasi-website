import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

async function prerender() {
  const distDir = path.resolve('dist');
  const indexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  const rootRegex = /<div id="root"[^>]*>[\s\S]*?<\/div>/;

  if (!rootRegex.test(template)) {
    throw new Error('Could not find <div id="root"> in dist/index.html');
  }

  // 1. Build SSR bundle using Vite (works reliably on Vercel + Vite 8)
  const ssrDir = path.resolve('dist-ssr');
  await build({
    logLevel: 'error',
    build: {
      ssr: 'src/entry-server.jsx',
      outDir: 'dist-ssr',
      emptyOutDir: true,
    },
  });

  // Find generated SSR entry file (.js or .mjs)
  const ssrFiles = fs.readdirSync(ssrDir);
  const entryFile = ssrFiles.find((f) => f.endsWith('.js') || f.endsWith('.mjs'));

  if (!entryFile) {
    throw new Error('SSR entry file not found in dist-ssr.');
  }

  const entryPath = path.join(ssrDir, entryFile);
  const { render } = await import(pathToFileURL(entryPath).href);

  // 2. Prerender Home page (/)
  const { html: homeHtml } = render('/');
  const homePage = template.replace(
    rootRegex,
    () => `<div id="root">${homeHtml}</div>`
  );
  fs.writeFileSync(indexPath, homePage, 'utf-8');

  // 3. Prerender About page (/about)
  const { html: aboutHtml } = render('/about');
  let aboutPage = template.replace(
    rootRegex,
    () => `<div id="root">${aboutHtml}</div>`
  );

  aboutPage = aboutPage
    .replace(
      /<title>[\s\S]*?<\/title>/,
      '<title>About SEASI — Organization Entity Profile</title>'
    )
    .replace(
      /<link rel="canonical" href="https:\/\/seasi-website\.vercel\.app\/?"/,
      '<link rel="canonical" href="https://seasi-website.vercel.app/about" />'
    )
    .replace(
      /<meta property="og:url" content="https:\/\/seasi-website\.vercel\.app\/?"/,
      '<meta property="og:url" content="https://seasi-website.vercel.app/about" />'
    );

  const aboutPath = path.join(distDir, 'about.html');
  fs.writeFileSync(aboutPath, aboutPage, 'utf-8');

  // 4. Cleanup temporary SSR build folder
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log('✅ Prerendered / and /about successfully.');
}

prerender().catch((err) => {
  console.error('❌ Prerender failed:', err);
  process.exit(1);
});