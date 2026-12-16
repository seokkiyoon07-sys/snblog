import 'server-only';

import { unstable_cache } from 'next/cache';
import { getPosts } from '@/data/posts';

import {
  apiBounds,
  resolvePeriod,
  shiftDate,
  type AnalyticsPeriod,
  type AnalyticsRange,
} from './date-range';
export type { AnalyticsRange } from './date-range';
export type AnalyticsStatus = 'ready' | 'unconfigured' | 'error';

interface VisitRow {
  timestamp?: string;
  requestPath?: string;
  referrerHostname?: string;
  deviceType?: string;
  browserName?: string;
  country?: string;
  pageviews?: number;
  visitors?: number;
}

interface EventRow {
  timestamp?: string;
  eventData?: string;
  eventName?: string;
  count?: number;
  visitors?: number;
}

interface AggregateResponse<T> {
  version: number;
  data: T[];
}

export interface AnalyticsDashboardData {
  status: AnalyticsStatus;
  message?: string;
  warnings?: string[];
  range: AnalyticsRange;
  since: string;
  until: string;
  generatedAt: string;
  actions: Array<{ name: string; count: number }>;
  recommendations: Array<{ name: string; impressions: number; clicks: number }>;
  hourly: Array<{ hour: string; pageviews: number }>;
  summary: {
    visitors: number;
    pageviews: number;
    postClicks: number;
    viewsPerVisitor: number;
  };
  trend: Array<{
    date: string;
    pageviews: number;
    visitors: number;
    clicks: number;
  }>;
  topPosts: Array<{
    id: string;
    title: string;
    url: string;
    category: string;
    pageviews: number;
    visitors: number;
    clicks: number;
  }>;
  categories: Array<{
    name: string;
    pageviews: number;
    visitors: number;
    clicks: number;
  }>;
  referrers: Array<{ name: string; pageviews: number; visitors: number }>;
  devices: Array<{ name: string; pageviews: number; visitors: number }>;
  browsers: Array<{ name: string; pageviews: number; visitors: number }>;
  countries: Array<{ name: string; pageviews: number; visitors: number }>;
  placements: Array<{ name: string; clicks: number; visitors: number }>;
}

const PROJECT_ID =
  process.env.VERCEL_ANALYTICS_PROJECT_ID ??
  process.env.VERCEL_PROJECT_ID ??
  'prj_RZ2Da2p5MIh1eSUoTfA5m5rGiAK4';
const TEAM_ID =
  process.env.VERCEL_ANALYTICS_TEAM_ID ??
  process.env.VERCEL_TEAM_ID ??
  'team_azWZQdpq0IXyFJSOr0se7Wpx';

const MAX_EXACT_KST_DAYS = 7;

function getAnalyticsToken(): string | undefined {
  return process.env.VERCEL_ANALYTICS_TOKEN ?? process.env.VERCEL_TOKEN;
}

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizePath(value: string): string {
  if (!value) return '/';
  const withoutQuery = value.split('?')[0].split('#')[0];
  if (withoutQuery === '/') return '/';
  return withoutQuery.replace(/\/$/, '');
}

function utcDayBounds(since: string, until: string, now = new Date()) {
  const sinceMs = Date.parse(`${since}T00:00:00.000Z`);
  const untilMs = Math.min(Date.parse(`${until}T23:59:59.999Z`), now.getTime());
  return {
    since: new Date(Math.min(sinceMs, untilMs)).toISOString(),
    until: new Date(untilMs).toISOString(),
  };
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function retryDelayMs(response: Response, attempt: number): number {
  const retryAfter = response.headers?.get?.('retry-after');
  const parsed = retryAfter ? Number(retryAfter) : NaN;
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.min(2000, Math.round(parsed * 1000));
  }
  return attempt === 0 ? 400 : 1000;
}

