import { cp, readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export function siteOrigin(env) {
  const value = env.SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL ||
    env.VERCEL_URL || 'http://localhost:3000';
  const url = new URL(value.includes('://') ? value : 'https://' + value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be a plain site origin such as https://example.org');
  }
  if (env.VERCEL && ['localhost','127.0.0.1'].includes(url.hostname)) {
    throw new Error('Set SITE_URL to your public domain or enable Vercel system environment variables.');
  }
  return url.origin;
}

export async function build(origin = siteOrigin(process.env), testing = false) {
  const out = join(root, testing ? 'dist-test' : 'dist');
  await rm(out, { recursive:true, force:true });
  await cp(join(root,'public'), out, {recursive:true});
  const render = async (input, target) => {
    const source = await readFile(input, 'utf8');
    await writeFile(target, source.replaceAll('__SITE_ORIGIN__', origin));
  };
  for (const name of await readdir(join(root,'views'))) {
    if (!name.endsWith('.html')) continue;
    const dir = name === 'index.html' ? out : join(out, name.slice(0,-5));
    await mkdir(dir, {recursive:true});
    await render(join(root,'views',name), join(dir,'index.html'));
  }
  for (const name of ['robots.txt','sitemap.xml']) {
    await render(join(root,'public',name),join(out,name));
  }
  console.log('Built OpenCodeX for ' + origin);
  return out;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await build();
