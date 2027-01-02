import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LINK_ICONS, buildEnDict, escapeHtml, renderAllWorks, renderWorks, validateContent } from '../public/content-render.js';
import worker from '../src/worker.js';

const origin = 'https://site.example';
const publishAt = '2026-11-30T07:30:00+09:00';
const publication = Date.parse(publishAt);
const staticBody = readFileSync(new URL('../public/content.json', import.meta.url), 'utf8');
const baseline = JSON.parse(staticBody);
const scheduled = {
  id: 'w-you-are-the-carnival',
  series: 'featured',
  title: 'YOU ARE THE CARNIVAL',
  image: 'assets/works/you-are-the-carnival.jpg',
  publishAt,
  descJa: '公開前の説明',
  descEn: 'Scheduled description',
  links: [{ href: 'https://work.example', labelJa: '作品サイト' }]
};
const leadIndex = baseline.works.findIndex(work => work.id === 'w-talkback');
const content = { ...baseline, works: [...baseline.works] };
content.works.splice(leadIndex, 0, scheduled);
const storedBody = JSON.stringify(content, null, 2);
const twoColumns = data => ({ ...data, series: data.series.map(series => series.id === 'featured' ? { ...series, columns: 2 } : series) });
const talkBackCard = /<article [^>]*data-work="w-talkback">[\s\S]*?<\/article>/;

function makeEnv(stored = storedBody) {
  const data = new Map([['site-content', stored]]);
  return {
    ADMIN_TOKEN: randomUUID(),
    SITE_CONTENT: {
      get: async (key, type) => type === 'json' ? JSON.parse(data.get(key) ?? 'null') : data.get(key),
      put: async (key, value) => data.set(key, value)
    },
    ASSETS: {
      fetch: async request => new URL(request.url).pathname === '/content.json'
        ? new Response(staticBody)
        : new Response(null, { status: 404 })
    }
  };
}

function fetchContent(env, init) {
  return worker.fetch(new Request(`${origin}/api/content`, init), env);
}

test('公開 API は公開1ms前に作品の全項目を除き、公開時刻から返す', async t => {
  let now = publication - 1;
  t.mock.method(Date, 'now', () => now);
  const env = makeEnv();
  const publicResponse = await fetchContent(env);
  assert.equal(publicResponse.status, 200);
  assert.deepEqual(await publicResponse.json(), baseline);
  assert.match(publicResponse.headers.get('cache-control'), /no-store/);

  const invalid = await fetchContent(env, { headers: { authorization: `Bearer ${randomUUID()}` } });
  assert.deepEqual(await invalid.json(), baseline);
  assert.equal(invalid.headers.get('etag'), publicResponse.headers.get('etag'));

  for (now of [publication, publication + 1]) {
    const released = await fetchContent(env);
    assert.deepEqual(await released.json(), content);
    assert.notEqual(released.headers.get('etag'), publicResponse.headers.get('etag'));
  }
});

test('認証済み GET と If-Match 付き保存は未公開作品を保持する', async t => {
  t.mock.method(Date, 'now', () => publication - 1);
  const env = makeEnv();
  const headers = { authorization: `Bearer ${env.ADMIN_TOKEN}` };
  const admin = await fetchContent(env, { headers });
  assert.equal(await admin.text(), storedBody);

  const publicTag = (await fetchContent(env)).headers.get('etag');
  const edited = { ...content, updatedAt: '2026-11-29' };
  const save = etag => fetchContent(env, {
    method: 'PUT',
    headers: { ...headers, 'if-match': etag },
    body: JSON.stringify(edited)
  });
  assert.equal((await save(publicTag)).status, 412);
  assert.equal((await save(admin.headers.get('etag'))).status, 200);
  const reloaded = await (await fetchContent(env, { headers })).json();
  assert.deepEqual(reloaded.works.find(work => work.id === scheduled.id), scheduled);
  const published = await (await fetchContent(env)).json();
  assert.ok(!published.works.some(work => work.id === scheduled.id));
});

test('KV が空のときは静的 JSON を返し、その ETag から初回保存できる', async () => {
  const env = makeEnv(null);
  const headers = { authorization: `Bearer ${env.ADMIN_TOKEN}` };
  const response = await fetchContent(env, { headers });
  assert.equal(response.headers.get('x-content-source'), 'static');
  assert.equal(await response.text(), staticBody);
  const saved = await fetchContent(env, {
    method: 'PUT',
    headers: { ...headers, 'if-match': response.headers.get('etag') },
    body: storedBody
  });
  assert.equal(saved.status, 200);
});

