import { getPosts } from '@/data/posts';
import { withLatestUpdate } from '@/lib/post-updates';

// 날짜와 편성은 한국 시간 기준. 편성에 등록된 글도 공개 상태를 확인한다.
const exam = {
  label: '2027학년도 수능',
  until: '2027-11-01T00:00:00+09:00',
  links: [
    { id: '2027-suneung-korean-solution', label: '국어 해설' },
    { id: '2027-suneung-math-solution', label: '수학 해설' },
  ],
};

const experiments = [
  {
    slug: 'c1-08-quad-ineq',
    section: 'free-kick',
    image: '/images/problems/free-kick-home.jpg',
    topic: '이차부등식',
    question: ['얼마나 높이 차야', '수비벽을 넘고 골이 될까?'],
    hint: '슛 높이를 바꿔 두 부등식의 공통 구간을 찾아보세요.',
    action: '프리킥 도전하기',
  },
  {
    slug: 'c2-03-circle',
    section: 'gps',
    image: '/images/problems/gps-2.webp',
    topic: '원의 교점',
    question: ['위성이 두 대일 때', '후보지가 두 곳인 이유는?'],
    hint: '한반도 위에 그려진 두 원의 교점을 찾아보세요.',
    action: '내 위치 찾기',
  },
  {
    slug: 'c1-10-matrix',
    section: 'self-attention',
    image: null,
    topic: '행렬',
    question: ['AI가 읽은 ‘배’는', '과일일까, 탈것일까?'],
    hint: '과수원과 항구에서 단어의 가중치를 비교해 보세요.',
    action: '문장 바꿔보기',
  },
  {
    slug: 'c1-03-complex',
    section: 'knight',
    image: '/images/problems/knight-home.jpg',
    topic: '복소수',
    question: ['i를 네 번 곱하면', '기사는 어디로 갈까?'],
    hint: '90°씩 회전할 때마다 좌표가 어떻게 변하는지 보세요.',
    action: '기사 회전시키기',
  },
];

export type HomeExperiment = (typeof experiments)[number];

const weeklyStories = [
  [
    {
      id: 'guunmong',
      label: 'SN Originals · 고전소설',
      title: '꿈에서 모든 걸 이룬 성진은 왜 다시 깨어났을까?',
      detail: '김만중 「구운몽」',
    },
    {
      id: 'academy-market-index-2026',
      label: 'SN DataLAB · 지도',
      title: '학생 수와 학원 좌석으로 본 전국 8대 학원가',
      detail: '지도에서 비교하기',
    },
  ],
  [
    {
      id: 'myeonangjeongga-2027',
      label: 'SN Originals · 고전시가',
      title: '고개를 들고 내릴 때마다 풍경이 바뀐다면?',
      detail: '송순 「면앙정가」',
    },
    {
      id: 'how-ai-makes-suneung-problems',
      label: 'AI 출제 노트 · 칼럼',
      title: 'AI가 만든 수능형 문제는 누가 검토할까?',
      detail: '초안부터 최종 검증까지',
    },
  ],
];

export function homeContent(page: number, now = Date.now()) {
  const posts = getPosts().sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date)
  );
  const byId = new Map(posts.map(post => [post.id, post]));
  const examLinks =
    now < Date.parse(exam.until)
      ? exam.links.flatMap(link => {
          const post = byId.get(link.id);
          return post ? [{ post, label: link.label }] : [];
        })
      : [];
  const week = Math.max(
    0,
    Math.floor((now - Date.parse('2026-12-13T00:00:00+09:00')) / (7 * 86400000))
  );
  const stories = weeklyStories[week % weeklyStories.length].flatMap(story => {
    const post = byId.get(story.id);
    return post?.thumbnail ? [{ ...story, post, image: post.thumbnail }] : [];
  });

  // 모든 페이지에서 같은 목록을 나눈다. 첫 페이지에서만 빼면 경계의 글이 중복된다.
  const featured = [...examLinks, ...stories].map(item => item.post);
  const pinned = new Set(featured.map(post => post.id));
  const archive = posts.filter(post => !pinned.has(post.id));
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(archive.length / pageSize));
  const currentPage =
    Number.isInteger(page) && page > 0 ? Math.min(page, totalPages) : 1;
  const offset = (currentPage - 1) * pageSize;
  const latest = archive.slice(offset, offset + pageSize).map(withLatestUpdate);
  return {
    experiment: experiments[week % experiments.length],
    examLabel: exam.label,
    examLinks,
    stories,
    currentPage,
    totalPages,
    latest,
    visible: currentPage === 1 ? [...featured, ...latest] : latest,
  };
}
