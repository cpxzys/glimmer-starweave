import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { strict as assert } from 'node:assert';
import { transform } from 'esbuild';

const dev = process.argv.includes('--dev');
const check = process.argv.includes('--check');
const root = new URL('.', import.meta.url);
const filename = dev ? 'Starweave-Dev.html' : 'Starweave-Offline.html';
const output = new URL('dist/' + filename, root);
const read = name => readFile(new URL(name, root), 'utf8');
const [template, markup, appearance, ...combat] = await Promise.all([
  'Starweave.source.html', 'tide.html', 'tide.css', 'resonance.js', 'glyphs.js', 'talents.js', 'realms.js', 'fields.js', 'landscape.js', 'devices.js', 'bestiary.js', 'insignia.js', 'radiance.js', 'echoes.js', 'weaving.js', 'spells.js', 'omens.js', 'bulwark.js', 'onslaught.js', 'lettering.js', 'codex.js', 'draft.js', 'tide.js'
].map(read));
const names = combat.flatMap(s => Array.from(s.matchAll(/^function (\w+)/gm), m => m[1]));
assert.equal(new Set(names).size, names.length, '试炼模块函数重名');
const source = template.replaceAll('\r\n','\n')
  .replace('</style>', () => appearance+'\n</style>')
  .replace('</main>', () => markup+'\n</main>')
  .replace('startPilot();', () => 'const tide=(()=>{\n'+combat.join('\n')+'\n})();\nstartPilot();');
const css = source.match(/<style>([\s\S]+?)<\/style>/)[1];
const js = source.match(/<script>([\s\S]+?)<\/script>/)[1];
const files = [
  ...Array.from({length:4},(_,i)=>['atlas'+i+'.png','duel'+i+'.mp3']).flat(),
  'stone.webp','shiver.mp3','chink.mp3','sparks.mp3','slam.mp3',
  'mill.webp','idol.webp','hart.webp','bloom.webp','mine.mp3','hart.mp3','bloom.mp3','air.mp3',
  'tidewell.webp','tidevault.webp','tidethrone.webp','tidelily.webp','tide.mp3','abyss.mp3','pearl.mp3','drip.mp3',
  'frostspire.webp','frostheights.webp','frostlair.webp','frostlight.webp','frost.mp3','rime.mp3','aurora.mp3','snow.mp3',
  'ashforge.webp','ashheights.webp','ashnest.webp','ashdawn.webp','ember.mp3','eclipse.mp3','dawn.mp3','coalbed.mp3'
];
const media = await Promise.all(files.map(async name => {
  const bytes = await readFile(new URL('assets/' + name,root));
  return '<script type="application/octet-stream" id="asset-' + name + '">' + bytes.toString('base64') + '</script>';
}));
const options = {target:'es2021', charset:'utf8', legalComments:'none'};
const game = dev ? js : (await transform(js, {
  ...options, loader:'js', format:'iife', minify:true
})).code;
const style = dev ? css : (await transform(css, {
  ...options, loader:'css', minifyWhitespace:true
})).code;
const loader = [
  '(async()=>{',
  'if(!window.DecompressionStream){document.body.textContent="请用新版 Chrome、Edge 或 Safari 打开星织。";return}',
  'const data=document.getElementById("bundle");',
  'const bytes=Uint8Array.from(atob(data.textContent),ch=>ch.charCodeAt(0));',
  'const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));',
  'const code=document.createElement("script");',
  'code.textContent=await new Response(stream).text();data.replaceWith(code);',
  '})();'
].join('');
const digest = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
const policy = [
  "default-src 'none'", "connect-src 'none'", "base-uri 'none'", "form-action 'none'",
  "style-src 'unsafe-inline'", "img-src data: blob:", 'script-src '+digest(loader)+' '+digest(game)
].join('; ');

// 压缩实现可能随 Node.js 版本变化，核对解压后的脚本和完整页面。
const current = check ? await readFile(output, 'utf8') : '';
const packed = check
  && !dev ? current.match(/<script id="bundle" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/)[1]
  : gzipSync(game,{level:9}).toString('base64');
assert.ok(gunzipSync(Buffer.from(packed,'base64')).toString('utf8') === game, '脚本内容不一致');
const app = dev ? '<script>'+game+'</script>' :
  '<script id="bundle" type="application/octet-stream">'+packed+'</script><script>'+loader+'</script>';
const html = source
  .replace('<meta charset="utf-8">', s => s+(dev?'':'<meta http-equiv="Content-Security-Policy" content="'+policy+'">'))
  .replace(/<style>[\s\S]+?<\/style>/, () => '<style>'+style+'</style>')
  .replace(/<script>[\s\S]+?<\/script>/, () => media.join('\n')+'\n'+app);
assert.doesNotMatch(html, /sourceMappingURL|<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:/i);
assert.ok(Buffer.byteLength(html) < 100000000);
if (check) {
  assert.ok(current === html, '游戏文件与当前源码或素材不匹配');
} else {
  await mkdir(new URL('dist/',root),{recursive:true});
  await writeFile(output,html);
}
console.log(check ? 'Verified' : 'Built', 'dist/'+filename, Buffer.byteLength(html), 'bytes');
console.log('SHA256', createHash('sha256').update(html).digest('hex'));
