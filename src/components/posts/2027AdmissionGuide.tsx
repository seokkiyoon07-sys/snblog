'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const sections = [
  { id: 'schedule', label: '입소 일정' },
  { id: 'procedure', label: '입소 절차' },
  { id: 'required-items', label: '준비물' },
  { id: 'tuition', label: '교습비' },
  { id: 'learning', label: '학습·AI' },
  { id: 'life', label: '생활 안내' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: '문의' },
];

type TabType = 'retry' | 'winterschool';

interface FaqEntry {
  question: string;
  answer: string;
}

const COMMON_FAQ: FaqEntry[] = [
  {
    question: '입소 전에 꼭 전화로 확인해야 하나요?',
    answer:
      '온라인 등록, 사전 설문 작성 및 교습비 입금이 완료되면 별도의 통화 없이도 안내문과 문자로 입소가 가능합니다. 다만 건강 상태나 복용 중인 처방약 등 특별히 공유해야 할 사항이 있는 경우에는 사전에 학원으로 연락해 주시면 더 안전하게 대비할 수 있습니다.',
  },
  {
    question: '입소 전에 짐을 택배로 먼저 보낼 수 있나요?',
    answer:
      '네, 가능합니다. 경기도 양평군 용문면 용문로 147 SN독학기숙학원 앞으로 입소일 1~2일 전 도착하도록 발송해 주시면 학원에서 보관 후 입소 당일 전달해 드립니다. 분실 방지를 위해 수령인란에 "학생 이름(입소일/반)"을 함께 표기해 주세요.',
  },
  {
    question: '입소 당일 학부모는 어디까지 출입할 수 있나요?',
    answer:
      '입소 당일에는 접수 안내 데스크와 짐을 내려두는 지정된 강의실까지만 출입하실 수 있습니다. 재원생의 안전과 면학 분위기 유지를 위해 기숙사와 학습동(독서실) 내부 출입은 제한되며, 지정된 강의실에 둔 짐은 OT가 끝난 뒤 밤 시간에 학생들이 배정된 기숙사 호실로 직접 옮겨 정리합니다.',
  },
  {
    question: '독서실 좌석과 기숙사 배정은 어떻게 이루어지나요?',
    answer:
      '등록 순서, 학년, 성별, 선택 과목 및 입소 전 작성하신 사전 설문 내용을 종합적으로 고려하여 학원 기준에 따라 배정합니다. 특정 친구와의 동일 방 또는 인접 좌석 배정은 면학 분위기 유지를 위해 원칙적으로 불가합니다.',
  },
  {
    question: '휴대전화는 어떻게 보관하고 언제 받을 수 있나요?',
    answer:
      '휴대전화는 입소 당일 접수 시 필수로 제출하며 학원에서 안전하게 보관합니다. 대입재도전반은 정기 외박·종강·긴급 연락 시 규정에 따라 지급되며, 윈터스쿨은 외출·외박이 불가하므로 종강 시 반환됩니다.',
  },
  {
    question: '학생 용돈은 어떻게 관리하는 것이 좋나요?',
    answer:
      '교재나 생필품은 인터넷 주문을 활용하는 경우가 많으므로 학생 명의의 체크카드(또는 가족 신용카드)를 지참하시고, 필요시 네이버페이를 사전 등록해 두시는 것을 권장합니다. 현금은 분실 우려가 있어 소액만 준비해 주세요.',
  },
  {
    question: '설날 연휴 기간에도 학원을 정상 운영하나요?',
    answer:
      '네, SN독학기숙학원은 설날 연휴 기간에도 휴무 없이 일과표대로 정상 운영됩니다. 연휴에도 학습 리듬이 끊기지 않도록 식사·생활관리·학습지도가 동일하게 진행됩니다.',
  },
];

const WINTER_ONLY_FAQ: FaqEntry[] = [
  {
    question: '윈터스쿨 기간 중 외출이나 외박이 가능한가요?',
    answer:
      '윈터스쿨은 단기 집중 과정으로, 운영 기간 중 외출 및 외박이 원칙적으로 불가합니다. 단, 응급 상황이나 불가피한 병원 외진 등 예외적인 사유가 있는 경우 사전 신청 및 보호자 확인을 거쳐 진행됩니다.',
  },
];

function parseTabFromSearch(search: string): TabType | null {
  const raw = new URLSearchParams(search).get('tab')?.toLowerCase();
  if (raw === 'winterschool' || raw === 'winter') return 'winterschool';
  if (raw === 'retry') return 'retry';
  return null;
}

