import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access,readFile,rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build,siteOrigin } from '../scripts/build.js';

const origin='https://ocx-example.vercel.app';
test('build all pages with the production URL and local assets',async t=>{
  assert.equal(siteOrigin({VERCEL_PROJECT_PRODUCTION_URL:'ocx-example.vercel.app',VERCEL_URL:'preview.example.com'}),origin);
  assert.equal(siteOrigin({SITE_URL:origin+'/'}),origin);
  assert.throws(()=>siteOrigin({SITE_URL:'https://bad.example/path'}));
  const dir=await build(origin,true);
  t.after(()=>rm(dir,{recursive:true,force:true}));
  for(const section of ['','contributors/','privacy/','credits/','terms/','storage/','feedback/']){
    const page=await readFile(join(dir,section,'index.html'),'utf8');
    assert.ok(page.includes('class="discord-help" href="https://discord.gg/UKW8YWqHv" target="_blank" rel="noopener noreferrer"'));
    assert.ok(page.includes('rel="canonical" href="'+origin+'/'+section+'"'));
    assert.ok(page.includes('property="og:image" content="'+origin+'/opencodex-card.png"'));
    assert.doesNotMatch(page,/__SITE_ORIGIN__|chatgpt\.site/);
    for(const [,value] of page.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(value,origin+'/'+section);
      if(url.origin!==origin)continue;
      await access(join(dir,url.pathname,url.pathname.endsWith('/')?'index.html':''));
    }
  }
  const app=await readFile(join(dir,'routes.js'),'utf8');
  assert.doesNotMatch(await readFile(join(dir,'app.js'),'utf8'),/skipLevel8/);
  assert.equal(app.match(/const levelRoutes = \[(.*?)\]/)[1].split(',').length,9);
  const shots=await readFile(join(dir,'github-images.js'),'utf8');
  for(const name of Object.keys(JSON.parse(shots.match(/const sources=(.*);/)[1])))await access(join(dir,'github',name+'.png'));
  for(const file of ['robots.txt','sitemap.xml'])assert.ok((await readFile(join(dir,file),'utf8')).includes(origin+'/'));
});


test('Finish and the feedback page open the course form without prefilled data',async()=>{
  for(const section of ['contributors','feedback']){
    const html=await readFile(new URL('../src/pages/'+section+'.html',import.meta.url),'utf8');
    const anchor=html.match(/<a [^>]+>(?:Finish|Open Google Forms ↗)<\/a>/u)?.[0];
    assert.ok(anchor);
    assert.equal(anchor.match(/href="([^"]+)"/)[1],"https://forms.gle/rnA7nrcwFiRD2TU2A");
    assert.ok(anchor.includes('target="_blank"') && anchor.includes('rel="noopener noreferrer"'));
    assert.doesNotMatch(html,/<form |feedback[.]js/);
  }
});
