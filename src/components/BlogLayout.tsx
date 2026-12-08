'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Script from 'next/script';
import SuneungNotice from './SuneungNotice';
import SuneungNotice2027 from './SuneungNotice2027';
import AdmissionGuide2026 from './posts/2026AdmissionGuide';
import AdmissionGuide2027 from './posts/2027AdmissionGuide';
import AcademicCalendar2026 from './posts/2026AcademicCalendar';
import RepeaterClass2027 from './posts/RepeaterClass2027';
import ProblemViewerModal from './ProblemViewerModal';
import FreshnessNotice, { type Freshness } from './FreshnessNotice';
import { integratedSocialExamples } from '@/data/integrated-social-examples';
import { integratedScienceExamples } from '@/data/integrated-science-examples';
import { BASE_URL, ORGANIZATION_INFO } from '@/lib/config';
import ScienceSubjectModal from './problems/ScienceSubjectModal';

const scienceQuestionImages = integratedScienceExamples.flatMap(q =>
  q.image
    ? [
        {
          number: q.number,
          image: q.image.src,
          width: q.image.width,
          height: q.image.height,
        },
      ]
    : []
);

interface BlogLayoutProps {
  post: Freshness & {
    id: string;
    title: string;
    excerpt?: string;
    content?: string;
    author?: string;
    date?: string;
    url?: string;
    type?: 'standard' | 'special';
    problemFileUrl?: string;
    problemDataId?: string;
    thumbnail?: string;
  };
  /** 제목 바로 아래, 썸네일 자리에 넣을 요소(예: 카드뉴스 캐러셀) */
  lead?: ReactNode;
  // 본문 아래에 붙일 내용 (예: 함께 읽을 글)
  footer?: ReactNode;
}

