import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { strict as assert } from 'node:assert';
import { transform } from 'esbuild';

const source = await readFile(new URL('Starweave.source.html', import.meta.url), 'utf8');
const out = new URL('Starweave-Offline.html', import.meta.url);
const check = process.argv.includes('--check');
const script = source.match(/<script>([\s\S]+?)<\/script>/)[1];
const css = source.match(/<style>([\s\S]+?)<\/style>/)[1];
const { code: game } = await transform(script, {
  loader: 'js', format: 'iife', target: 'es2021', minify: true, charset: 'utf8',
  legalComments: 'none', sourcemap: false
});
const styles = await transform(css, {
  loader: 'css', minifyWhitespace: true, legalComments: 'none', charset: 'utf8'
});

const loader = [
  '(async()=>{',
  'if(!window.DecompressionStream){document.body.textContent="请用新版 Chrome、Edge 或 Safari 打开此离线文件。";return}',
  'const data=document.getElementById("bundle");',
  'const bytes=Uint8Array.from(atob(data.textContent),ch=>ch.charCodeAt(0));',
  'const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));',
  'const game=document.createElement("script");',
  'game.textContent=await new Response(stream).text();',
  'data.replaceWith(game);',
  '})();'
].join('');
const digest = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
const policy = [
  "default-src 'none'", "connect-src 'none'", "base-uri 'none'", "form-action 'none'",
  "style-src 'unsafe-inline'", "img-src data: blob:",
  'script-src ' + digest(loader) + ' ' + digest(game)
].join('; ');

// Different zlib versions may compress the same game into different byte streams.
const existing = check ? await readFile(out,'utf8') : '';
const packed = check
  ? existing.match(/<script id="bundle" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/)[1]
  : gzipSync(game, {level: 9}).toString('base64');
assert.equal(gunzipSync(Buffer.from(packed,'base64')).toString('utf8'), game);
const release = source
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">')
  .replace(/<style>[\s\S]+?<\/style>/, () => '<style>'+styles.code+'</style>')
  .replace(/<script>[\s\S]+?<\/script>/, () =>
    '<script id="bundle" type="application/octet-stream">'+packed+'</script>\n<script>'+loader+'</script>')
  .replace(/<!--[\s\S]*?-->/g,'');
assert.doesNotMatch(release, /sourceMappingURL|<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:/i);
if (check) {
  assert.ok(release === existing, '离线文件与当前源码不匹配');
} else {
  await writeFile(out,release);
}
console.log(check ? 'Verified' : 'Built', 'Starweave-Offline.html', Buffer.byteLength(release), 'bytes');
console.log('SHA256', createHash('sha256').update(release).digest('hex'));