test('トップ・作品一覧・英訳は公開時刻まで作品を描画しない', t => {
  let now = publication - 1;
  t.mock.method(Date, 'now', () => now);
  assert.equal(renderWorks(content), renderWorks(baseline));
  assert.equal(renderAllWorks(content), renderAllWorks(baseline));
  assert.deepEqual(buildEnDict(content), buildEnDict(baseline));
  now = publication;
  assert.equal(buildEnDict(content)[`${scheduled.id}-desc`], scheduled.descEn);
});

test('トップと作品一覧の全作品カードでリンクを題の行に置く', () => {
  for (const render of [renderWorks, renderAllWorks]) {
    const html = render(baseline);
    assert.doesNotMatch(html, /class="work-link\b/);
    const cards = [...html.matchAll(/<article [^>]*data-work="([^"]+)">[\s\S]*?<\/article>/g)];
    assert.equal(cards.length, baseline.works.length);
    for (const [card, id] of cards) {
      const work = baseline.works.find(item => item.id === id);
      const titleRow = card.match(/<div class="work-title-row">\s*<h[34] class="work-title">[^<]*<\/h[34]>\s*(?:<div class="work-icon-links">([\s\S]*?)<\/div>\s*)?<\/div>/);
      assert.ok(titleRow, id);
      const anchors = /<a class="work-icon-link" href="([^"]+)"/g;
      const expected = (work.links ?? []).filter(link => link.hidden !== true).map(link => escapeHtml(link.href));
      assert.deepEqual([...card.matchAll(anchors)].map(match => match[1]), expected, id);
      assert.deepEqual([...(titleRow[1] ?? '').matchAll(anchors)].map(match => match[1]), expected, id);
    }
  }
});

test('題の横のアイコンをホストで選び、読み上げラベルを付ける', () => {
  const examples = [
    ['https://x.com/example', 'x'],
    ['https://twitter.com/example', 'x'],
    ['https://www.youtube.com/watch?v=example', 'youtube'],
    ['https://youtu.be/example', 'youtube'],
    ['https://www.tiktok.com/example', 'tiktok'],
    ['https://www.instagram.com/example', 'instagram'],
    ['https://work.example/', null],
    ['https://youtube.com.example.org/', null],
    ['/works/', null]
  ];
  const links = examples.map(([href], index) => ({
    href, labelJa: `リンク${index} →`, labelEn: `Link ${index} →`, labelKey: `test-link-${index}`
  }));
  const data = { works: [{ ...scheduled, publishAt: undefined, links }] };
  const html = renderAllWorks(data);
  const dict = buildEnDict(data);
  const icons = [...html.matchAll(/<a class="work-icon-link" href="([^"]+)"[^>]* title="([^"]+)">([\s\S]*?)<\/a>/g)];
  assert.equal(icons.length, examples.length);
  for (const [index, [href, icon]] of examples.entries()) {
    const [, actualHref, title, body] = icons[index];
    assert.equal(actualHref, href);
    assert.equal(title, `リンク${index}`);
    assert.ok(body.includes(`<span class="visually-hidden" data-i18n="test-link-${index}">リンク${index}</span>`));
    assert.equal(dict[`test-link-${index}`], `Link ${index}`);
    if (icon) {
      assert.ok(body.includes(`<path d="${LINK_ICONS[icon].path}"></path>`), href);
    } else {
      assert.match(body, /viewBox="0 0 24 24"[^>]*fill="none" stroke="currentColor"[^>]*><path d="[^"]+"><\/path><\/svg>/);
    }
  }
});

