import { NextResponse } from 'next/server';
import {
  getAnalyticsDashboard,
  type AnalyticsDashboardData,
} from '@/lib/analytics/vercel-analytics';
import { resolvePeriod } from '@/lib/analytics/date-range';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const DASHBOARD_URL = 'https://blog.snacademy.co.kr/admin/analytics';

function formatNum(n: number): string {
  return new Intl.NumberFormat('ko-KR').format(Math.round(n));
}

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return true;

  const authHeader = request.headers.get('authorization')?.trim();
  if (authHeader === `Bearer ${secret}`) return true;

  const { searchParams } = new URL(request.url);
  if (searchParams.get('secret') === secret) return true;

  return false;
}

function resolveSlackWebhookUrl(): string | undefined {
  const direct =
    process.env.SLACK_ANALYTICS_WEBHOOK_URL?.trim() ||
    process.env.SLACK_WEBHOOK_URL?.trim();
  if (direct) return direct;

  const matchedEntry = Object.entries(process.env).find(
    ([key, val]) =>
      (key.toLowerCase() === 'slack_analytics_webhook_url' ||
        key.toLowerCase() === 'slack_webhook_url') &&
      val?.trim()
  );
  return matchedEntry?.[1]?.trim();
}

interface SlackSectionInput {
  title: string;
  description: string;
}

async function sendSlackWebhook(params: {
  text: string;
  color: string;
  sections: SlackSectionInput[];
  buttonLabel: string;
  buttonUrl: string;
}) {
  const webhookUrl = resolveSlackWebhookUrl();
  if (!webhookUrl) {
    throw new Error(
      'SLACK_ANALYTICS_WEBHOOK_URL 환경변수가 설정되지 않았습니다. (Vercel Production 환경변수 확인 필요)'
    );
  }

  const blocks: Array<Record<string, unknown>> = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: params.text.slice(0, 150),
        emoji: true,
      },
    },
    ...params.sections.map(section => ({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${section.title}*\n${section.description}`,
      },
    })),
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: params.buttonLabel,
            emoji: true,
          },
          url: params.buttonUrl,
        },
      ],
    },
  ];

  const payload = {
    text: params.text,
    attachments: [
      {
        color: params.color,
        blocks,
      },
    ],
  };

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Slack 전송 실패 (${res.status}): ${body.slice(0, 150)}`);
  }
}

function formatTopPosts(
  posts: AnalyticsDashboardData['topPosts'],
  limit: number
): string {
  if (!posts || posts.length === 0) return '데이터 없음';
  return posts
    .slice(0, limit)
    .map(
      (p, i) =>
        `${i + 1}. ${p.title} (${formatNum(p.pageviews)}회 / 방문자 ${formatNum(p.visitors)}명)`
    )
    .join('\n');
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [yesterdayData, weekData, monthData] = await Promise.all([
      getAnalyticsDashboard(resolvePeriod({ range: 'yesterday' })),
      getAnalyticsDashboard(resolvePeriod({ range: '7d' })),
      getAnalyticsDashboard(resolvePeriod({ range: '30d' })),
    ]);

    const errors: string[] = [];
    if (yesterdayData.status !== 'ready') {
      errors.push(
        `어제 조회 실패: ${yesterdayData.message ?? yesterdayData.status}`
      );
    }
    if (weekData.status !== 'ready') {
      errors.push(`7일 조회 실패: ${weekData.message ?? weekData.status}`);
    }
    if (monthData.status !== 'ready') {
      errors.push(`30일 조회 실패: ${monthData.message ?? monthData.status}`);
    }

    // 1) 장애 발생 시 -> 슬랙 긴급 경고 발송
    if (errors.length > 0) {
      await sendSlackWebhook({
        text: '🚨 [SN블로그] Vercel Analytics 수집/조회 이상 감지!',
        color: '#DC2626',
        sections: [
          {
            title: '⚠️ 오류 상세 내역',
            description: errors.join('\n'),
          },
          {
            title: '조치 방법',
            description:
              'Vercel Dashboard → Analytics 활성화 상태 및 VERCEL_ANALYTICS_TOKEN 권한을 확인해 주세요.',
          },
        ],
        buttonLabel: '방문 통계 대시보드 확인',
        buttonUrl: DASHBOARD_URL,
      });

      return NextResponse.json({
        ok: false,
        alertSent: true,
        channel: 'slack',
        errors,
      });
    }

    // 2) 정상 조회되었으나 어제 방문자가 0명인 경우 -> 경고 배지 포함
    const zeroWarning = yesterdayData.summary.pageviews === 0;

    const sections: SlackSectionInput[] = [
      {
        title: `📈 방문자 요약 (${yesterdayData.since} 기준)`,
        description: [
          `• 어제 (${yesterdayData.since}): 방문자 ${formatNum(yesterdayData.summary.visitors)}명 · 페이지뷰 ${formatNum(yesterdayData.summary.pageviews)}회`,
          `• 최근 7일: 방문자 ${formatNum(weekData.summary.visitors)}명 · 페이지뷰 ${formatNum(weekData.summary.pageviews)}회`,
          `• 최근 30일: 방문자 ${formatNum(monthData.summary.visitors)}명 · 페이지뷰 ${formatNum(monthData.summary.pageviews)}회`,
        ].join('\n'),
      },
      {
        title: '🔥 어제 가장 많이 본 게시물 TOP 3',
        description: formatTopPosts(yesterdayData.topPosts, 3),
      },
      {
        title: '🏆 최근 30일 인기 게시물 TOP 5',
        description: formatTopPosts(monthData.topPosts, 5),
      },
    ];

    if (zeroWarning) {
      sections.unshift({
        title: '⚠️ 어제 방문자 0명 감지',
        description:
          '어제 기록된 페이지뷰가 0건입니다. Vercel Web Analytics 수집이 중단되었는지 확인해 주세요.',
      });
    }

    await sendSlackWebhook({
      text: zeroWarning
        ? `⚠️ [SN블로그] 일일 방문자 리포트 (${yesterdayData.since} · 수집 0건 확인 필요)`
        : `📊 [SN블로그] 일일 방문자 리포트 (${yesterdayData.since})`,
      color: zeroWarning ? '#D97706' : '#122918',
      sections,
      buttonLabel: '방문 통계 대시보드 열기',
      buttonUrl: DASHBOARD_URL,
    });

    return NextResponse.json({
      ok: true,
      channel: 'slack',
      reportDate: yesterdayData.since,
      zeroWarning,
      summary: {
        yesterday: yesterdayData.summary,
        week: weekData.summary,
        month: monthData.summary,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
