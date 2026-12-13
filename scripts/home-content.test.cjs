require('tsx/cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { getPosts } = require('../src/data/posts');
const { getConceptUnit } = require('../src/lib/concepts');
const { homeContent } = require('../src/lib/home-content');

const first = Date.parse('2026-12-13T00:00:00+09:00');
const week = 7 * 86400000;

test('Weekly homepage activities have a lesson and preview', () => {
  for (const [i, section] of [
    'free-kick',
    'gps',
    'self-attention',
    'knight',
  ].entries()) {
    const { experiment, stories } = homeContent(1, first + i * week);
    assert.equal(experiment.section, section);
    assert.ok(getConceptUnit(experiment.slug)?.creative_spark);
    if (experiment.image) assert.ok(existsSync('public' + experiment.image));
    assert.equal(stories.length, 2);
    for (const story of stories) assert.ok(existsSync('public' + story.image));
  }
  assert.equal(
    homeContent(1, first + week - 1).experiment.section,
    'free-kick'
  );
  assert.equal(
    homeContent(1, first + 4 * week).experiment.section,
    'free-kick'
  );
});

test('All published posts appear exactly once across homepage and archive', () => {
  const expires = Date.parse('2027-11-01T00:00:00+09:00');
  assert.equal(homeContent(1, expires - 1).examLinks.length, 2);
  assert.equal(homeContent(1, expires).examLinks.length, 0);
  const expected = getPosts()
    .map(post => post.id)
    .sort();
  for (const date of [first, first + week, expires]) {
    const seen = [];
    const { totalPages } = homeContent(1, date);
    for (let page = 1; page <= totalPages; page++) {
      const { latest, visible } = homeContent(page, date);
      if (page < totalPages) assert.equal(latest.length, 6);
      if (page > 1) assert.deepEqual(visible, latest);
      seen.push(...visible.map(post => post.id));
    }
    assert.deepEqual(seen.sort(), expected);
    assert.equal(homeContent(totalPages + 1, date).currentPage, totalPages);
    assert.equal(homeContent(NaN, date).currentPage, 1);
  }
});