export default function AdmissionGuide2027() {
  const [activeTab, setActiveTab] = useState<TabType>('retry');

  useEffect(() => {
    const syncFromUrl = () => {
      const fromUrl = parseTabFromSearch(window.location.search);
      if (fromUrl) setActiveTab(fromUrl);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleTabChange = (nextTab: TabType) => {
    setActiveTab(nextTab);
    const url = new URL(window.location.href);
    url.searchParams.set(
      'tab',
      nextTab === 'winterschool' ? 'winter' : 'retry'
    );
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  };

  const isWinter = activeTab === 'winterschool';
  const accentText = isWinter ? 'text-[#1e3a5f]' : 'text-[#29472b]';
  const accentBg = isWinter ? 'bg-[#1e3a5f]' : 'bg-[#29472b]';
  const accentBgHover = isWinter ? 'hover:bg-[#162d4a]' : 'hover:bg-[#213822]';
  const accentBorderHover = isWinter
    ? 'hover:border-[#1e3a5f]'
    : 'hover:border-[#29472b]';
  const accentSoftBg = isWinter ? 'bg-[#e8f4fc]' : 'bg-[#f6f3ec]';

  const faqList = isWinter ? [...WINTER_ONLY_FAQ, ...COMMON_FAQ] : COMMON_FAQ;

  return (
    <main className="min-h-screen break-keep bg-[#faf9f6] text-slate-900">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="text-xs font-semibold tracking-[0.15em] text-[#29472b]">
              SN독학기숙학원
            </span>
            <span className="text-slate-300">|</span>
            <h1 className="text-sm font-semibold text-slate-900">
              2027 입소 안내
            </h1>
          </div>
          <nav className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-xs md:flex">
            {sections.map(s => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="whitespace-nowrap rounded-md px-2 py-1 text-slate-600 transition-all duration-200 hover:bg-[#29472b]/10 hover:text-[#29472b]"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>
        {/* 모바일 가로 스크롤 빠른 이동 바 */}
        <nav
          aria-label="섹션 빠른 이동"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 px-4 py-2 text-xs md:hidden"
        >
          {sections.map(s => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 active:bg-slate-200"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </header>

      {/* 탭 선택 */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex gap-0">
            <button
              type="button"
              onClick={() => handleTabChange('retry')}
              className={`flex-1 whitespace-nowrap border-b-2 px-3 py-3 text-center text-[13px] font-semibold transition-colors sm:flex-none sm:px-6 sm:text-sm ${
                activeTab === 'retry'
                  ? 'border-[#29472b] text-[#29472b]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              2028학년도 대입재도전반
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('winterschool')}
              className={`flex-1 whitespace-nowrap border-b-2 px-3 py-3 text-center text-[13px] font-semibold transition-colors sm:flex-none sm:px-6 sm:text-sm ${
                activeTab === 'winterschool'
                  ? 'border-[#1e3a5f] text-[#1e3a5f]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              2027 윈터스쿨
            </button>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-[#f3f0e9]">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 md:flex-row md:items-center md:py-14">
          <div className="flex-1">
            <p
              className={`mb-2 text-xs font-semibold tracking-[0.25em] ${accentText}`}
            >
              NOTICE · 2027 ADMISSION
            </p>
            <h2 className="mb-4 text-xl font-bold leading-tight text-slate-900 md:text-2xl">
              2027년도 SN독학기숙학원
              <br />
              <span>
                {isWinter
                  ? '2027 윈터스쿨 입소 전 꼭 확인해 주세요'
                  : '2028학년도 대입재도전반 입소 안내'}
              </span>
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-slate-600 md:text-base">
              입소 일정과 당일 절차, 필수 준비물, 교습비, SNarLink·SNarGPT 학습
              환경까지
              <br className="hidden md:block" />한 페이지에서 모두 확인하실 수
              있습니다.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a
                href="#required-items"
                className={`rounded-full px-4 py-2 font-medium text-white shadow-sm transition-colors ${accentBg} ${accentBgHover}`}
              >
                필수 준비물 먼저 보기
              </a>
              <a
                href="#tuition"
                className={`rounded-full border border-slate-300 px-4 py-2 font-medium text-slate-800 transition-colors ${accentBorderHover}`}
              >
                교습비·입금 안내
              </a>
              {isWinter && (
                <Link
                  href="/notice/2027-winter-school"
                  className="rounded-full border border-[#1e3a5f]/30 bg-white px-4 py-2 font-medium text-[#1e3a5f] transition-colors hover:border-[#1e3a5f]"
                >
                  2027 윈터스쿨 상세 소개 보기 →
                </Link>
              )}
            </div>
          </div>
          <div className="flex-1">
            <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm md:h-64">
              <img
                src="/images/notice/2027-winter/web/sn-campus.jpg"
                alt="2027년도 SN독학기숙학원 캠퍼스 전경"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 본문 컨테이너 */}
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 md:py-14">
        {/* 1. 입소 일정 및 장소 */}
        <section id="schedule" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="입소 일정 및 장소"
            subtitle={
              isWinter
                ? '2027 윈터스쿨 개강·종강 일정과 모집 대상, 입소 장소를 안내드립니다.'
                : '2028학년도 대입재도전반 및 PRE 대입재도전반 입소 일정과 조건을 안내드립니다.'
            }
          />
          <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1.35fr,1fr] md:p-6">
            {!isWinter ? (
              <div className="space-y-4 text-sm md:text-base">
                <InfoRow label="과정 구분">
                  <span className="font-semibold text-slate-900">
                    2028학년도 대입재도전반 (PRE 대입재도전반 포함)
                  </span>
                </InfoRow>
                <InfoRow label="PRE 과정">
                  <span className="font-medium text-[#29472b]">
                    2026년 12월 19일(토) ~ 2027년 1월 운영
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    별도 성적 조건 없음 (선착순 등록)
                  </div>
                </InfoRow>
                <InfoRow label="정규 조건">
                  2028학년도 대입재도전반 등록 학생
                  <div className="mt-0.5 text-xs text-slate-500">
                    정규 과정 성적 조건: <strong>3합 12등급 이내</strong>
                  </div>
                </InfoRow>
                <InfoRow label="입소 일정">
                  <span className="font-medium text-[#29472b]">
                    최초 입소일 2026년 12월 19일(토)
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    이후 매주 토요일 입소 가능 (선착순 마감)
                  </div>
                </InfoRow>
                <InfoRow label="입소 시간">
                  <span className="font-medium text-[#29472b]">
                    14시 이전 입소 권장
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    부모님 일정상 14시 이전 입소가 어려운 경우 학원으로 사전
                    연락 부탁드립니다.
                  </div>
                </InfoRow>
                <InfoRow label="입소 장소">
                  SN독학기숙학원 본원 (경기도 양평군 용문면 용문로 147
                  SN독학기숙학원)
                </InfoRow>
              </div>
            ) : (
              <div className="space-y-4 text-sm md:text-base">
                <InfoRow label="모집 대상">
                  <span className="font-semibold text-slate-900">
                    예비 고2 · 고3
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    성적 조건: <strong>3합 10등급 이내</strong>로 통일 적용
                  </div>
                </InfoRow>
                <InfoRow label="운영 기간">
                  <span className="font-medium text-[#1e3a5f]">
                    2026년 12월 26일(토) 개강 ~ 2027년 2월 27일(토) 종강
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    학교 방학 일정에 맞춰 입소 전 사전 설문으로 입소일 조율
                    (2027년 1월 9일 전까지 입소)
                  </div>
                </InfoRow>
                <InfoRow label="입소 시간">
                  <span className="font-medium text-[#1e3a5f]">
                    14시 이전 입소 권장
                  </span>
                  <div className="mt-0.5 text-xs text-slate-500">
                    부모님 일정상 14시 이전 입소가 어려운 경우 학원으로 사전
                    연락 부탁드립니다.
                  </div>
                </InfoRow>
                <InfoRow label="입소 장소">
                  SN독학기숙학원 본원 (경기도 양평군 용문면 용문로 147
                  SN독학기숙학원)
                </InfoRow>
                <div className="rounded-xl border border-[#1e3a5f]/20 bg-[#e8f4fc]/60 p-3 text-xs text-slate-700">
                  윈터스쿨 커리큘럼·시설 사진·일일 테스트 샘플은{' '}
                  <Link
                    href="/notice/2027-winter-school"
                    className="font-semibold text-[#1e3a5f] underline"
                  >
                    2027 윈터스쿨 상세 모집 안내
                  </Link>
                  에서 함께 확인하실 수 있습니다.
                </div>
              </div>
            )}

            <div className={`space-y-3 rounded-xl p-4 text-sm ${accentSoftBg}`}>
              <p
                className={`mb-2 text-xs font-semibold tracking-[0.15em] ${accentText}`}
              >
                입소 전 CHECKLIST
              </p>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                  />
                  <span>
                    <strong>입소 전 사전 설문</strong>을 반드시 작성해 주세요.
                    (입소일·기숙사 및 좌석 배정·학습 상담 기초 자료로 활용)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                  />
                  <span>
                    입소일 하루 전, 준비물 체크리스트와 금지물품을 다시 한 번
                    점검해 주세요.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                  />
                  <span>
                    입소 당일, 교습비 입금 완료 여부(또는 현장 카드결제 준비)를
                    확인해 주세요.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                  />
                  <span>
                    <strong>신분증(주민등록증·청소년증·학생증 등)</strong>을
                    반드시 지참해 주세요.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. 입소 당일 절차 */}
        <section id="procedure" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="입소 당일 진행 절차"
            subtitle="본원 도착 후 접수부터 지정 강의실 짐 보관, 좌석 배정, OT 후 기숙사 정리까지의 순서입니다."
          />
          <div className="grid gap-4 md:grid-cols-4">
            {[
              {
                step: 'STEP 01',
                title: '도착 및 접수 확인',
                desc: '본원 안내 데스크에서 신분증·제출서류 확인 및 등록 접수, 휴대전화 보관과 개인 복용약·처방약 고지를 진행합니다.',
              },
              {
                step: 'STEP 02',
                title: '지정 강의실 짐 보관',
                desc: '가져오신 침구류와 개인 짐은 지정된 강의실에 내려둡니다. 학부모님은 지정된 강의실까지만 함께 이동하실 수 있으며, 기숙사 내부 출입은 제한됩니다.',
              },
              {
                step: 'STEP 03',
                title: '독서실 좌석 배정',
                desc: '사전 설문과 등록 기준에 따라 배정된 독서실 좌석을 확인하고 교재·개인 학습기기(노트북·태블릿)를 세팅합니다.',
              },
              {
                step: 'STEP 04',
                title: 'OT 및 기숙사 짐 정리',
                desc: 'SNarLink 연결, SNarGPT 이용 안내, 생활 규정 및 일과표 오리엔테이션을 진행합니다. OT가 끝난 뒤 밤 시간에 지정 강의실에 둔 짐을 배정된 기숙사 호실로 옮겨 정리합니다.',
              },
            ].map(item => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <p
                  className={`mb-1 text-xs font-bold tracking-[0.15em] ${accentText}`}
                >
                  {item.step}
                </p>
                <h3 className="mb-2 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 md:text-sm">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. 필수 준비물 */}
        <section id="required-items" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="필수 준비물 안내"
            subtitle="제출서류와 생활·학습 준비물, 반입 금지 물품을 입소 전에 꼼꼼히 확인해 주세요."
          />

          {/* 제출서류 */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h3 className="mb-4 text-base font-semibold text-slate-900">
              제출서류 및 신분증
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {!isWinter ? (
                <>
                  <li className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                    />
                    <span>
                      <strong>2027학년도 수능 성적표</strong> (정규 대입재도전반
                      필수 제출)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                    />
                    <span>
                      <strong>PRE 대입재도전반 제출 성적표 안내</strong>: 별도
                      성적 조건은 없으나, 입소 후 학습전략담임과의 상담을 위해
                      2027학년도 수능 성적표 또는 최근 모의고사·내신 성적표
                      지참을 권장합니다.
                    </span>
                  </li>
                </>
              ) : (
                <li className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                  />
                  <span>
                    <strong>성적표</strong>: 최근 모의고사 성적표 또는 학교 내신
                    성적표 (3합 10등급 성적 조건 확인 및 학습 상담용)
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                />
                <span>
                  <strong>신분증</strong>: 주민등록증, 청소년증, 학생증 등 본인
                  확인이 가능한 신분증 지참
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                />
                <span>
                  <strong>결핵검사증명서</strong> (일반 X-Ray 검사,
                  보건소·내과에서 가능, 최근 6개월 이내 발급분)
                  <span className="mt-1 block text-xs text-slate-500">
                    내과에서 일반 X-Ray 검사를 입소 전에만 받으시면 되며,
                    결과서는 입소 후 카카오톡 채널(SN독학기숙학원)로 보내주셔도
                    됩니다. 입소 전 검사를 받지 못한 학생은 입소 후 내과로
                    외진을 나가 검사를 진행합니다.
                  </span>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentBg}`}
                />
                <span>독감 예방접종 확인서 (권장)</span>
              </li>
            </ul>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <ChecklistCard
              category="개인용품"
              description="기숙 생활에 필요한 기본 생활 용품입니다."
              accentBg={accentBg}
              items={[
                '주민등록증, 청소년증, 학생증 등 신분증',
                '유/무선 이어폰 (유선 이어폰은 고장 시 예비용)',
                '방석, 운동화, 귀마개',
                '슬리퍼, 화장실 슬리퍼, 텀블러',
                '헤어드라이기 (필요시)',
                '예비안경 (필요시), 위생용품, 우산',
                '개인 상비약 필수 지참 (진통제, 감기약, 소화제, 비염·알러지약 등)',
                '체크카드 및 신용카드 (교재·생필품 인터넷 주문용)',
                '네이버페이 사전 등록 (필요시)',
              ]}
              note="개인 복용약 및 병원 처방약이 있는 학생은 입소 당일 반드시 생활담임 선생님께 사전 고지해 주세요."
            />
            <ChecklistCard
              category="학습용품 및 개인기기"
              description="집중 학습을 위한 기본 학습 도구와 기기 반입 기준입니다."
              accentBg={accentBg}
              items={[
                '연습장, 필기도구, 독서대 (필요시)',
                '학습 서적, 참고서, 문제집 등',
                '개인기기 (노트북, 태블릿) — 선택사항',
              ]}
              note={[
                '노트북·태블릿은 정해진 기준에 따라 학습동(독서실)에서만 사용할 수 있으며, 기숙사 반입은 금지됩니다.',
                '학습에 불필요한 파일(영화, 만화, 소설, 게임 등)은 입소 전 모두 삭제해 주세요.',
                '학원 내에서는 SNarLink 기반으로 학습 사이트만 허용되며, VPN 등 우회 시도는 AI가 실시간 탐지합니다.',
              ]}
            />
            <ChecklistCard
              category="세면도구 · 침구류 · 의류"
              description="기숙 생활에 필요한 세면·침구·의류 준비물입니다."
              accentBg={accentBg}
              items={[
                '세면도구: 칫솔, 치약, 샴푸, 면도기, 수건 7매 이상, 양말, 개인용 화장지(학원 제공 X) 등',
                '침구류: 1인 침구세트 기준 (베개, 이불, 침대패드) — 침대는 슈퍼싱글 사이즈',
                '의류: 속옷, 잠옷, 방한용 점퍼, 트레이닝복 등',
              ]}
              note={[
                '화장품은 스킨·로션만 반입 가능합니다.',
                '의류는 학원복 안에 겹쳐 입을 수 있는 얇은 옷 위주로 준비해 주시는 것이 좋습니다.',
                '본원에서 주 2회 세탁 서비스를 제공하며 건조기를 사용하므로 옷 변형이 생길 수 있습니다. 변형되어도 아깝지 않은 옷으로 준비해 주세요. (변형으로 인한 변상 불가)',
              ]}
            />
            <ChecklistCard
              category="금지물품 (X)"
              description="학습 분위기와 안전을 위해 아래 물품은 반입이 엄격히 제한됩니다."
              highlight
              accentBg={accentBg}
              items={[
                '유통기한이 있는 음식물',
                '화재 위험 전열·전자 기구 (전기장판, 전기포트, 미니히터, 고데기, 커피포트 등)',
                '색조화장품, 향수, 왁스, 헤어 젤 및 헤어스프레이',
                '각종 잡지·만화·소설책, 악기 일체, 카메라',
                '셀룰러(LTE/5G) 지원 기기(태블릿·스마트워치 등) 및 휴대용 Wi-Fi 기기(와이파이 에그, 포켓와이파이 등)',
                '그 외 학습과 관련이 없는 일체 물품',
              ]}
            />
          </div>
        </section>

        {/* 4. 교습비 및 입금 안내 */}
        <section id="tuition" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="교습비 및 입금 안내"
            subtitle={
              isWinter
                ? '2027 윈터스쿨 교습비 항목과 입금 방법, 환불 기준을 안내드립니다.'
                : '2028학년도 대입재도전반 교습비 항목과 입금 방법, 환불 기준을 안내드립니다.'
            }
          />

          <div className="grid gap-6 md:grid-cols-[1.3fr,1fr]">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="mb-2 text-base font-semibold text-slate-900">
                교습비 구성
              </h3>
              {!isWinter ? (
                <>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 text-xs sm:text-sm">
                    <table className="min-w-full border-collapse">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="border-b border-slate-200 px-3 py-2.5 text-left sm:px-4 sm:py-3">
                            항목
                          </th>
                          <th className="whitespace-nowrap border-b border-slate-200 px-3 py-2.5 text-right sm:px-4 sm:py-3">
                            금액
                          </th>
                          <th className="border-b border-slate-200 px-3 py-2.5 text-center sm:px-4 sm:py-3">
                            비고
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 font-medium sm:px-4 sm:py-3">
                            월 수강료
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right font-semibold tabular-nums text-[#29472b] sm:px-4 sm:py-3">
                            ￦ 2,550,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            3~4인실 기준
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500 sm:px-4"
                          >
                            신청 시 추가 비용
                          </td>
                        </tr>
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 sm:px-4 sm:py-3">
                            2인실 변경
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right tabular-nums sm:px-4 sm:py-3">
                            ￦ 200,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            본관·별관 비용 동일
                          </td>
                        </tr>
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 sm:px-4 sm:py-3">
                            논술
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right tabular-nums sm:px-4 sm:py-3">
                            ￦ 250,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            3월부터 개강, 첨삭 비용 포함
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500 sm:px-4"
                          >
                            그 외 별도 비용
                          </td>
                        </tr>
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 sm:px-4 sm:py-3">
                            단체활동복 1벌
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right tabular-nums sm:px-4 sm:py-3">
                            ￦ 100,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            필수 구매
                          </td>
                        </tr>
                        {[
                          '더프리미엄모의고사',
                          '서바이벌프로모의고사',
                          '이감',
                          '시대인재 서바이벌',
                        ].map((exam, idx, arr) => (
                          <tr key={exam}>
                            <td
                              className={`px-3 py-2.5 sm:px-4 sm:py-3 ${
                                idx < arr.length - 1
                                  ? 'border-b border-slate-100'
                                  : ''
                              }`}
                            >
                              {exam}
                            </td>
                            <td
                              className={`whitespace-nowrap px-3 py-2.5 text-right text-xs text-slate-500 sm:px-4 sm:py-3 ${
                                idx < arr.length - 1
                                  ? 'border-b border-slate-100'
                                  : ''
                              }`}
                            >
                              추후 공지
                            </td>
                            <td
                              className={`px-3 py-2.5 sm:px-4 sm:py-3 ${
                                idx < arr.length - 1
                                  ? 'border-b border-slate-100'
                                  : ''
                              }`}
                            />
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-sm font-medium text-[#29472b]">
                    기숙사비·식비·세탁비가 포함되어 있으며, 위 항목 외 추가
                    비용은 없습니다.
                  </p>
                </>
              ) : (
                <>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 text-xs sm:text-sm">
                    <table className="min-w-full border-collapse">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="border-b border-slate-200 px-3 py-2.5 text-left sm:px-4 sm:py-3">
                            프로그램
                          </th>
                          <th className="whitespace-nowrap border-b border-slate-200 px-3 py-2.5 text-right sm:px-4 sm:py-3">
                            금액
                          </th>
                          <th className="border-b border-slate-200 px-3 py-2.5 text-center sm:px-4 sm:py-3">
                            비고
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 font-medium sm:px-4 sm:py-3">
                            5주 프로그램
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right font-semibold tabular-nums text-[#1e3a5f] sm:px-4 sm:py-3">
                            ￦ 3,350,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            기숙사비·식비·세탁비 포함
                          </td>
                        </tr>
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 font-medium sm:px-4 sm:py-3">
                            8주 프로그램
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right font-semibold tabular-nums text-[#1e3a5f] sm:px-4 sm:py-3">
                            ￦ 5,000,000
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            할인 적용 (중도 퇴소 시 5주 기준 정산)
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500 sm:px-4"
                          >
                            별도 비용
                          </td>
                        </tr>
                        <tr>
                          <td className="border-b border-slate-100 px-3 py-2.5 sm:px-4 sm:py-3">
                            2인실 선택
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2.5 text-right tabular-nums sm:px-4 sm:py-3">
                            ￦ 200,000 추가
                          </td>
                          <td className="border-b border-slate-100 px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            선택 사항
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                            일일 테스트지 제본비
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right text-xs text-slate-600 sm:px-4 sm:py-3">
                            실비 (과목당 5천 원 내외)
                          </td>
                          <td className="px-3 py-2.5 text-center text-xs text-slate-600 sm:px-4 sm:py-3">
                            인터넷 강의는 개별 결제
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-slate-600">
                    * 윈터스쿨 재원생에게는 <strong>SNarGPT</strong>가
                    제공됩니다.
                  </p>
                </>
              )}
            </div>

            <div
              className={`space-y-4 rounded-2xl p-5 text-sm md:p-6 ${accentSoftBg}`}
            >
              <h3 className="mb-2 text-base font-semibold text-slate-900">
                입금 안내
              </h3>
              <div className="space-y-2.5">
                <InfoRow label="입금 계좌">
                  우리은행 1005-302-613792
                  <br />
                  예금주 : 에스엔아카데미
                </InfoRow>
                <InfoRow label="입금 기한">
                  입소일 3일 전까지
                  <br />
                  <span className="text-xs text-slate-500">
                    입소 당일 카드결제를 원하시는 학부모님은 별도 연락 없이 입소
                    시 현장에서 결제하시면 됩니다.
                  </span>
                </InfoRow>
                <InfoRow label="입금자명">
                  <span className={`font-medium ${accentText}`}>
                    반드시 &quot;학생이름+생년월일&quot;로 입금해 주세요.
                  </span>
                </InfoRow>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={
                    isWinter
                      ? 'https://www.snacademy.co.kr/admission/winter_2027_r03'
                      : 'https://www.snacademy.co.kr/admission/admission_scholarship.asp'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl bg-white/80 p-3 text-xs text-slate-700 transition-colors hover:bg-white"
                >
                  <span className={`font-semibold ${accentText}`}>
                    {isWinter
                      ? '2027 윈터스쿨 모집요강·장학 안내 →'
                      : '장학 규정 안내 →'}
                  </span>
                </a>
                <a
                  href={
                    isWinter
                      ? 'https://www.snacademy.co.kr/admission/online/register?rType=2027%20%EC%9C%88%ED%84%B0%EC%8A%A4%EC%BF%A8'
                      : 'https://www.snacademy.co.kr/admission/admission_online_register.asp'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl bg-white/80 p-3 text-xs text-slate-700 transition-colors hover:bg-white"
                >
                  <span className={`font-semibold ${accentText}`}>
                    온라인 원서접수 바로가기 →
                  </span>
                </a>
              </div>

              <details className="mt-3 rounded-xl bg-white/80 p-3 text-xs text-slate-600">
                <summary
                  className={`cursor-pointer font-semibold ${accentText}`}
                >
                  환불 규정 안내
                </summary>
                <div className="mt-3 space-y-3">
                  <p>
                    교육청 환불 규정은 <strong>학원법</strong>에 따라 적용되며,
                    교습 시작 전에 해지할 경우 전액 환불됩니다. 교습 시작 후에는
                    진행 정도에 따라 총 교습시간의 1/3 경과 전 2/3, 1/2 경과 전
                    1/2이 환불되며, 1/2 초과 시에는 환불이 불가합니다.
                  </p>
                  <ul className="list-inside list-disc space-y-1">
                    <li>교습 시작 전: 전액 환불</li>
                    <li>총 교습시간의 1/3 경과 전: 수강료의 2/3 환불</li>
                    <li>총 교습시간의 1/2 경과 전: 수강료의 1/2 환불</li>
                    <li>총 교습시간의 1/2 경과 후: 환불 불가</li>
                  </ul>
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* 5. 학습 환경 · AI · 2028 수능 콘텐츠 */}
        <section id="learning" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="학습 환경 및 콘텐츠 안내"
            subtitle="SNarLink 네트워크 관리, SNarGPT, 2028학년도 수능 통합 교육과정 대비 콘텐츠를 제공합니다."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="mb-3 text-base font-semibold text-slate-900">
                SNarLink 기반 학습환경 관리 · AI 우회 탐지
              </h3>
              <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong>SNarLink</strong>를 통해 인터넷 강의 등 학습 관련
                  사이트만 접속할 수 있는 전용 학습 네트워크를 운영합니다.
                </li>
                <li>
                  <strong>VPN 등 인터넷 차단 우회 시도</strong>는 AI가
                  실시간으로 탐지하여 관리자에게 즉시 알림이 전달됩니다.
                </li>
                <li>
                  학습 접속 로그는 학습량 분석 및 학습전략담임 상담 자료로
                  활용됩니다.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="mb-3 text-base font-semibold text-slate-900">
                SNarGPT 제공 및 이용 방법
              </h3>
              <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  재원생에게 수능 특화 AI <strong>SNarGPT</strong>를 제공합니다.
                </li>
                <li>
                  입소 후 오리엔테이션에서 계정 연동 및 질문·오답 복습 활용법을
                  안내하며, 학습동 내 개인 기기로 이용할 수 있습니다.
                </li>
                <li>
                  막히는 개념이나 풀이 과정을 바로 질문해 이해도를 높이고,
                  학습전략담임과의 주 1회 정기 상담에 연계합니다.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="mb-3 text-base font-semibold text-slate-900">
                2028학년도 수능 개편 · 통합사회·통합과학 대비
              </h3>
              <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  2028학년도 수능 개편에 맞춘 <strong>통합사회·통합과학</strong>{' '}
                  학습 콘텐츠와 기출·예시 문항 가이드를 제공합니다.
                </li>
                {isWinter && (
                  <li>
                    <strong>윈터스쿨 일일 테스트</strong>: 매일{' '}
                    <strong>국어(독서)·수학·통합사회·통합과학</strong> 과목으로
                    진행하여 새 수능 유형을 꾸준히 훈련합니다.
                  </li>
                )}
                <li>
                  블로그 가이드 바로가기:{' '}
                  <Link
                    href="/problem-download/2028-integrated-social-study-guide"
                    className={`font-semibold underline ${accentText}`}
                  >
                    통합사회 가이드
                  </Link>
                  {' · '}
                  <Link
                    href="/problem-download/2028-integrated-science-study-guide"
                    className={`font-semibold underline ${accentText}`}
                  >
                    통합과학 가이드
                  </Link>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="mb-3 text-base font-semibold text-slate-900">
                SN 자체 제작 문제 콘텐츠 &amp; 주 1회 정기 학습상담
              </h3>
              <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong>SN 자체 제작 문제 콘텐츠</strong>를 정기적으로
                  공급하여 실전 감각과 약점 보완 훈련을 지원합니다.
                </li>
                <li>
                  <strong>학습전략담임과 주 1회 정기 학습상담</strong>을
                  진행하여 학습 계획, 인강 진도, 취약 과목 전략을 점검합니다.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 6. 생활 안내 */}
        <section id="life" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="생활 안내"
            subtitle="SN독학기숙학원에서의 하루 일과와 생활 규정을 안내드립니다."
          />
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href="https://www.snacademy.co.kr/learning/learning_timetable.asp"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-slate-200 bg-white p-4 text-center text-sm transition-colors hover:bg-slate-50"
              >
                <span className={`font-semibold ${accentText}`}>
                  하루 일과표 보기 →
                </span>
              </a>
              <Link
                href="/notice/2026-academic-calendar"
                className="block rounded-xl border border-slate-200 bg-white p-4 text-center text-sm transition-colors hover:bg-slate-50"
              >
                <span className={`font-semibold ${accentText}`}>
                  학사일정 참고하기 →
                </span>
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  기본 생활 패턴 및 관리
                </h3>
                <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                  <li>
                    <strong>하루 최대 14시간</strong>까지 규칙적으로 공부할 수
                    있는 학습 시스템이 기본입니다.
                  </li>
                  <li>
                    생활담임 교사가 상주하며 정해진 시간에 기상·식사·학습 등
                    규칙적인 일상 패턴을 지속적으로 관리합니다.
                  </li>
                  <li>
                    집중력 유지를 위해 생활관리 선생님이 15분 단위로 순찰하며
                    소음·졸음·집중 저해 사항을 관리합니다.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  규칙 위반 및 상벌 제도
                </h3>
                <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                  <li>
                    면학 분위기 확립을 위해 생활규칙 위반 시 벌점이 부과되며,
                    누적 벌점에 따라 상벌위원회가 소집될 수 있습니다.
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      주요 규정 위반 예시
                    </span>
                    : 무단이탈, 타인에게 민폐, 기기·네트워크 우회 시도 등은
                    중대한 생활 규칙 위반으로 간주됩니다.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  안전, 보안 및 건강관리
                </h3>
                <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                  <li>
                    24시간 안전 관리 시스템과 CCTV로 외부 위험 요소로부터
                    보호하며, 정기적인 건강 체크가 이루어집니다.
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      개인 복용약·처방약
                    </span>
                    : 입소 시 생활담임에게 반드시 고지해 주셔야 안전하게 관리할
                    수 있습니다.
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>외진</span>:
                    전날 신청 시 오전에 진료가 이루어집니다. (응급환자 제외)
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  생활 규정 안내
                </h3>
                <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      출타 규정
                    </span>
                    :{' '}
                    {isWinter ? (
                      <>
                        윈터스쿨 기간 중에는{' '}
                        <span className="font-semibold">
                          외출·외박이 원칙적으로 불가
                        </span>
                        합니다. (응급·불가피한 병원 외진 등 예외적 사유 제외)
                      </>
                    ) : (
                      <>
                        외출, 외박, 병원 진료 등은{' '}
                        <span className="font-medium">
                          사전 신청 및 보호자 동의
                        </span>
                        가 필요합니다.
                      </>
                    )}
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      휴대전화
                    </span>
                    :{' '}
                    {isWinter
                      ? '입소 시 필수로 제출하며, 종강 시 반환합니다.'
                      : '입소 시 필수로 제출하며, 정기 외박·종강 시에만 지급합니다.'}
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      학습상담
                    </span>
                    : 학습전략담임 선생님과 주 1회 정기 학습상담을 진행합니다.
                  </li>
                  <li>
                    <span className={`font-medium ${accentText}`}>
                      세탁/빨래
                    </span>
                    : 주 2회 학원에서 시행합니다.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ */}
        <section id="faq" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="자주 묻는 질문 (FAQ)"
            subtitle="입소 전 학부모님과 학생이 자주 문의하시는 내용을 모았습니다."
          />
          <div className="space-y-3">
            {faqList.map(item => (
              <FaqItem
                key={item.question}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </section>

        {/* 8. 문의 */}
        <section id="contact" className="scroll-mt-28 md:scroll-mt-24">
          <SectionTitle
            title="문의 및 상담"
            subtitle="입소와 관련하여 궁금한 점이 있으시면 언제든지 연락 주세요."
          />
          <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2 md:p-6">
            <div className="space-y-2.5 text-sm md:text-base">
              <InfoRow label="대표 번호">
                031-771-0300 (상담 가능 시간 09:00 ~ 18:00)
              </InfoRow>
              <InfoRow label="카카오 채널">
                &apos;SN독학기숙학원&apos; 검색 후 1:1 채팅 문의 (09:00 ~ 18:00)
              </InfoRow>
              <InfoRow label="이메일">snacademy@naver.com</InfoRow>
            </div>
            <div className="space-y-3 text-sm">
              <p className="text-slate-600">
                입소 준비물, 건강 상태, 식단, 진로·진학 상담 등
                <br className="hidden md:block" />
                어떤 내용이든 편하게 문의해 주세요.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:031-771-0300"
                  className={`inline-flex min-w-[140px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium text-white transition-colors ${accentBg} ${accentBgHover}`}
                >
                  전화 걸기
                </a>
                <a
                  href="http://pf.kakao.com/_exjtgj/chat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-w-[140px] flex-1 items-center justify-center whitespace-nowrap rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors ${accentBorderHover}`}
                >
                  카카오 채널 열기
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

/* ---------- 재사용 컴포넌트 ---------- */

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold text-slate-900 md:text-2xl">{title}</h2>
      {subtitle && (
        <p className="mt-1 text-sm text-slate-600 md:text-[15px]">{subtitle}</p>
      )}
    </div>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2.5 text-sm sm:gap-3 md:text-[15px]">
      <div className="w-[4.5rem] shrink-0 text-xs font-semibold text-slate-500 sm:w-24">
        {label}
      </div>
      <div className="min-w-0 flex-1 text-slate-800">{children}</div>
    </div>
  );
}

function ChecklistCard({
  category,
  description,
  items,
  highlight,
  note,
  accentBg,
}: {
  category: string;
  description?: string;
  items: string[];
  highlight?: boolean;
  note?: string | string[];
  accentBg: string;
}) {
  return (
    <div
      className={`flex h-full flex-col rounded-2xl border p-5 text-sm md:p-6 ${
        highlight ? 'border-red-200 bg-red-50/60' : 'border-slate-200 bg-white'
      }`}
    >
      <h3
        className={`mb-1 text-base font-semibold ${
          highlight ? 'text-red-700' : 'text-slate-900'
        }`}
      >
        {category}
      </h3>
      {description && (
        <p className="mb-3 text-xs text-slate-600">{description}</p>
      )}
      <ul className="space-y-2">
        {items.map(item => (
          <li key={item} className="flex items-start gap-2">
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                highlight ? 'bg-red-500' : accentBg
              }`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {note &&
        (Array.isArray(note) ? (
          <div className="mt-3 space-y-1 text-xs text-slate-500">
            {note.map((line, idx) => (
              <p key={idx}>* {line}</p>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-500">* {note}</p>
        ))}
    </div>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white p-4 text-sm md:p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <span className="font-medium text-slate-900">{question}</span>
        <span className="shrink-0 text-xs text-slate-500 group-open:hidden">
          열기
        </span>
        <span className="hidden shrink-0 text-xs text-slate-500 group-open:inline">
          닫기
        </span>
      </summary>
      <div className="mt-3 leading-relaxed text-slate-700">{answer}</div>
    </details>
  );
}