async function queryAggregate<T>({
  dataset,
  since,
  until,
  by,
  filter,
  limit = 100,
  useUtcDayBounds = false,
}: {
  dataset: 'visits' | 'events';
  since: string;
  until: string;
  by: string;
  filter?: string;
  limit?: number;
  useUtcDayBounds?: boolean;
}): Promise<T[]> {
  const token = getAnalyticsToken();
  if (!token) throw new Error('ANALYTICS_NOT_CONFIGURED');

  const url = new URL(
    `/v1/query/web-analytics/${dataset}/aggregate`,
    'https://api.vercel.com'
  );
  url.searchParams.set('teamId', TEAM_ID);
  url.searchParams.set('projectId', PROJECT_ID);
  const bounds = since.includes('T')
    ? { since, until }
    : useUtcDayBounds
      ? utcDayBounds(since, until)
      : apiBounds(since, until);
  url.searchParams.set('since', bounds.since);
  url.searchParams.set('until', bounds.until);
  url.searchParams.set('by', by);
  url.searchParams.set('limit', String(limit));
  if (filter) url.searchParams.set('filter', filter);

  let response: Response;
  for (let attempt = 0; ; attempt++) {
    try {
      response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError')
      ) {
        throw new Error('ANALYTICS_TIMEOUT');
      }
      throw error;
    }

    if (response.status === 429 && attempt < 2) {
      await delay(retryDelayMs(response, attempt));
      continue;
    }
    break;
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('ANALYTICS_UNAUTHORIZED');
    }
    if (response.status === 404) {
      throw new Error('ANALYTICS_NOT_ENABLED');
    }
    if (response.status === 429) {
      throw new Error('ANALYTICS_RATE_LIMITED');
    }
    let detail = '';
    try {
      const raw = await response.text();
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as {
            error?: { message?: string; code?: string };
            message?: string;
          };
          detail =
            parsed?.error?.message ||
            parsed?.message ||
            parsed?.error?.code ||
            raw;
        } catch {
          detail = raw;
        }
      }
    } catch {
      // ignore body read error
    }
    const cleanDetail = detail.replace(/\s+/g, ' ').trim().slice(0, 180);
    throw new Error(
      cleanDetail
        ? `ANALYTICS_API_${response.status} [${dataset}/by=${by}]: ${cleanDetail}`
        : `ANALYTICS_API_${response.status}`
    );
  }

  const payload = (await response.json()) as AggregateResponse<T>;
  if (!Array.isArray(payload.data))
    throw new Error('ANALYTICS_INVALID_RESPONSE');
  return payload.data;
}

async function fetchDay(date: string) {
  const [visits, clicks] = await Promise.all([
    queryAggregate<VisitRow>({
      dataset: 'visits',
      since: date,
      until: date,
      by: 'environment',
      filter: "environment eq 'production'",
    }),
    queryAggregate<EventRow>({
      dataset: 'events',
      since: date,
      until: date,
      by: 'eventName',
      filter: "eventName eq 'Post Click' and environment eq 'production'",
    }),
  ]);
  return {
    date,
    pageviews: visits.reduce((n, r) => n + toNumber(r.pageviews), 0),
    visitors: visits.reduce((n, r) => n + toNumber(r.visitors), 0),
    clicks: clicks.reduce((n, r) => n + toNumber(r.count), 0),
  };
}

// Completed past KST days do not change; cache them much longer than today.
const getPastDay = unstable_cache(
  async (date: string) => fetchDay(date),
  ['analytics-kst-past-day-v3'],
  { revalidate: 86400, tags: ['admin-analytics'] }
);

const getTodayDay = unstable_cache(
  async (date: string) => fetchDay(date),
  ['analytics-kst-today-day-v3'],
  { revalidate: 60, tags: ['admin-analytics'] }
);

async function loadDays(dates: string[], today: string) {
  const rows: AnalyticsDashboardData['trend'] = [];
  for (let i = 0; i < dates.length; i += 4) {
    rows.push(
      ...(await Promise.all(
        dates
          .slice(i, i + 4)
          .map(date => (date < today ? getPastDay(date) : getTodayDay(date)))
      ))
    );
  }
  return rows;
}

