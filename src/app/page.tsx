import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  NotebookPen,
  ScrollText,
  LibraryBig,
} from 'lucide-react';
import Pagination from '@/components/Pagination';
import ContinueLearning from '@/components/ContinueLearning';
import TrackedPostLink from '@/components/analytics/TrackedPostLink';
import { BASE_URL, getCategoryLabel } from '@/lib/config';
import { listConceptUnits } from '@/lib/concepts';
import { homeContent, type HomeExperiment } from '@/lib/home-content';
import { AttentionScene } from '@/components/concepts/illustrations/AttentionScene';
import styles from './home.module.css';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'SN Academy Blog | 독학기숙학원의 교육 혁신과 AI 스타트업',
  description:
    'SN Academy의 교육 혁신, AI 스타트업, 독학기숙학원 정보를 제공합니다. 수능 대비, 입시 정보, 학습법, 합격 후기까지 모든 교육 정보를 한 곳에서 확인하세요.',
  keywords: ['교육', 'AI', '독학기숙학원', '수능', '입시'],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SN Academy Blog | 독학기숙학원의 교육 혁신과 AI 스타트업',
    description:
      'SN Academy의 교육 혁신, AI 스타트업, 독학기숙학원 정보를 제공합니다.',
    type: 'website',
    locale: 'ko_KR',
    url: `${BASE_URL}/`,
    images: [
      { url: '/og/home.jpg', width: 1200, height: 630, alt: 'SN Academy Blog' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SN Academy Blog | 독학기숙학원의 교육 혁신과 AI 스타트업',
    description:
      'SN Academy의 교육 혁신, AI 스타트업, 독학기숙학원 정보를 제공합니다.',
    images: ['/og/home.jpg'],
  },
  robots: { index: true, follow: true },
};

interface HomeProps {
  searchParams: Promise<{ page?: string }>;
}

const shortcuts = [
  { name: '수학 개념서', link: '/problems/concepts', Icon: BookOpen },
  { name: '수능 문제', link: '/problems', Icon: NotebookPen },
  { name: '논술', link: '/nonsul', Icon: ScrollText },
  { name: '고전문학', link: '/originals', Icon: LibraryBig },
];

function LearningSpotlight({ feature }: { feature: HomeExperiment }) {
  const units = listConceptUnits();
  const available = units.some(
    unit => unit.slug === feature.slug && unit.creative_spark
  );
  return (
    <>
      <ContinueLearning
        className={styles.resume}
        units={units.map(unit => ({ slug: unit.slug, name: unit.unit_name }))}
      />
      {available && (
        <TrackedPostLink
          postId={feature.slug}
          href={`/problems/concepts/${feature.slug}#${feature.section}`}
          prefetch={false}
          placement="home_experiment"
          className={styles.hero}
          data-activity={feature.section}
        >
          <div className={styles.picture}>
            {feature.image ? (
              <Image
                src={feature.image}
                alt=""
                fill
                priority
                sizes="(max-width: 767px) 100vw, (max-width: 1152px) 61vw, 685px"
              />
            ) : (
              <div className={styles.scenes}>
                <AttentionScene port={false} />
                <AttentionScene port />
              </div>
            )}
          </div>
          <div className={styles.copy}>
            <div className={styles.topic}>
              직접 해보는 수학 <span>/</span> {feature.topic}
            </div>
            <h2>
              {feature.question[0]}
              <br />
              {feature.question[1]}
            </h2>
            <p>{feature.hint}</p>
            <span className={styles.action}>
              {feature.action} <ArrowRight aria-hidden size={19} />
            </span>
          </div>
        </TrackedPostLink>
      )}
      <nav className={styles.shortcuts} aria-label="학습 바로가기">
        {shortcuts.map(({ name, link, Icon }) => (
          <Link key={link} href={link} prefetch={false}>
            <Icon aria-hidden size={22} strokeWidth={1.8} />
            {name}
          </Link>
        ))}
      </nav>
    </>
  );
}