export default function BlogLayout({ post, lead, footer }: BlogLayoutProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const questionDialogRef = useRef<HTMLDialogElement>(null);
  const [questionNumber, setQuestionNumber] = useState<number | null>(null);
  const [questionSubject, setQuestionSubject] = useState<'social' | 'science'>(
    'social'
  );
  const questionSubjectLabel =
    questionSubject === 'science' ? '통합과학' : '통합사회';
  const selectedQuestion = (
    questionSubject === 'science'
      ? scienceQuestionImages
      : integratedSocialExamples
  ).find(q => q.number === questionNumber);

  useEffect(() => {
    const dialog = questionDialogRef.current;
    if (!selectedQuestion || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedQuestion]);

  const [modalImage, setModalImage] = useState<string | null>(null);
  const [showProblemModal, setShowProblemModal] = useState(false);
  const [katexLoaded, setKatexLoaded] = useState(
    () => typeof window !== 'undefined' && !!(window as any).katex
  );

  // 이미지 클릭 + 문제 바로보기 클릭 이벤트 핸들러
  useEffect(() => {
    const handleContentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const questionLink = target.closest<HTMLElement>(
        '[data-social-question], [data-science-question]'
      );
      if (
        questionLink &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.altKey
      ) {
        const isScience = questionLink.dataset.scienceQuestion !== undefined;
        const number = Number(
          isScience
            ? questionLink.dataset.scienceQuestion
            : questionLink.dataset.socialQuestion
        );
        const examples = isScience
          ? scienceQuestionImages
          : integratedSocialExamples;
        if (examples.some(q => q.number === number)) {
          e.preventDefault();
          setQuestionSubject(isScience ? 'science' : 'social');
          setQuestionNumber(number);
          return;
        }
      }

      // 문제 바로보기 버튼 (data-problem-viewer)
      const problemBtn = target.closest('[data-problem-viewer]');
      if (problemBtn) {
        e.preventDefault();
        setShowProblemModal(true);
        return;
      }

      // 이미지 클릭
      if (target.tagName === 'IMG' && contentRef.current?.contains(target)) {
        const imgSrc = (target as HTMLImageElement).src;
        setModalImage(imgSrc);
      }
    };

    const currentRef = contentRef.current;
    if (currentRef) {
      currentRef.addEventListener('click', handleContentClick);
    }

    return () => {
      if (currentRef) {
        currentRef.removeEventListener('click', handleContentClick);
      }
    };
  }, [post.content || '']);

  useEffect(() => {
    // 탭 전환 함수들을 전역으로 등록 (즉시 실행)
    const initFunctions = () => {
      if (typeof window !== 'undefined') {
        // AI 분석표 탭 전환 함수
        (window as any).showTab = function (
          tabName: string,
          event: MouseEvent
        ) {
          const tabs = document.querySelectorAll('.tab-content');
          const buttons = document.querySelectorAll('.tab-button');

          tabs.forEach(tab => ((tab as HTMLElement).style.display = 'none'));
          buttons.forEach(btn => btn.classList.remove('active-tab'));

          const targetTab = document.getElementById(tabName);
          if (targetTab) {
            targetTab.style.display = 'block';
          }
          (event.target as HTMLElement).classList.add('active-tab');
        };

        // 유사 문제 과목별 탭 전환 함수
        (window as any).showSubject = function (
          subjectId: string,
          event: MouseEvent
        ) {
          const contents = document.querySelectorAll('.subject-content');
          const buttons = document.querySelectorAll('.subject-tab');

          contents.forEach(content => content.classList.remove('active'));
          buttons.forEach(btn => btn.classList.remove('active'));

          const targetContent = document.getElementById(subjectId);
          if (targetContent) {
            targetContent.classList.add('active');
          }
          (event.target as HTMLElement).classList.add('active');
        };

        // 툴팁 토글 함수
        (window as any).toggleTooltip = function (
          tooltipId: string,
          event: Event
        ) {
          event.stopPropagation();
          const tooltip = document.getElementById(tooltipId);
          if (tooltip) {
            const isVisible = tooltip.style.display === 'block';
            // 모든 툴팁 숨기기
            document.querySelectorAll('.info-tooltip').forEach(t => {
              (t as HTMLElement).style.display = 'none';
            });
            // 클릭한 툴팁만 토글
            tooltip.style.display = isVisible ? 'none' : 'block';
          }
        };

        // 문서 클릭 시 모든 툴팁 닫기
        document.addEventListener('click', () => {
          document.querySelectorAll('.info-tooltip').forEach(t => {
            (t as HTMLElement).style.display = 'none';
          });
        });
      }
    };

    // 즉시 실행
    initFunctions();

    // DOM이 완전히 로드된 후에도 한 번 더 실행
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initFunctions);
      return () =>
        document.removeEventListener('DOMContentLoaded', initFunctions);
    }
  }, [post.id]);

  // KaTeX 렌더링
  useEffect(() => {
    const renderKaTeX = () => {
      if (
        typeof window !== 'undefined' &&
        (window as any).renderMathInElement &&
        contentRef.current
      ) {
        (window as any).renderMathInElement(contentRef.current, {
          delimiters: [
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
          ],
          throwOnError: false,
        });
      }
    };

    // KaTeX가 로드된 후 렌더링
    if ((window as any).renderMathInElement) {
      renderKaTeX();
    } else {
      // KaTeX가 로드될 때까지 대기
      const checkKaTeX = setInterval(() => {
        if ((window as any).renderMathInElement) {
          clearInterval(checkKaTeX);
          renderKaTeX();
        }
      }, 100);

      return () => clearInterval(checkKaTeX);
    }
  }, [post.content || '']);

  // 특별한 컴포넌트가 필요한 경우
  const freshness = (
    <FreshnessNotice
      asOf={post.asOf}
      validUntil={post.validUntil}
      successor={post.successor}
    />
  );
  const SPECIAL_COMPONENTS: Record<string, () => ReactNode> = {
    '261119suneungnotice': () => <SuneungNotice2027 />,
    '251113suneungnotice': () => <SuneungNotice />,
    '2027-admission-guide': () => <AdmissionGuide2027 />,
    '2026-admission-guide': () => <AdmissionGuide2026 />,
    '2027-repeater-class': () => <RepeaterClass2027 />,
    '2026-academic-calendar': () => <AcademicCalendar2026 />,
  };
  const special =
    post.type === 'special' &&
    (post.content || '').trim() === 'special-component'
      ? SPECIAL_COMPONENTS[post.id]
      : undefined;
  if (special) {
    return (
      <>
        {(post.asOf || post.validUntil) && (
          <div className="mx-auto max-w-4xl px-6 pt-6">{freshness}</div>
        )}
        {special()}
        {footer && <div className="mx-auto max-w-4xl px-6 pb-12">{footer}</div>}
      </>
    );
  }

  const shouldRenderThumbnail = (() => {
    if (!post.thumbnail) {
      return false;
    }

    const thumbnailCandidates = [
      post.thumbnail,
      `https://blog.snacademy.co.kr${post.thumbnail}`,
    ];

    return !thumbnailCandidates.some(
      src =>
        (post.content || '').includes(`src="${src}"`) ||
        (post.content || '').includes(`src='${src}'`)
    );
  })();

  // Article Schema JSON-LD 생성
  const generateArticleSchema = () => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      author: {
        '@type': 'Organization',
        name: post.author || ORGANIZATION_INFO.name,
        url: BASE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: ORGANIZATION_INFO.name,
        logo: {
          '@type': 'ImageObject',
          url: ORGANIZATION_INFO.logo,
        },
      },
      datePublished: post.date || new Date().toISOString().split('T')[0],
      dateModified: post.date || new Date().toISOString().split('T')[0],
      description: post.excerpt || post.title,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': post.url
          ? `${BASE_URL}${post.url}`
          : `${BASE_URL}/problem-download/${post.id}`,
      },
      ...(post.thumbnail
        ? {
            image: {
              '@type': 'ImageObject',
              url: `${BASE_URL}${post.thumbnail}`,
            },
          }
        : {}),
    };
    return schema;
  };

  // 기본 마크다운 렌더링
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"
        crossOrigin="anonymous"
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"
        strategy="afterInteractive"
        onReady={() => setKatexLoaded(true)}
      />
      {katexLoaded && (
        <Script
          src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"
          strategy="afterInteractive"
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateArticleSchema()),
        }}
      />
      <article className="prose lg:prose-xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">
          {post.title.includes('\n') ? (
            <>
              {post.title.split('\n')[0]}
              <span className="block text-lg font-normal text-gray-500 dark:text-gray-400 mt-2">
                {post.title.split('\n')[1]}
              </span>
            </>
          ) : (
            post.title
          )}
        </h1>
        {lead ? (
          <div className="not-prose mb-10">{lead}</div>
        ) : (
          shouldRenderThumbnail && (
            <div className="not-prose mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail}
                alt={post.title}
                className="w-full rounded-lg"
              />
            </div>
          )
        )}
        {freshness}
        <div
          ref={contentRef}
          dangerouslySetInnerHTML={{ __html: post.content || '' }}
          className="[&_img]:cursor-pointer [&_img]:transition-transform [&_img]:hover:scale-[1.02]"
        />
        {footer}
      </article>

      {post.id === '2028-integrated-science-study-guide' && (
        <ScienceSubjectModal container={contentRef} />
      )}

      {/* 문제 바로보기 모달 */}
      {showProblemModal && post.problemFileUrl && (
        <ProblemViewerModal
          url={post.problemFileUrl}
          problemDataId={post.problemDataId}
          onClose={() => setShowProblemModal(false)}
        />
      )}

      <dialog
        ref={questionDialogRef}
        aria-labelledby="example-question-dialog-title"
        className="m-auto w-[94vw] max-w-4xl max-h-[92dvh] rounded-xl border-0 p-0 bg-white text-gray-900 shadow-2xl backdrop:bg-black/70"
        onClose={() => setQuestionNumber(null)}
        onCancel={() => setQuestionNumber(null)}
      >
        {selectedQuestion && (
          <div className="flex max-h-[92dvh] flex-col">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
              <h2
                id="example-question-dialog-title"
                className="text-base font-bold"
              >
                {questionSubjectLabel} 공식 예시문항 {selectedQuestion.number}번
              </h2>
              <button
                type="button"
                onClick={() => setQuestionNumber(null)}
                aria-label="문제 팝업 닫기"
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-green-800"
              >
                닫기 ×
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedQuestion.image}
                width={selectedQuestion.width}
                height={selectedQuestion.height}
                alt={`2028 수능 ${questionSubjectLabel} 공식 예시문항 ${selectedQuestion.number}번 문제 원문`}
                className="block h-auto w-full"
              />
              <a
                href={selectedQuestion.image}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block text-center text-sm text-green-800 underline"
              >
                문제 원본 크게 보기 ↗
              </a>
            </div>
          </div>
        )}
      </dialog>

      {/* 이미지 모달 */}
      {modalImage && (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setModalImage(null)}
          onKeyDown={e => e.key === 'Escape' && setModalImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="이미지 확대 모달"
          tabIndex={-1}
        >
          <div className="relative max-w-[95vw] max-h-[95vh]">
            <button
              onClick={() => setModalImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 text-3xl font-bold"
              aria-label="닫기"
            >
              ×
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={modalImage}
              alt="확대 이미지"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}