// For ranges longer than 7 days, use `by=day` aggregate calls in <=30-day chunks
// so we avoid both 2*N per-day rate limits and Vercel's 62-day `by=day` cap.
async function loadBulkTrend(
  period: AnalyticsPeriod
): Promise<AnalyticsDashboardData['trend']> {
  const CHUNK_DAYS = 30;
  const chunks: Array<{ since: string; until: string }> = [];
  for (let i = 0; i < period.dates.length; i += CHUNK_DAYS) {
    const slice = period.dates.slice(i, i + CHUNK_DAYS);
    chunks.push({ since: slice[0], until: slice[slice.length - 1] });
  }

  const visitsByDate = new Map<string, { pageviews: number; visitors: number }>();
  const clicksByDate = new Map<string, number>();

  for (const chunk of chunks) {
    const [visitRows, clickRows] = await Promise.all([
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since: chunk.since,
        until: chunk.until,
        by: 'day',
        filter: "environment eq 'production'",
        limit: 100,
        useUtcDayBounds: true,
      }),
      queryAggregate<EventRow>({
        dataset: 'events',
        since: chunk.since,
        until: chunk.until,
        by: 'day',
        filter: "eventName eq 'Post Click' and environment eq 'production'",
        limit: 100,
        useUtcDayBounds: true,
      }).catch(error => {
        const code = error instanceof Error ? error.message : '';
        if (code === 'ANALYTICS_UNAUTHORIZED' || code === 'ANALYTICS_NOT_ENABLED')
          throw error;
        console.warn('Vercel Analytics daily click trend query failed:', code);
        return [] as EventRow[];
      }),
    ]);

    for (const row of visitRows) {
      const key = row.timestamp?.slice(0, 10) ?? '';
      if (!key) continue;
      visitsByDate.set(key, {
        pageviews: toNumber(row.pageviews),
        visitors: toNumber(row.visitors),
      });
    }
    for (const row of clickRows) {
      const key = row.timestamp?.slice(0, 10) ?? '';
      if (!key) continue;
      clicksByDate.set(key, toNumber(row.count));
    }
  }

  return period.dates.map(date => {
    const visits = visitsByDate.get(date);
    return {
      date,
      pageviews: visits?.pageviews ?? 0,
      visitors: visits?.visitors ?? 0,
      clicks: clicksByDate.get(date) ?? 0,
    };
  });
}

async function loadTrend(
  period: AnalyticsPeriod
): Promise<AnalyticsDashboardData['trend']> {
  if (period.days <= MAX_EXACT_KST_DAYS) {
    return loadDays(period.dates, period.today);
  }
  return loadBulkTrend(period);
}

function emptyDashboard(
  period: AnalyticsPeriod,
  status: AnalyticsStatus,
  message?: string
): AnalyticsDashboardData {
  const { since, until, range } = period;
  return {
    status,
    message,
    range,
    since,
    until,
    generatedAt: new Date().toISOString(),
    summary: {
      visitors: 0,
      pageviews: 0,
      postClicks: 0,
      viewsPerVisitor: 0,
    },
    trend: period.dates.map(date => ({
      date,
      pageviews: 0,
      visitors: 0,
      clicks: 0,
    })),
    actions: [],
    recommendations: [],
    hourly: [],
    topPosts: [],
    categories: [],
    referrers: [],
    devices: [],
    browsers: [],
    countries: [],
    placements: [],
  };
}

function isFatalAnalyticsError(error: unknown): boolean {
  const code = error instanceof Error ? error.message : '';
  return code === 'ANALYTICS_UNAUTHORIZED' || code === 'ANALYTICS_NOT_ENABLED';
}

function formatAnalyticsError(code: string): string {
  if (code === 'ANALYTICS_UNAUTHORIZED') {
    return 'Vercel Analytics 토큰 권한을 확인해 주세요.';
  }
  if (code === 'ANALYTICS_NOT_ENABLED') {
    return 'Vercel 프로젝트에서 Web Analytics를 활성화한 뒤 다시 배포해 주세요.';
  }
  if (code === 'ANALYTICS_RATE_LIMITED') {
    return 'Vercel Analytics API 요청 한도(429)에 도달했습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (code === 'ANALYTICS_TIMEOUT') {
    return 'Vercel Analytics 응답 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.';
  }
  return `Vercel Analytics 데이터를 불러오지 못했습니다 (${code}). 잠시 후 다시 시도해 주세요.`;
}

async function optionalQuery<T>(
  label: string,
  warnings: string[],
  promise: Promise<T[]>
): Promise<T[]> {
  try {
    return await promise;
  } catch (error) {
    if (isFatalAnalyticsError(error)) throw error;
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    console.warn(`Vercel Analytics optional query failed (${label}):`, code);
    warnings.push(`${label} (${code})`);
    return [];
  }
}