export default async function Home({ searchParams }: HomeProps) {
  const { page } = await searchParams;
  const {
    currentPage,
    totalPages,
    examLinks,
    examLabel,
    experiment,
    stories,
    latest,
    visible,
  } = homeContent(Number(page));
  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'SN Academy Blog',
    description:
      'SN Academy의 교육 혁신, AI 스타트업, 독학기숙학원 정보를 제공합니다.',
    url: BASE_URL,
    publisher: {
      '@type': 'Organization',
      name: 'SN Academy',
      url: 'https://snacademy.co.kr',
    },
    blogPost: visible.map(post => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url: new URL(post.url, BASE_URL).href,
      datePublished: post.date.replace(/\//g, '-'),
      author: { '@type': 'Organization', name: post.author },
      ...(post.thumbnail && { image: new URL(post.thumbnail, BASE_URL).href }),
    })),
  };
  return (
    <div className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogSchema).replace(/</g, '\\u003c'),
        }}
      />
      <h1 className="sr-only">SN 블로그</h1>
      {currentPage === 1 && (
        <>
          <div className={styles.utility}>
            {examLinks.length ? (
              <nav aria-label={examLabel}>
                <strong>{examLabel}</strong>
                {examLinks.map(({ post, label }) => (
                  <TrackedPostLink
                    key={post.id}
                    postId={post.id}
                    placement="home_exam"
                    href={post.url}
                    prefetch={false}
                  >
                    {label}
                    <ArrowUpRight size={15} aria-hidden />
                  </TrackedPostLink>
                ))}
              </nav>
            ) : (
              <Link href="/problems">
                기출 해설 모아보기 <ArrowRight size={16} />
              </Link>
            )}
            <Link className={styles.notice} href="/notice">
              학원 공지 전체 보기 <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <LearningSpotlight feature={experiment} />
          {stories.length > 0 && (
            <section aria-labelledby="stories-heading">
              <h2 className={styles.heading} id="stories-heading">
                이번 주에 읽어볼 이야기
              </h2>
              <div className={styles.picks}>
                {stories.map(({ post, label, title, detail, image }) => (
                  <TrackedPostLink
                    key={post.id}
                    href={post.url}
                    postId={post.id}
                    placement="home_featured"
                    prefetch={false}
                    className={styles.story}
                  >
                    <div className={styles.art}>
                      <Image
                        src={image}
                        fill
                        sizes="(max-width: 650px) 37vw, 236px"
                        alt=""
                      />
                    </div>
                    <div>
                      <span className={styles.label}>{label}</span>
                      <h3>{title}</h3>
                      <span className={styles.detail}>
                        {detail}{' '}
                        {post.category === 'datalab' ? (
                          <ArrowUpRight size={15} aria-hidden />
                        ) : (
                          ' · ' + post.readTime.replace(/분$/, '') + '분'
                        )}
                      </span>
                    </div>
                  </TrackedPostLink>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      <section aria-labelledby="latest-heading">
        <div className={styles.feedTitle}>
          <h2 className={styles.heading} id="latest-heading">
            새로 올라온 글
            {currentPage > 1 && <small> · {currentPage}페이지</small>}
          </h2>
          {currentPage > 1 && (
            <Link href="/">
              홈으로 <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <ul className={styles.feed}>
          {latest.map(post => (
            <li key={post.id}>
              <TrackedPostLink
                postId={post.id}
                href={post.url}
                placement="home_latest"
                prefetch={false}
              >
                <span className={styles.label}>
                  {getCategoryLabel(post.category)}
                </span>
                <span>
                  {post.title}
                  {post.latestUpdate && (
                    <small>업데이트 {post.latestUpdate.date}</small>
                  )}
                </span>
                <time dateTime={post.date.replace(/\//g, '-')}>
                  {post.date.substring(5).replace(/[-/]/g, '.')}
                </time>
              </TrackedPostLink>
            </li>
          ))}
        </ul>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          baseUrl="/"
        />
      </section>
    </div>
  );
}
