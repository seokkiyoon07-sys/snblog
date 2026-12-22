'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SignOutButton from '@/app/admin/analytics/SignOutButton';
import type {
  JeongsiScores,
  JeongsiStatus,
  JeongsiSubmissionRow,
} from '@/lib/jeongsi-2027/supabase';

const DEFAULT_TEACHERS = [
  '이상환t',
  '윤영탁t',
  '김기환t',
  '채종길t',
  '허태훈t',
  '강아름t',
  '이동현t',
  '대치점 담당 원장 / 입시 컨설턴트 (배정)',
];

const GRADE_NUMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const KOREAN_SUBJECTS = ['언어와 매체', '화법과 작문'];
const MATH_SUBJECTS = ['미적분', '기하', '확률과 통계'];
const SCIENCE_TAMGU = [
  '물리학Ⅰ',
  '화학Ⅰ',
  '생명과학Ⅰ',
  '지구과학Ⅰ',
  '물리학Ⅱ',
  '화학Ⅱ',
  '생명과학Ⅱ',
  '지구과학Ⅱ',
];
const SOCIAL_TAMGU = [
  '생활과 윤리',
  '윤리와 사상',
  '한국지리',
  '세계지리',
  '동아시아사',
  '세계사',
  '경제',
  '정치와 법',
  '사회·문화',
];
const VOCATIONAL_TAMGU = [
  '성공적인 직업생활',
  '농업 기초 기술',
  '공업 일반',
  '상업 경제',
  '수산·해운 산업 기초',
  '인간 발달',
];
const SECOND_LANG_SUBJECTS = [
  '미응시',
  '독일어Ⅰ',
  '프랑스어Ⅰ',
  '스페인어Ⅰ',
  '중국어Ⅰ',
  '일본어Ⅰ',
  '러시아어Ⅰ',
  '아랍어Ⅰ',
  '베트남어Ⅰ',
  '한문Ⅰ',
];

function cloneScores(raw?: JeongsiScores | null): JeongsiScores {
  return {
    historyGrade: raw?.historyGrade ?? '1',
    korean: {
      subject: raw?.korean?.subject ?? '언어와 매체',
      std: raw?.korean?.std ?? '',
      pct: raw?.korean?.pct ?? '',
      grade: raw?.korean?.grade ?? '1',
    },
    math: {
      subject: raw?.math?.subject ?? '미적분',
      std: raw?.math?.std ?? '',
      pct: raw?.math?.pct ?? '',
      grade: raw?.math?.grade ?? '1',
    },
    englishGrade: raw?.englishGrade ?? '1',
    tamgu1: {
      subject: raw?.tamgu1?.subject ?? '생명과학Ⅰ',
      std: raw?.tamgu1?.std ?? '',
      pct: raw?.tamgu1?.pct ?? '',
      grade: raw?.tamgu1?.grade ?? '1',
    },
    tamgu2: {
      subject: raw?.tamgu2?.subject ?? '지구과학Ⅰ',
      std: raw?.tamgu2?.std ?? '',
      pct: raw?.tamgu2?.pct ?? '',
      grade: raw?.tamgu2?.grade ?? '1',
    },
    secondLang: {
      subject: raw?.secondLang?.subject ?? '미응시',
      grade: raw?.secondLang?.grade ?? '-',
    },
  };
}

const STATUS_LABELS: Record<JeongsiStatus, string> = {
  submitted: '접수 완료',
  verified: '성적표 확인완료',
  confirmed: '상담 일정확정',
  completed: '상담 완료',
  cancelled: '취소',
};