async function loadDashboard(
  period: AnalyticsPeriod
): Promise<AnalyticsDashboardData> {
  const { since, until, range } = period;
  const productionFilter = "environment eq 'production'";
  const warnings: string[] = [];

  const [
    trendRows,
    pageRows,
    referrerRows,
    deviceRows,
    browserRows,
    countryRows,
    clickRows,
    placementRows,
    actionRows,
    impressionRows,
    recommendationClicks,
    hourlyRows,
  ] = await Promise.all([
    loadTrend(period),
    optionalQuery(
      '페이지별 조회',
      warnings,
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since,
        until,
        by: 'requestPath',
        filter: productionFilter,
        limit: 100,
      })
    ),
    optionalQuery(
      '유입 사이트',
      warnings,
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since,
        until,
        by: 'referrerHostname',
        filter: productionFilter,
        limit: 10,
      })
    ),
    optionalQuery(
      '기기',
      warnings,
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since,
        until,
        by: 'deviceType',
        filter: productionFilter,
        limit: 10,
      })
    ),
    optionalQuery(
      '브라우저',
      warnings,
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since,
        until,
        by: 'browserName',
        filter: productionFilter,
        limit: 10,
      })
    ),
    optionalQuery(
      '국가',
      warnings,
      queryAggregate<VisitRow>({
        dataset: 'visits',
        since,
        until,
        by: 'country',
        filter: productionFilter,
        limit: 10,
      })
    ),
    optionalQuery(
      '게시물 클릭',
      warnings,
      queryAggregate<EventRow>({
        dataset: 'events',
        since,
        until,
        by: 'eventData/postId',
        filter: "eventName eq 'Post Click' and environment eq 'production'",
        limit: 100,
      })
    ),
    optionalQuery(
      '클릭 위치',
      warnings,
      queryAggregate<EventRow>({
        dataset: 'events',
        since,
        until,
        by: 'eventData/placement',
        filter: "eventName eq 'Post Click' and environment eq 'production'",
        limit: 20,
      })
    ),
    optionalQuery(
      '학습·다운로드 행동',
      warnings,
      queryAggregate<EventRow>({
        dataset: 'events',
        since,
        until,
        by: 'eventData/action',
        filter: "eventName eq 'Content Action' and environment eq 'production'",
      })
    ),
    optionalQuery(
      '추천 노출',
      warnings,
      queryAggregate<EventRow>({
        dataset: 'events',
        since,
        until,
        by: 'eventData/placement',
        filter:
          "eventName eq 'Recommendation Impression' and environment eq 'production'",
      })
    ),
    optionalQuery(
      '추천 클릭',
      warnings,
      queryAggregate<EventRow>({
        dataset: 'events',
        since,
        until,
        by: 'eventData/placement',
        filter:
          "eventName eq 'Recommendation Click' and environment eq 'production'",
      })
    ),
    period.days === 1
      ? optionalQuery(
          '시간대별 조회',
          warnings,
          queryAggregate<VisitRow>({
            dataset: 'visits',
            since,
            until,
            by: 'hour',
            filter: productionFilter,
            limit: 24,
          })
        )
      : Promise.resolve([]),
  ]);

  const trend = trendRows;
  const summaryPageviews = trend.reduce(
    (total, row) => total + row.pageviews,
    0
  );
  const summaryVisitors = trend.reduce((total, row) => total + row.visitors, 0);

  const viewsByPath = new Map(
    pageRows.map(row => [
      normalizePath(row.requestPath ?? ''),
      {
        pageviews: toNumber(row.pageviews),
        visitors: toNumber(row.visitors),
      },
    ])
  );
  const clicksByPostId = new Map(
    clickRows.map(row => [row.eventData ?? '', toNumber(row.count)])
  );

  const postMetrics = getPosts()
    .map(post => {
      const views = viewsByPath.get(normalizePath(post.url));
      return {
        id: post.id,
        title: post.title.replace(/\s+/g, ' ').trim(),
        url: post.url,
        category: post.category,
        pageviews: views?.pageviews ?? 0,
        visitors: views?.visitors ?? 0,
        clicks: clicksByPostId.get(post.id) ?? 0,
      };
    })
    .filter(post => post.pageviews > 0 || post.clicks > 0)
    .sort(
      (a, b) =>
        b.pageviews - a.pageviews ||
        b.clicks - a.clicks ||
        b.visitors - a.visitors
    );

  const topPosts = postMetrics.slice(0, 20);

  const categoryMap = new Map<
    string,
    { pageviews: number; visitors: number; clicks: number }
  >();
  for (const post of postMetrics) {
    const current = categoryMap.get(post.category) ?? {
      pageviews: 0,
      visitors: 0,
      clicks: 0,
    };
    current.pageviews += post.pageviews;
    current.visitors += post.visitors;
    current.clicks += post.clicks;
    categoryMap.set(post.category, current);
  }

  const mapVisitRows = (
    rows: VisitRow[],
    key: keyof Pick<
      VisitRow,
      'referrerHostname' | 'deviceType' | 'browserName' | 'country'
    >
  ) =>
    rows.map(row => ({
      name: String(row[key] || 'Direct / Unknown'),
      pageviews: toNumber(row.pageviews),
      visitors: toNumber(row.visitors),
    }));

  return {
    status: 'ready',
    ...(warnings.length > 0 ? { warnings } : {}),
    actions: actionRows.map(r => ({
      name: r.eventData || 'unknown',
      count: toNumber(r.count),
    })),
    recommendations: impressionRows.map(r => ({
      name: r.eventData || 'unknown',
      impressions: toNumber(r.count),
      clicks: toNumber(
        recommendationClicks.find(c => c.eventData === r.eventData)?.count
      ),
    })),
    hourly: hourlyRows
      .filter(r => r.timestamp)
      .map(r => ({
        hour: new Intl.DateTimeFormat('ko-KR', {
          timeZone: 'Asia/Seoul',
          hour: '2-digit',
          hourCycle: 'h23',
        }).format(new Date(r.timestamp!)),
        pageviews: toNumber(r.pageviews),
      }))
      .sort((a, b) => a.hour.localeCompare(b.hour)),
    range,
    since,
    until,
    generatedAt: new Date().toISOString(),
    summary: {
      visitors: summaryVisitors,
      pageviews: summaryPageviews,
      postClicks: trend.reduce((total, row) => total + row.clicks, 0),
      viewsPerVisitor:
        summaryVisitors > 0 ? summaryPageviews / summaryVisitors : 0,
    },
    trend,
    topPosts,
    categories: [...categoryMap.entries()]
      .map(([name, values]) => ({ name, ...values }))
      .sort((a, b) => b.pageviews - a.pageviews),
    referrers: mapVisitRows(referrerRows, 'referrerHostname'),
    devices: mapVisitRows(deviceRows, 'deviceType'),
    browsers: mapVisitRows(browserRows, 'browserName'),
    countries: mapVisitRows(countryRows, 'country'),
    placements: placementRows.map(row => ({
      name: row.eventData || 'unknown',
      clicks: toNumber(row.count),
      visitors: toNumber(row.visitors),
    })),
  };
}

