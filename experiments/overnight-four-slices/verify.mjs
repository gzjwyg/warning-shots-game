import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';

const directory = new URL('./', import.meta.url);
const games = ['a.html', 'b.html', 'c.html', 'd.html'];
const files = ['index.html','reading.html','playtest.html',...games];
const links = (markup) => [...markup.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map(match=>match[1]);
for (const file of files) {
  const markup = await readFile(new URL(file,directory),'utf8');
  assert.match(markup,/<html\b[^>]*\blang=["']zh/i,file+' has Chinese language metadata');
  assert.match(markup,/<meta\b[^>]*\bname=["']viewport/i,file+' has phone viewport');
  assert.doesNotMatch(markup,/<(?:script|iframe|img|audio|video|source|link)\b[^>]*(?:src|href)=["'](?:https?:)?\/\//i,file+' depends on external resource');
  const scripts = [...markup.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  if (games.includes(file)) assert.ok(scripts.length>0,file+' is executable');
  for (const [,,body] of scripts) new Script(body,{filename:file});
  for (const url of links(markup)) {
    const [raw, hash] = url.split('#');
    const p = raw.split('?')[0].replace(/^\.\//,'');
    if (p && !p.match(/^[a-z]+:/i)) {
      assert.ok(files.includes(p),file+' invalid local page '+url);
    }
    if (hash && (!p || files.includes(p))) {
      const target = p ? await readFile(new URL(p,directory),'utf8') : markup;
      assert.ok(target.includes('id="'+hash+'"')||target.includes("id='"+hash+"'"),file+' missing anchor '+url);
    }
  }
  console.log('PASS',file);
}
const home = await readFile(new URL('index.html',directory),'utf8');
for (const game of games) assert.ok(links(home).includes(game),'launcher missing '+game);
console.log('PASS 改了本地入口链接、脚本或中文页面时，运行 node verify.mjs。');

const guide = await readFile(new URL('playtest.html',directory),'utf8');
assert.ok(links(home).includes('playtest.html'),'launcher missing playtest guide');
for (const game of games) assert.ok(links(guide).includes(game),'guide missing '+game);