const STATUS_BADGE_CLASSES: Record<JeongsiStatus, string> = {
  submitted: 'bg-amber-100 text-amber-900 border-amber-300',
  verified: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  confirmed: 'bg-[#122918] text-white border-[#122918]',
  completed: 'bg-gray-200 text-gray-800 border-gray-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
};

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function JeongsiAdminClient({
  adminEmail,
  supabaseConfigured,
}: {
  adminEmail: string;
  supabaseConfigured: boolean;
}) {
  const [rows, setRows] = useState<JeongsiSubmissionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [campusFilter, setCampusFilter] = useState<'all' | 'gisuk' | 'daechi'>(
    'all'
  );
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | JeongsiStatus>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const [selected, setSelected] = useState<JeongsiSubmissionRow | null>(null);
  const [scoreLightboxOpen, setScoreLightboxOpen] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  const [editingScores, setEditingScores] = useState(false);
  const [scoresDraft, setScoresDraft] = useState<JeongsiScores | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchRows = useCallback(async () => {
    if (!supabaseConfigured) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (campusFilter !== 'all') params.set('campus', campusFilter);
      if (teacherFilter !== 'all') params.set('teacher', teacherFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`/api/admin/jeongsi-2027?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        rows?: JeongsiSubmissionRow[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || '데이터를 불러오지 못했습니다.');
      } else {
        setRows(data.rows ?? []);
      }
    } catch {
      setError('서버 연결에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, [
    campusFilter,
    teacherFilter,
    statusFilter,
    searchQuery,
    supabaseConfigured,
  ]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const teacherOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_TEACHERS);
    rows.forEach(r => {
      if (r.teacher) set.add(r.teacher);
    });
    return Array.from(set);
  }, [rows]);

  const stats = useMemo(() => {
    return {
      total: rows.length,
      gisuk: rows.filter(r => r.campus === 'gisuk').length,
      daechi: rows.filter(r => r.campus === 'daechi').length,
      confirmedOrDone: rows.filter(
        r => r.status === 'confirmed' || r.status === 'completed'
      ).length,
    };
  }, [rows]);

  const csvUrl = useMemo(() => {
    const params = new URLSearchParams({ format: 'csv' });
    if (campusFilter !== 'all') params.set('campus', campusFilter);
    if (teacherFilter !== 'all') params.set('teacher', teacherFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    return `/api/admin/jeongsi-2027?${params.toString()}`;
  }, [campusFilter, teacherFilter, statusFilter, searchQuery]);

  const zipUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (campusFilter !== 'all') params.set('campus', campusFilter);
    if (teacherFilter !== 'all') params.set('teacher', teacherFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const qs = params.toString();
    return `/api/admin/jeongsi-2027/export-zip${qs ? `?${qs}` : ''}`;
  }, [campusFilter, teacherFilter, statusFilter, searchQuery]);

  const openStudentModal = (row: JeongsiSubmissionRow) => {
    setSelected(row);
    setImgLoadError(false);
    setEditingScores(false);
    setScoresDraft(cloneScores(row.scores));
    setNoteDraft(row.admin_note ?? '');
  };

  const updateRow = async (
    id: string,
    body: {
      status?: JeongsiStatus;
      teacher?: string;
      scores?: JeongsiScores;
      adminNote?: string;
      purgeProgramAccount?: boolean;
    }
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/jeongsi-2027/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        row?: JeongsiSubmissionRow;
        error?: string;
      };
      if (!res.ok || !data.row) {
        alert(data.error || '저장에 실패했습니다.');
        return false;
      }
      setRows(prev => prev.map(r => (r.id === id ? data.row! : r)));
      if (selected?.id === id) {
        setSelected(data.row);
        setNoteDraft(data.row.admin_note ?? '');
        setScoresDraft(cloneScores(data.row.scores));
      }
      return true;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf8] text-gray-900">
      {/* 상단 관리자 바 */}
      <header className="bg-[#122918] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold text-emerald-300">
              SN ADMIN · Google 인증됨 ({adminEmail})
            </p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight">
              2027학년도 정시 배치상담 · 성적표 제출 관리
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/jeongsi"
              className="rounded border border-white/25 px-3 py-1.5 font-semibold hover:bg-white/10"
            >
              기숙학원 페이지
            </Link>
            <Link
              href="/jeongsi/daechi"
              className="rounded border border-white/25 px-3 py-1.5 font-semibold hover:bg-white/10"
            >
              대치점 페이지
            </Link>
            <Link
              href="/admin/analytics"
              className="rounded border border-white/25 px-3 py-1.5 font-semibold hover:bg-white/10"
            >
              방문 통계
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {!supabaseConfigured && (
          <div className="mb-6 rounded-xl border border-amber-400 bg-amber-50 p-5 text-sm text-amber-950">
            <p className="font-bold">
              Supabase 환경변수가 아직 설정되지 않았습니다.
            </p>
            <p className="mt-1 leading-6">
              <code>.env.local</code>(및 Vercel 환경변수)에{' '}
              <code>SUPABASE_URL</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>
              를 입력하고, <code>docs/supabase-jeongsi-2027.sql</code>을
              Supabase SQL Editor에서 1회 실행해 주세요.
            </p>
          </div>
        )}

        {/* 요약 카드 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#cfe0d5] bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">전체 접수</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#122918]">
              {stats.total}건
            </p>
          </div>
          <div className="rounded-xl border border-[#cfe0d5] bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">
              SN독학기숙학원
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#122918]">
              {stats.gisuk}건
            </p>
          </div>
          <div className="rounded-xl border border-[#cfe0d5] bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">
              SN고요의숲 대치점
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#122918]">
              {stats.daechi}건
            </p>
          </div>
          <div className="rounded-xl border border-[#cfe0d5] bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">
              상담 확정·완료
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#006552]">
              {stats.confirmedOrDone}건
            </p>
          </div>
        </div>

        {/* 필터 · CSV 다운로드 바 */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cfe0d5] bg-white p-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <select
              value={campusFilter}
              onChange={e =>
                setCampusFilter(e.target.value as 'all' | 'gisuk' | 'daechi')
              }
              className="rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-1.5"
            >
              <option value="all">전체 지점</option>
              <option value="gisuk">SN독학기숙학원</option>
              <option value="daechi">SN고요의숲 대치점</option>
            </select>

            <select
              value={teacherFilter}
              onChange={e => setTeacherFilter(e.target.value)}
              className="rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-1.5"
            >
              <option value="all">전체 선생님</option>
              {teacherOptions.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e =>
                setStatusFilter(e.target.value as 'all' | JeongsiStatus)
              }
              className="rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-1.5"
            >
              <option value="all">전체 상태</option>
              {(Object.keys(STATUS_LABELS) as JeongsiStatus[]).map(s => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="성명 / 연락처 검색"
              className="w-44 rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-1.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={fetchRows}
              className="rounded-md border border-[#c8d9ce] px-3 py-2 font-semibold text-[#122918] hover:border-[#122918]"
            >
              새로고침
            </button>
            <a
              href={csvUrl}
              className="rounded-md border border-[#122918] bg-white px-3.5 py-2 font-semibold text-[#122918] hover:bg-[#f2f7f4]"
            >
              엑셀(CSV) 다운로드
            </a>
            <a
              href={zipUrl}
              className="rounded-md bg-[#122918] px-3.5 py-2 font-semibold text-white hover:bg-[#1a3d2a]"
            >
              {teacherFilter !== 'all'
                ? `${teacherFilter} ZIP 다운로드 (CSV+성적표+신청내역)`
                : '선생님별 ZIP 다운로드 (CSV+성적표+신청내역)'}
            </a>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 제출 목록 표 */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#cfe0d5] bg-white">
          <table className="w-full min-w-[880px] border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#122918] bg-[#f2f7f4] text-left text-xs font-bold text-[#122918]">
                <th className="px-3.5 py-3">접수일시</th>
                <th className="px-3.5 py-3">지점</th>
                <th className="px-3.5 py-3">성명 / 연락처</th>
                <th className="px-3.5 py-3">선생님 · 방식</th>
                <th className="px-3.5 py-3">희망 일정</th>
                <th className="px-3.5 py-3">국/수/영/탐 등급</th>
                <th className="px-3.5 py-3">상태</th>
                <th className="px-3.5 py-3 text-right">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    불러오는 중...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    제출된 내역이 없습니다.
                  </td>
                </tr>
              ) : (
                rows.map(row => {
                  const s = row.scores;
                  const gradeSummary = s
                    ? `${s.korean?.grade ?? '-'}/${s.math?.grade ?? '-'}/${s.englishGrade ?? '-'}/${s.tamgu1?.grade ?? '-'}${s.tamgu2?.grade ?? '-'}`
                    : '-';
                  return (
                    <tr
                      key={row.id}
                      onClick={() => openStudentModal(row)}
                      className="cursor-pointer transition hover:bg-[#f7faf8]"
                    >
                      <td className="px-3.5 py-3 text-xs tabular-nums text-gray-600">
                        {formatDateTime(row.created_at)}
                      </td>
                      <td className="px-3.5 py-3 text-xs font-semibold">
                        {row.campus === 'gisuk' ? '기숙학원' : '대치점'}
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-[#122918]">
                          {row.student_name}
                        </div>
                        <div className="text-xs tabular-nums text-gray-500">
                          {row.phone}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 text-xs">
                        <span className="font-semibold">{row.teacher}</span> ·{' '}
                        {row.consult_method}
                      </td>
                      <td className="px-3.5 py-3 text-xs tabular-nums">
                        {row.consult_date} {row.consult_time}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-xs font-semibold tabular-nums">
                        {gradeSummary}
                      </td>
                      <td className="px-3.5 py-3">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_CLASSES[row.status]}`}
                        >
                          {STATUS_LABELS[row.status]}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            openStudentModal(row);
                          }}
                          className="rounded border border-[#c8d9ce] px-2.5 py-1 text-xs font-semibold text-[#122918] hover:border-[#122918]"
                        >
                          보기
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* 학생 상세 모달 (좌: 접수내역 / 우: 수능 성적표 원본 미리보기) */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="학생 상세 정보"
        >
          <button
            type="button"
            aria-label="상세 모달 닫기"
            onClick={() => {
              setScoreLightboxOpen(false);
              setSelected(null);
            }}
            className="fixed inset-0 cursor-default bg-[#0a170f]/65 backdrop-blur-[2px]"
          />
          <div className="relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#122918]/30 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#122918] px-5 py-4 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  {selected.student_name} 학생 정시 배치상담 상세 · 성적표 확인
                </h2>
                <p className="text-xs text-emerald-200">
                  {selected.campus === 'gisuk'
                    ? 'SN독학기숙학원'
                    : 'SN고요의숲 대치점'}{' '}
                  · {selected.phone} · 접수{' '}
                  {formatDateTime(selected.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setScoreLightboxOpen(false);
                  setSelected(null);
                }}
                className="rounded border border-white/30 px-2.5 py-1 text-xs font-semibold hover:bg-white/15"
              >
                닫기 ✕
              </button>
            </div>

            <div className="grid flex-1 gap-5 overflow-y-auto p-5 text-sm lg:grid-cols-[1.2fr_1fr]">
              {/* 왼쪽: 접수 내역 전체 */}
              <div className="space-y-5">
                {/* 상태 · 담당 선생님 관리 */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#cfe0d5] bg-[#f4f8f5] p-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#122918]">
                        진행 상태:
                      </span>
                      <select
                        aria-label="진행 상태 변경"
                        value={selected.status}
                        disabled={saving}
                        onChange={e =>
                          updateRow(selected.id, {
                            status: e.target.value as JeongsiStatus,
                          })
                        }
                        className="rounded border border-[#122918] bg-white px-2 py-1.5 text-xs font-semibold"
                      >
                        {(Object.keys(STATUS_LABELS) as JeongsiStatus[]).map(
                          s => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#122918]">
                        담당 선생님:
                      </span>
                      <select
                        aria-label="담당 선생님 변경"
                        value={selected.teacher}
                        disabled={saving}
                        onChange={e =>
                          updateRow(selected.id, {
                            teacher: e.target.value,
                          })
                        }
                        className="rounded border border-[#122918] bg-white px-2 py-1.5 text-xs font-semibold"
                      >
                        {teacherOptions.map(t => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <span className="text-xs text-gray-600">
                    개인정보 동의:{' '}
                    <strong className="text-[#006552]">완료</strong>
                  </span>
                </div>

                {/* 수능 성적표 요약 · 인라인 수정 */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#122918]">
                      수능 성적통지표 입력 내역
                    </h3>
                    {editingScores && scoresDraft ? (
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            setEditingScores(false);
                            setScoresDraft(cloneScores(selected.scores));
                          }}
                          className="rounded border border-gray-300 bg-white px-2.5 py-1 font-semibold text-gray-700 hover:border-gray-500"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            const ok = await updateRow(selected.id, {
                              scores: scoresDraft,
                            });
                            if (ok) setEditingScores(false);
                          }}
                          className="rounded bg-[#122918] px-3 py-1 font-semibold text-white hover:bg-[#1a3d2a] disabled:opacity-50"
                        >
                          {saving ? '저장 중...' : '성적 저장'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setScoresDraft(cloneScores(selected.scores));
                          setEditingScores(true);
                        }}
                        className="rounded border border-[#122918] bg-white px-2.5 py-1 text-xs font-semibold text-[#122918] hover:bg-[#f2f7f4]"
                      >
                        성적 수정
                      </button>
                    )}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-[#9ab3a3] text-center text-xs">
                      <thead>
                        <tr className="bg-[#f2f7f4] font-bold text-[#122918]">
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            영역
                          </th>
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            한국사
                          </th>
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            국어
                          </th>
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            수학
                          </th>
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            영어
                          </th>
                          <th
                            colSpan={2}
                            className="border border-[#9ab3a3] px-1.5 py-1.5"
                          >
                            탐구
                          </th>
                          <th className="border border-[#9ab3a3] px-1.5 py-1.5">
                            제2외국어
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {editingScores && scoresDraft ? (
                          <>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                선택과목
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="국어 선택과목"
                                  value={scoresDraft.korean.subject}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      korean: {
                                        ...scoresDraft.korean,
                                        subject: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1 text-[11px]"
                                >
                                  {KOREAN_SUBJECTS.map(s => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="수학 선택과목"
                                  value={scoresDraft.math.subject}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      math: {
                                        ...scoresDraft.math,
                                        subject: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1 text-[11px]"
                                >
                                  {MATH_SUBJECTS.map(s => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="탐구1 선택과목"
                                  value={scoresDraft.tamgu1.subject}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu1: {
                                        ...scoresDraft.tamgu1,
                                        subject: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1 text-[11px]"
                                >
                                  <optgroup label="과학탐구">
                                    {SCIENCE_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="사회탐구">
                                    {SOCIAL_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="직업탐구">
                                    {VOCATIONAL_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="탐구2 선택과목"
                                  value={scoresDraft.tamgu2.subject}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu2: {
                                        ...scoresDraft.tamgu2,
                                        subject: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1 text-[11px]"
                                >
                                  <optgroup label="과학탐구">
                                    {SCIENCE_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="사회탐구">
                                    {SOCIAL_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="직업탐구">
                                    {VOCATIONAL_TAMGU.map(s => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="제2외국어 선택과목"
                                  value={scoresDraft.secondLang.subject}
                                  onChange={e => {
                                    const nextSubj = e.target.value;
                                    setScoresDraft({
                                      ...scoresDraft,
                                      secondLang: {
                                        subject: nextSubj,
                                        grade:
                                          nextSubj === '미응시'
                                            ? '-'
                                            : scoresDraft.secondLang.grade ===
                                                '-'
                                              ? '1'
                                              : scoresDraft.secondLang.grade,
                                      },
                                    });
                                  }}
                                  className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1 text-[11px]"
                                >
                                  {SECOND_LANG_SUBJECTS.map(s => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                표준점수
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="국어 표준점수"
                                  value={scoresDraft.korean.std}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      korean: {
                                        ...scoresDraft.korean,
                                        std: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="수학 표준점수"
                                  value={scoresDraft.math.std}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      math: {
                                        ...scoresDraft.math,
                                        std: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="탐구1 표준점수"
                                  value={scoresDraft.tamgu1.std}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu1: {
                                        ...scoresDraft.tamgu1,
                                        std: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="탐구2 표준점수"
                                  value={scoresDraft.tamgu2.std}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu2: {
                                        ...scoresDraft.tamgu2,
                                        std: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                            </tr>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                백분위
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="국어 백분위"
                                  value={scoresDraft.korean.pct}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      korean: {
                                        ...scoresDraft.korean,
                                        pct: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="수학 백분위"
                                  value={scoresDraft.math.pct}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      math: {
                                        ...scoresDraft.math,
                                        pct: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="탐구1 백분위"
                                  value={scoresDraft.tamgu1.pct}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu1: {
                                        ...scoresDraft.tamgu1,
                                        pct: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <input
                                  type="number"
                                  aria-label="탐구2 백분위"
                                  value={scoresDraft.tamgu2.pct}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu2: {
                                        ...scoresDraft.tamgu2,
                                        pct: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-14 rounded border border-[#c8d9ce] px-1 py-1 text-center tabular-nums text-xs"
                                />
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                            </tr>
                            <tr className="font-bold">
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                등급
                              </th>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="한국사 등급"
                                  value={scoresDraft.historyGrade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      historyGrade: e.target.value,
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="국어 등급"
                                  value={scoresDraft.korean.grade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      korean: {
                                        ...scoresDraft.korean,
                                        grade: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="수학 등급"
                                  value={scoresDraft.math.grade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      math: {
                                        ...scoresDraft.math,
                                        grade: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="영어 등급"
                                  value={scoresDraft.englishGrade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      englishGrade: e.target.value,
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="탐구1 등급"
                                  value={scoresDraft.tamgu1.grade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu1: {
                                        ...scoresDraft.tamgu1,
                                        grade: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="탐구2 등급"
                                  value={scoresDraft.tamgu2.grade}
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      tamgu2: {
                                        ...scoresDraft.tamgu2,
                                        grade: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs"
                                >
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="border border-[#9ab3a3] p-1">
                                <select
                                  aria-label="제2외국어 등급"
                                  value={scoresDraft.secondLang.grade}
                                  disabled={
                                    scoresDraft.secondLang.subject === '미응시'
                                  }
                                  onChange={e =>
                                    setScoresDraft({
                                      ...scoresDraft,
                                      secondLang: {
                                        ...scoresDraft.secondLang,
                                        grade: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-12 rounded border border-[#c8d9ce] bg-white px-1 py-1 text-center text-xs disabled:bg-gray-100"
                                >
                                  <option value="-">-</option>
                                  {GRADE_NUMS.map(g => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          </>
                        ) : (
                          <>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                선택과목
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.korean?.subject}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.math?.subject}
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.tamgu1?.subject}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.tamgu2?.subject}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.secondLang?.subject ??
                                  '미응시'}
                              </td>
                            </tr>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                표준점수
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.korean?.std}
                              </td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.math?.std}
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.tamgu1?.std}
                              </td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.tamgu2?.std}
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                            </tr>
                            <tr>
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                백분위
                              </th>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.korean?.pct}
                              </td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.math?.pct}
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.tamgu1?.pct}
                              </td>
                              <td className="border border-[#9ab3a3] tabular-nums">
                                {selected.scores?.tamgu2?.pct}
                              </td>
                              <td className="border border-[#9ab3a3]">-</td>
                            </tr>
                            <tr className="font-bold">
                              <th className="border border-[#9ab3a3] bg-[#f7faf8] py-1.5">
                                등급
                              </th>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.historyGrade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.korean?.grade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.math?.grade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.englishGrade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.tamgu1?.grade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.tamgu2?.grade}
                              </td>
                              <td className="border border-[#9ab3a3]">
                                {selected.scores?.secondLang?.grade ?? '-'}
                              </td>
                            </tr>
                          </>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 상담 정보 & 지원 예정 대학 */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#e2ebe5] p-3.5 text-xs leading-6">
                    <p className="font-bold text-[#122918]">상담 예약 정보</p>
                    <p>· 희망 선생님: {selected.teacher}</p>
                    <p>· 상담 유형: {selected.consult_method}</p>
                    <p>
                      · 희망 일정: {selected.consult_date}{' '}
                      {selected.consult_time}
                    </p>
                    <p>
                      · 성향: {selected.tendency1} / {selected.tendency2} /
                      교차지원 {selected.cross_apply}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#e2ebe5] p-3.5 text-xs leading-6">
                    <p className="font-bold text-[#122918]">
                      가·나·다군 지원 예정
                    </p>
                    <p>
                      · 가군: {(selected.ga_choices ?? []).join(' / ') || '-'}
                    </p>
                    <p>
                      · 나군: {(selected.na_choices ?? []).join(' / ') || '-'}
                    </p>
                    <p>
                      · 다군: {(selected.da_choices ?? []).join(' / ') || '-'}
                    </p>
                  </div>
                </div>

                {/* 정시 프로그램 계정 + 원클릭 폐기 */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e2ebe5] p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-[#122918]">
                      정시 프로그램: {selected.program_name}
                    </p>
                    <p className="mt-0.5 text-gray-700">
                      계정(ID/PW):{' '}
                      {selected.program_account ? (
                        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono">
                          {selected.program_account}
                        </code>
                      ) : selected.program_account_purged_at ? (
                        <span className="text-emerald-700">
                          폐기 완료 (
                          {formatDateTime(selected.program_account_purged_at)})
                        </span>
                      ) : (
                        '(미기재)'
                      )}
                    </p>
                  </div>
                  {selected.program_account && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        if (
                          confirm(
                            '학생의 정시 프로그램 ID/PW를 DB에서 영구 삭제(폐기)할까요?'
                          )
                        ) {
                          updateRow(selected.id, { purgeProgramAccount: true });
                        }
                      }}
                      className="rounded border border-red-300 bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
                    >
                      ID/PW 즉시 폐기
                    </button>
                  )}
                </div>

                {selected.memo && (
                  <div className="rounded-lg border border-[#e2ebe5] p-3.5 text-xs leading-6">
                    <p className="font-bold text-[#122918]">
                      학생 문의·요청사항
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-gray-700">
                      {selected.memo}
                    </p>
                  </div>
                )}

                {/* 관리자 메모 */}
                <div className="space-y-2">
                  <label
                    htmlFor="admin-note-textarea"
                    className="block text-xs font-bold text-[#122918]"
                  >
                    선생님 / 관리자 메모
                  </label>
                  <textarea
                    id="admin-note-textarea"
                    rows={2}
                    value={noteDraft}
                    onChange={e => setNoteDraft(e.target.value)}
                    placeholder="확정 상담 시각, 연락 이력, 특이사항 등을 기록하세요"
                    className="w-full rounded-md border border-[#c8d9ce] p-2.5 text-xs focus:border-[#122918] focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        updateRow(selected.id, { adminNote: noteDraft })
                      }
                      className="rounded-md bg-[#122918] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1a3d2a]"
                    >
                      메모 저장
                    </button>
                  </div>
                </div>
              </div>

              {/* 오른쪽: 수능 성적표 원본 미리보기 */}
              <div className="flex flex-col rounded-xl border border-[#cfe0d5] bg-[#f7faf8] p-3.5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#122918]">
                      수능 성적표 원본
                    </h3>
                    <p className="truncate text-xs text-gray-500">
                      {selected.score_file_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setScoreLightboxOpen(true)}
                      className="rounded bg-[#122918] px-2.5 py-1.5 font-semibold text-white hover:bg-[#1a3d2a]"
                    >
                      크게 보기
                    </button>
                    <a
                      href={`/api/admin/jeongsi-2027/${selected.id}/file`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-[#c8d9ce] bg-white px-2.5 py-1.5 font-semibold text-[#122918] hover:border-[#122918]"
                    >
                      새 탭
                    </a>
                    <a
                      href={`/api/admin/jeongsi-2027/${selected.id}/file?download=1`}
                      className="rounded border border-[#c8d9ce] bg-white px-2.5 py-1.5 font-semibold text-[#122918] hover:border-[#122918]"
                    >
                      다운로드
                    </a>
                  </div>
                </div>

                <div className="flex min-h-[380px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-[#d6e2da] bg-white">
                  {selected.score_file_mime === 'application/pdf' ||
                  selected.score_file_name.toLowerCase().endsWith('.pdf') ? (
                    <iframe
                      title={`${selected.student_name} 수능 성적표 PDF`}
                      src={`/api/admin/jeongsi-2027/${selected.id}/file`}
                      className="h-[520px] w-full"
                    />
                  ) : imgLoadError ? (
                    <div className="p-6 text-center text-xs text-gray-600">
                      <p className="font-semibold text-gray-800">
                        브라우저에서 바로 미리보기할 수 없는 파일 형식입니다.
                      </p>
                      <p className="mt-1 text-gray-500">
                        (예: 아이폰 HEIC 이미지 등) 아래 버튼으로 열어보거나
                        다운로드해 주세요.
                      </p>
                      <div className="mt-3 flex justify-center gap-2">
                        <a
                          href={`/api/admin/jeongsi-2027/${selected.id}/file`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded border border-[#122918] px-3 py-1.5 font-semibold text-[#122918]"
                        >
                          새 탭에서 열기
                        </a>
                        <a
                          href={`/api/admin/jeongsi-2027/${selected.id}/file?download=1`}
                          className="rounded bg-[#122918] px-3 py-1.5 font-semibold text-white"
                        >
                          다운로드
                        </a>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setScoreLightboxOpen(true)}
                      className="w-full cursor-zoom-in p-2"
                      aria-label="수능 성적표 원본 크게 보기"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/admin/jeongsi-2027/${selected.id}/file`}
                        alt={`${selected.student_name} 수능 성적표 원본`}
                        onError={() => setImgLoadError(true)}
                        className="max-h-[540px] w-full object-contain"
                      />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-center text-[11px] text-gray-500">
                  ※ 이미지를 클릭하거나 [크게 보기]를 누르면 전체 화면 모달로
                  확대할 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 성적표 원본 전체 확대 모달 */}
      {selected && scoreLightboxOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="수능 성적표 원본 확대"
        >
          <button
            type="button"
            aria-label="확대 모달 닫기"
            onClick={() => setScoreLightboxOpen(false)}
            className="fixed inset-0 cursor-default bg-black/80"
          />
          <div className="relative z-10 flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#122918] px-5 py-3 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  {selected.student_name} 학생 수능 성적표 원본 —{' '}
                  {selected.score_file_name}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <a
                  href={`/api/admin/jeongsi-2027/${selected.id}/file?download=1`}
                  className="rounded border border-white/30 px-2.5 py-1 font-semibold hover:bg-white/15"
                >
                  다운로드
                </a>
                <button
                  type="button"
                  onClick={() => setScoreLightboxOpen(false)}
                  className="rounded border border-white/30 px-2.5 py-1 font-semibold hover:bg-white/15"
                >
                  닫기 ✕
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-gray-900 p-3">
              {selected.score_file_mime === 'application/pdf' ||
              selected.score_file_name.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  title={`${selected.student_name} 수능 성적표 PDF 확대`}
                  src={`/api/admin/jeongsi-2027/${selected.id}/file`}
                  className="h-full w-full rounded bg-white"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={`/api/admin/jeongsi-2027/${selected.id}/file`}
                  alt={`${selected.student_name} 수능 성적표 원본 확대`}
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