test('トップと作品一覧で、公開時刻に TALK BACK の X 投稿がカード右の埋め込みから詳細のリンクに変わる', t => {
  let now;
  t.mock.method(Date, 'now', () => now);
  for (const render of [renderWorks, renderAllWorks]) {
    now = publication - 1;
    const before = render(twoColumns(content));
    assert.match(before, /<div class="works-grid cols-2 lead-first lead-posts">/);
    assert.doesNotMatch(before.match(talkBackCard)?.[0] ?? '', /class="work-posts reveal"|class="work-post-note"/);
    const right = before.match(/<\/article>\s*<div class="work-posts reveal"[\s\S]*?(?=<article )/)?.[0] ?? '';
    assert.equal([...right.matchAll(/class="work-post"/g)].length, 3);

    now = publication;
    const html = render(content);
    assert.match(html, /id="series-featured">[\s\S]*?<div class="works-grid cols-3">/);
    assert.deepEqual(
      [...html.matchAll(/data-work="([^"]+)"/g)].slice(0, 9).map(match => match[1]),
      ['w-leer-2026', scheduled.id, 'w-talkback', 'w2', 'w5', 'w-two-candles', 'w-advent-karendar', 'w-light-leak', 'w-she-said-yes']
    );
    const inside = html.match(talkBackCard)?.[0] ?? '';
    const note = inside.match(/<details class="work-details">[\s\S]*?<p class="work-desc"[^>]*>[^\n]*<\/p>\s*<p class="work-post-note">10\/18 受賞の報告：([^\n]+)<\/p>\s*<\/details>\s*<\/div>\s*<\/article>$/)?.[1];
    assert.ok(note);
    const posts = baseline.works.find(work => work.id === 'w-talkback').posts;
    assert.deepEqual(
      note.split('・').map(link => link.match(/^<a href="([^"]+)" target="_blank" rel="noopener">([^<]+)<\/a>$/)?.slice(1)),
      posts.map((post, index) => [post.href, ['AoKi¹⁰⁴', 'Sentaku', 'りあ'][index]])
    );
    assert.doesNotMatch(inside, /twitter-tweet|class="work-posts|class="work-post-links/);
    for (const post of posts) assert.ok(!inside.replace(note, '').includes(post.href));
    assert.doesNotMatch(html, /<\/article>\s*<div class="work-posts reveal"/);
    assert.match(html, /<article class="work-card reveal" id="w-she-said-yes"/);
    const lightLeak = html.match(/<article [^>]*data-work="w-light-leak">[\s\S]*?<\/article>/)?.[0] ?? '';
    assert.equal([...lightLeak.matchAll(/data-video="(?:\.\.\/)?assets\/works\/light-leak\/index\.m3u8"/g)].length, 2);
  }
});

test('詳細が無い作品には公開後の投稿リンクを描画しない', t => {
  t.mock.method(Date, 'now', () => publication);
  const { posts } = baseline.works.find(work => work.id === 'w-talkback');
  const data = { ...content, works: content.works.map(work => work.id === 'w-talkback' ? { ...work, descJa: '' } : work) };
  for (const render of [renderWorks, renderAllWorks]) {
    const card = render(data).match(talkBackCard)?.[0];
    assert.ok(card);
    assert.doesNotMatch(card, /<details|work-post-note/);
    for (const post of posts) assert.ok(!card.includes(post.href));
  }
});

test('シリーズの lead は true と false も引き続き使える', t => {
  t.mock.method(Date, 'now', () => publication);
  const featured = content.series.find(series => series.id === 'featured');
  for (const lead of [true, false]) {
    const data = { ...content, series: content.series.map(series => series === featured ? { ...series, columns: 2, lead } : series) };
    assert.deepEqual(validateContent(data), []);
    const html = renderWorks(data);
    assert.equal(html.includes('class="works-grid cols-2 lead-first"'), lead);
  }
});

test('時刻が不正な作品は検証に失敗し、公開 API にも描画にも出ない', async () => {
  for (const invalid of ['2026-11-30T07:30:00', '2026-02-30T07:30:00+09:00']) {
    const badContent = { ...content, works: [...baseline.works, { ...scheduled, publishAt: invalid }] };
    assert.match(validateContent(badContent).join('\n'), /publishAt/);
    assert.equal(renderWorks(badContent), renderWorks(baseline));
    const response = await fetchContent(makeEnv(JSON.stringify(badContent)));
    assert.deepEqual(await response.json(), baseline);
  }
});

test('予約画像は時刻前と KV 未登録時に静的アセットへ委譲しない', async t => {
  t.mock.method(Date, 'now', () => publication - 1);
  for (const stored of [storedBody, null]) {
    const env = makeEnv(stored);
    env.ASSETS.fetch = () => assert.fail('予約画像は静的アセットに含めない');
    for (const method of ['GET', 'HEAD']) {
      const response = await worker.fetch(new Request(`${origin}/${scheduled.image}`, { method }), env);
      assert.equal(response.status, 404);
      assert.equal(await response.text(), '');
    }
  }
});