// Only successful dashboard responses are cached; errors throw and bypass cache.
const getCachedDashboard = unstable_cache(
  async (period: AnalyticsPeriod) => loadDashboard(period),
  ['admin-vercel-analytics-dashboard-v3'],
  { revalidate: 60, tags: ['admin-analytics'] }
);

export async function getAnalyticsDashboard(period: AnalyticsPeriod) {
  if (!getAnalyticsToken()) {
    return emptyDashboard(
      period,
      'unconfigured',
      'VERCEL_ANALYTICS_TOKEN 환경변수가 아직 설정되지 않았습니다.'
    );
  }
  try {
    return await getCachedDashboard(period);
  } catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    console.error('Vercel Analytics dashboard query failed:', code);
    return emptyDashboard(period, 'error', formatAnalyticsError(code));
  }
}

const getCachedPreviousSummary = unstable_cache(
  async (since: string, until: string, today: string) => {
    const previous = resolvePeriod({
      range: 'custom',
      start: since,
      end: until,
    });
    const rows = await loadTrend({ ...previous, today });
    return {
      since,
      until,
      visitors: rows.reduce((n, r) => n + r.visitors, 0),
      pageviews: rows.reduce((n, r) => n + r.pageviews, 0),
      postClicks: rows.reduce((n, r) => n + r.clicks, 0),
    };
  },
  ['admin-vercel-analytics-previous-v3'],
  { revalidate: 300, tags: ['admin-analytics'] }
);

export async function getPreviousSummary(period: AnalyticsPeriod) {
  const until = shiftDate(period.since, -1);
  const since = shiftDate(until, 1 - period.days);
  try {
    if (!getAnalyticsToken()) return null;
    return await getCachedPreviousSummary(since, until, period.today);
  } catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    console.warn('Vercel Analytics previous summary query failed:', code);
    return null;
  }
}
