import test from 'node:test';
import assert from 'node:assert/strict';
import { rooms, items, route, clip, distance } from './world.js';
import { sticker } from './stickers.js';

test('All collectibles have unique ids and art. Every room has a way back.', () => {
  assert.equal(items.length, 12);
  assert.equal(new Set(items.map(item => item.id)).size, 12);
  for (const item of items) assert.ok(sticker(item.id).includes('<path'));
  for (const [id, r] of Object.entries(rooms)) {
    assert.equal(r.spots.filter(s => !s.room).length, 3);
    for (const exit of r.spots.filter(s => s.room)) {
      assert.ok(rooms[exit.room].spots.some(s => s.room === id));
    }
  }
});
for (const [id, r] of Object.entries(rooms)) {
  test(id + ' paths reach each object and stay within the floor', () => {
    const starts = [r.start, ...r.floor, ...r.spots.map(p => clip(id, ...p.to))];
    for (const start of starts) for (const point of r.spots) {
      const stops = route(id, start, point.to);
      let p = start;
      for (const next of stops) {
        for (let j = 0; j <= 12; j++) {
          const q = p.map((v,i) => v + (next[i] - v) * j / 12);
          assert.ok(distance(clip(id, ...q), q) < 1e-5);
        }
        p = next;
      }
      assert.ok(distance(p, clip(id, ...point.to)) < 1e-5);
      assert.ok(distance(p, point.to) < 60);
    }
  });
}

test('The static game is self-contained under a GitHub Pages project path', async () => {
  const { readFile } = await import('node:fs/promises');
  const base = new URL('https://denglxkeith.github.io/naiwa-home/');
  const visited = new Set();
  async function check(file, origin) {
    const resource = new URL(file, origin);
    assert.ok(resource.href.startsWith(base.href), 'external resource: ' + file);
    if (visited.has(resource.href)) return;
    visited.add(resource.href);
    const data = await readFile(new URL(resource.href.slice(base.href.length), import.meta.url));
    assert.ok(data.length > 0, 'missing asset data: ' + file);
    if (file.endsWith('.glb')) assert.equal(data.subarray(0,4).toString(), 'glTF');
    if (file.endsWith('.webp')) assert.equal(data.subarray(8,12).toString(), 'WEBP');
    if (file.endsWith('.html') || file.endsWith('.js')) {
      const source = data.toString();
      const re = file.endsWith('.html') ? /(?:href|src)=["']([^"']+)["']/g :
        /(?:from\s*|import\(\s*|new URL\(\s*)["'](\.{1,2}\/[^"']+)["']/g;
      for (const m of source.matchAll(re)) await check(m[1],resource);
    }
  }
  for (const asset of ['index.html','assets/poses.webp','assets/naiwa-refined.glb',
      ...Object.keys(rooms).map(r=>'assets/'+r+'.webp')]) await check(asset,base);
});
