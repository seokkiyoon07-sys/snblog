#!/usr/bin/env node
/**
 * sn-review의 개념서 JSON 파일을 snblog/data/concepts/로 동기화한다.
 * 기본값: 수학 46개 단원 (c1, c2, alg, calc, prob)
 * 옵션: --all (통합사회·통합과학 포함 전체 동기화)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOG_ROOT = path.resolve(__dirname, '..');

const SOURCE_DIR =
  process.env.SN_REVIEW_CONCEPTS_DIR ||
  path.resolve(BLOG_ROOT, '..', 'sn-review', 'data', 'concepts');
const TARGET_DIR = path.join(BLOG_ROOT, 'data', 'concepts');

const MATH_PREFIXES = ['mid-', 'c1-', 'c2-', 'alg-', 'calc-', 'prob-'];
const includeAll = process.argv.includes('--all');

if (!fs.existsSync(SOURCE_DIR)) {
  console.error(`[sync-concepts] 원본 폴더를 찾을 수 없습니다: ${SOURCE_DIR}`);
  process.exit(1);
}

fs.mkdirSync(TARGET_DIR, { recursive: true });

const sourceFiles = fs
  .readdirSync(SOURCE_DIR)
  .filter(file => file.endsWith('.json'))
  .filter(
    file => includeAll || MATH_PREFIXES.some(prefix => file.startsWith(prefix))
  )
  .sort();

// 대상 폴더에서 선택 범위에 없는 기존 json 정리
const existingFiles = fs
  .readdirSync(TARGET_DIR)
  .filter(file => file.endsWith('.json'));
const sourceSet = new Set(sourceFiles);
let removedCount = 0;
for (const file of existingFiles) {
  if (!sourceSet.has(file)) {
    fs.unlinkSync(path.join(TARGET_DIR, file));
    removedCount += 1;
  }
}

let copiedCount = 0;
const seriesCounts = new Map();

for (const file of sourceFiles) {
  const srcPath = path.join(SOURCE_DIR, file);
  const dstPath = path.join(TARGET_DIR, file);
  const raw = fs.readFileSync(srcPath, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!parsed.slug || !parsed.series || !parsed.unit_name) {
    throw new Error(`[sync-concepts] 필수 필드 누락: ${file}`);
  }

  fs.writeFileSync(dstPath, raw, 'utf-8');
  copiedCount += 1;
  seriesCounts.set(parsed.series, (seriesCounts.get(parsed.series) || 0) + 1);
}

console.log(
  `[sync-concepts] 완료: ${copiedCount}개 동기화, ${removedCount}개 정리 (${includeAll ? '전체 과목' : '수학 전용'})`
);
for (const [series, count] of seriesCounts.entries()) {
  console.log(`  - ${series}: ${count}개 단원`);
}
