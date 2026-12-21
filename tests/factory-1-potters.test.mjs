import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const data = JSON.parse(readFileSync(new URL('../src/data/factory-1-potters.json', import.meta.url), 'utf8'));
const article = readFileSync(new URL('../dist/tea/factory-1-potters/index.html', import.meta.url), 'utf8');
const category = readFileSync(new URL('../dist/tea/yixing/index.html', import.meta.url), 'utf8');

test('potter register preserves the historical entries and work photos', () => {
  assert.equal(data.potters.length, 674);
  assert.equal(new Set(data.potters.map(p => p.name)).size, 674);
  assert.equal(data.potters.filter(p => p.dated).length, 132);
  assert.equal(data.potters.filter(p => p.profile).length, 81);
  assert.equal(data.potters.filter(p => p.secondary).length, 169);
  assert.equal(data.potters.filter(p => p.photos.length).length, 87);
  assert.equal(data.potters.flatMap(p => p.photos).length, 280);
  for (const p of data.potters) {
    assert.ok(p.historyHtml && p.bioHtml && p.pinyin && p.simplified);
    for (const photo of p.photos) {
      assert.match(photo.url, /^https:\/\//);
      assert.ok(photo.source && photo.caption && photo.kind);
    }
  }
  const refs = data.potters.flatMap(p => [...p.historyHtml.matchAll(/href="#(src-[^"]+)"/g)].map(match => match[1]));
  for (const ref of refs) assert.ok(data.sourceKeyHtml.includes(`id="${ref}"`), `Missing historical source ${ref}`);
});

test('Astro page is listed in Yixing and contains the full register, hero and filters', () => {
  assert.match(category, /href="\/tea\/factory-1-potters\/"/);
  assert.match(article, /Factory 1 Potters: An Illustrated Historical Register/);
  assert.match(article, /<img[^>]*hero-potter[^>]*>/);
  assert.equal((article.match(/<details class="potter"/g) || []).length, 674);
  assert.equal((article.match(/<img data-src="https:\/\//g) || []).length, 280);
  for (const attr of ['data-search','data-evidence','data-edition','data-more','data-status']) assert.match(article, new RegExp(attr));
  assert.match(article, /<option value="photos"[^>]*>With photographs<\/option>/);
  assert.match(article, /<option value="dated"[^>]*>Dated historical evidence<\/option>/);
});

test('seal impressions are stored locally and render collapsed', () => {
  const pictured = data.potters.filter(p => p.seals.length);
  assert.equal(pictured.length, 245);
  for (const seal of pictured.flatMap(p => p.seals)) {
    assert.ok(existsSync(new URL(`../public${seal.src}`, import.meta.url)), `Missing seal file ${seal.src}`);
    assert.match(seal.source, /^https:\/\/signet\.teapotway\.com\//);
    assert.ok(seal.caption && seal.width && seal.height);
  }
  assert.equal((article.match(/<details class="potter-seals"/g) || []).length, 245);
  assert.doesNotMatch(article, /<details class="potter-seals"[^>]*\sopen/);
  assert.equal(pictured.flatMap(p => p.seals).filter(s => s.archiveName).length, 14);
  assert.match(article, /Archive spelling: 徐玲豔/);
  assert.match(article, /<option value="seals"[^>]*>With seal impressions<\/option>/);
});
