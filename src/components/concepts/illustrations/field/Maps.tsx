import { useState, type ReactNode } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Pin,
  Arrow,
  Range,
  Toggle,
  accent,
  sea,
  ink,
  paper,
  css,
  seq,
  type Source,
} from './kit';
import countries from './world.json';

import { dayLabel, overshoot } from './models';
const mapSource: Source = [
  'Natural Earth',
  'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/',
];
type Country = (typeof countries)[number];
function World({
  children,
  color,
  select,
}: {
  children?: ReactNode;
  color?: (c: Country) => string;
  select?: (id: string) => void;
}) {
  return (
    <Scene label="세계지도와 선택한 지역의 분포" h={216} bg="#e2edef">
      {seq(5).map(i => (
        <path
          key={i}
          d={'M0 ' + (39 + 39 * i) + 'h480'}
          stroke="#cddede"
          strokeDasharray="3 4"
        />
      ))}
      {countries.map(c => (
        <path
          key={c.id}
          d={c.d}
          stroke={paper}
          strokeWidth={0.5}
          fill={color?.(c) ?? '#b4c5be'}
          onClick={select ? () => select(c.id) : undefined}
          style={{ cursor: select ? 'pointer' : undefined }}
        >
          <title>{c.name}</title>
        </path>
      ))}
      {children}
    </Scene>
  );
}
export function Happiness() {
  const [i, set] = useState(1),
    [id, choose] = useState('KOR');
  const country = countries.find(c => c.id === id)!;
  const scale = i ? [4, 5, 6, 7] : [5000, 15000, 35000, 65000];
  const shades = ['#f4e5cc', '#edd0a2', '#e89c63', '#cf612e', '#8f2f19'];
  function fill(c: Country) {
    const v = i ? c.happy : c.gdp;
    return v ? shades[scale.filter(x => v >= x).length] : '#acbabc';
  }
  return (
    <Frame
      title="소득이 높은 곳에서 삶의 만족도도 높을까?"
      kind="세계 통계 · 2023"
      source={[
        mapSource,
        [
          'OWID · GDP',
          'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
        ],
        [
          'OWID · WHR',
          'https://ourworldindata.org/grapher/happiness-cantril-ladder',
        ],
      ]}
      note={
        <>
          GDP는 2021년 물가·구매력 기준, 삶의 만족도는 2021~23년 자기평가
          평균이에요. 회색은 자료 없음. 한 시점의 국가 비교만으로 소득과 행복의
          장기 관계인 이스털린 역설을 검증할 수는 없어요. 부탄 GNH와 OECD 삶의
          질 지표는 여러 생활 조건을 함께 봐요.
        </>
      }
    >
      <Pick
        label="색 기준"
        items={['1인당 GDP', '삶의 만족도']}
        i={i}
        on={set}
      />
      <World select={choose} color={fill}>
        {shades.map((s, j) => (
          <g key={s}>
            <rect fill={s} x={10 + j * 93} y={182} width={91} height={7} />
            <T x={54 + j * 93} y={207} size={14}>
              {(j ? scale[j - 1] : 0).toLocaleString('ko-KR')}+
            </T>
          </g>
        ))}
      </World>
      <div className={css.row}>
        <select
          aria-label="나라 선택"
          value={id}
          onChange={e => choose(e.target.value)}
        >
          {[...countries]
            .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
            .map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
        <b>
          {country.gdp
            ? country.gdp.toLocaleString('ko-KR') + ' 국제달러'
            : '소득 자료 없음'}{' '}
          ·{' '}
          {country.happy
            ? country.happy.toFixed(2) + ' / 10점'
            : '만족도 자료 없음'}
        </b>
      </div>
    </Frame>
  );
}
export function Fusion() {
  const [f, set] = useState([true, true, true]);
  const names = ['한복·탈춤·장단', '힙합·아프리카 비트', '확산 거점'];
  return (
    <Frame
      kind="문화 경로 · 예시"
      title="서울에서 만난 전통과 해외 음악"
      source={[mapSource]}
      note={
        <>
          {f[0] && f[1]
            ? '전통 의상·춤과 해외 음악의 리듬이 한 무대에서 새로운 표현으로 섞여요.'
            : '첫 두 층을 함께 켜서 한국에서 무엇이 만나는지 보세요.'}{' '}
          {f[2] && '도착지에서는 번안·커버 댄스 등으로 다시 해석돼요.'} 화살표는
          경로 예시이며 유통량과 무관해요.
        </>
      }
    >
      <World>
        {f[1] && (
          <>
            <Arrow d="M147 63 Q265 -22 400 66" dash color={ink} />
            <Pin x={144} y={64} label="뉴욕" dy={22} />
            <Arrow d="M272 155 Q302 49 398 68" dash color={ink} />
            <Pin x={272} y={155} label="남아공" dy={20} />
          </>
        )}
        {f[2] && (
          <>
            <Arrow d="M402 74 Q328 132 188 144" />
            <Arrow d="M401 69 Q322 13 241 50" />
            <Arrow d="M404 76 Q407 100 375 101" />
            <Arrow d="M401 67 Q239 4 82 72" />
            <Pin x={81} y={73} label="LA" dy={22} />
            <Pin x={186} y={145} label="상파울루" dy={22} />
            <Pin x={240} y={50} label="런던" dy={22} />
            <Pin x={374} y={101} label="방콕" dy={22} />
          </>
        )}
        {f[0] && (
          <circle
            cx={406}
            cy={69}
            r="13"
            fill="none"
            stroke={accent}
            strokeWidth="3"
          />
        )}
        <Pin x={406} y={69} label="서울" dy={-18} />
        <T x={240} y={202} size={15}>
          ┄┄ 유입　　 ◎ 지역 요소　　 ━ 확산
        </T>
      </World>
      <div className={css.row}>
        {names.map((n, k) => (
          <Toggle
            key={n}
            label={n}
            value={f[k]}
            on={b => set(f.map((v, j) => (k === j ? b : v)))}
          />
        ))}
      </div>
    </Frame>
  );
}
export function Exchange() {
  const [i, set] = useState(0);
  const [show, toggle] = useState(true);
  return (
    <Frame
      title="문화의 흐름을 거꾸로 따라가면"
      kind="세계화 · 경로 예시"
      source={[mapSource]}
      note={
        <>
          {' '}
          {i
            ? '해외에서 들어온 식재료와 조리법이 한국의 양념·발효 방식과 만나 새로운 메뉴가 돼요.'
            : '해외 대중음악이 한국어 가사·군무와 결합한 뒤 해외 팬의 커버 영상으로 다시 해석돼요.'}{' '}
          서로 주고받아도 플랫폼과 자본에 따라 유통의 힘은 달라요. 선은 교역량을
          나타내지 않아요.
        </>
      }
    >
      <Pick label="소재" items={['대중음악', '한식']} i={i} on={set} />
      <World>
        {i ? (
          <>
            <Arrow d="M114 91 Q235 -23 399 64" dash color={ink} />
            <Pin x={111} y={91} label="아메리카 · 고추" dy={24} />
            {show && (
              <>
                <Arrow d="M400 75 Q332 115 243 63" />
                <Pin x={241} y={62} label="유럽 · 김치" dy={-11} />
              </>
            )}
          </>
        ) : (
          <>
            <Arrow d="M143 64Q263 -10 398 66" dash color={ink} />
            <Pin x={144} y={64} label="미국 · 팝" dy={23} />
            {show && (
              <>
                <Arrow d="M405 78 Q313 191 190 148" />
                <Pin x={187} y={147} label="브라질 · 커버 댄스" dy={23} />
              </>
            )}
          </>
        )}
        <Pin x={406} y={69} label="한국" />
        <T x={242} y={203} size={15}>
          점선 · 유입　　 실선 · 재해석 후 확산
        </T>
      </World>
      <div className={css.row}>
        <Toggle label="재확산 경로" value={show} on={toggle} />
      </div>
    </Frame>
  );
}
export function Regions() {
  const [i, set] = useState(0);
  const regions: [string, number, number, string][] = [
    [
      '동아시아',
      399,
      72,
      '벼농사 지역의 쌀과 발효 음식은 계절과 저장 방식에 연결돼요.',
    ],
    [
      '이슬람권',
      298,
      86,
      '라마단에 해가 진 뒤 함께 먹는 이프타르는 종교와 공동체의 맥락에서 읽어요.',
    ],
    [
      '유럽',
      251,
      53,
      '지중해 연안의 올리브 식문화에는 여름이 건조한 기후가 담겨요.',
    ],
    [
      '아프리카',
      238,
      115,
      '사헬 지역의 기장 요리는 적은 강수량에 적응한 농업과 연결돼요.',
    ],
    [
      '아메리카',
      116,
      90,
      '멕시코의 옥수수 식문화는 원주민 농경의 오랜 역사와 이어져요.',
    ],
    [
      '오세아니아',
      429,
      153,
      '태평양 여러 섬에서 공동으로 음식을 익히는 땅가마는 의례의 일부예요.',
    ],
  ];
  return (
    <Frame
      kind="문화 상대주의"
      title="다른 식탁을 읽는 여섯 가지 맥락"
      source={[mapSource]}
      note={
        <>
          <strong>{regions[i][0]}</strong> {regions[i][3]} 표시는 사례 위치예요.
          문화권은 서로 겹치고 한 지역 안에서도 다양한 삶이 공존해요.
        </>
      }
    >
      <World>
        {regions.map(([label, x, y], j) => (
          <g key={label}>
            <circle
              cx={x}
              cy={y}
              r={i === j ? 34 : 20}
              fill={i === j ? accent : sea}
              opacity={i === j ? 0.32 : 0.13}
            />
            <Pin
              x={x}
              y={y}
              label={label}
              active={i === j}
              dy={j === 3 || j === 5 ? 22 : -12}
            />
          </g>
        ))}
      </World>
      <Pick label="사례" items={regions.map(r => r[0])} i={i} on={set} />
    </Frame>
  );
}
const dates: [string, string, number, number, number][] = [
  ['세계', '', 205, 0, 0],
  ['한국', 'KOR', 99, 406, 69],
  ['미국', 'USA', 72, 113, 66],
  ['인도네시아', 'IDN', 322, 389, 120],
];
export function EarthDay() {
  const [i, set] = useState(0),
    [foot, F] = useState(365 / 205),
    [cap, C] = useState(1);
  const day = overshoot(cap, foot);
  function preset(v: number) {
    set(v);
    F(365 / dates[v][2]);
    C(1);
  }
  return (
    <Frame
      kind="2025 발표값과 가정 실험"
      title="모두가 이 나라처럼 소비한다면?"
      source={[
        mapSource,
        [
          'GFN · 국가별 초과일',
          'https://overshoot.footprintnetwork.org/content/uploads/2024/12/GFN-Country-Overshoot-Day-2025_Final.pdf',
        ],
        [
          '세계 초과일',
          'https://overshoot.footprintnetwork.org/2025-calculation/',
        ],
      ]}
      note={
        <>
          365 × 생태용량 ÷ 생태발자국을 반올림한 예시예요. 세계 생태용량을 1로
          두고 발표일에서 비율을 역산했어요. 국가별 날짜는 전 인류가 해당
          국민처럼 소비한 경우예요.
        </>
      }
    >
      <World
        select={id => {
          const j = dates.findIndex(d => d[1] === id);
          if (j > 0) preset(j);
        }}
        color={c => (c.id === dates[i]?.[1] ? accent : '#c6cbbf')}
      >
        {dates.slice(1).map(([name, id, n, x, y], k) => (
          <g
            key={id}
            style={{ cursor: 'pointer' }}
            onClick={() => preset(k + 1)}
          >
            <Pin
              label={name + ' ' + dayLabel(n)}
              active={i === k + 1}
              x={x}
              y={y}
              dy={k === 2 ? 24 : -12}
            />
          </g>
        ))}
        <T x={240} y={201}>
          세계 {dayLabel(205)}　·　선택한 조건 {dayLabel(day)}
        </T>
      </World>
      <Pick label="발표값" items={dates.map(d => d[0])} i={i} on={preset} />
      <Scene h={135} label="1월에서 12월까지, 초과일 이후를 붉게 표시한 달력">
        {seq(365).map(k => (
          <rect
            key={k}
            x={14 + Math.floor(k / 7) * 8.55}
            y={46 + (k % 7) * 6.5}
            width={7.3}
            height={5.5}
            fill={k >= day ? accent : sea}
          />
        ))}
        {dates.map(([name, id, n], j) => {
          const x = 14 + Math.floor((n - 1) / 7) * 8.55;
          return (
            <g key={id}>
              <T
                x={x}
                y={j === 1 ? 36 : 18}
                c={i === j ? accent : ink}
                size={14}
              >
                {name}
              </T>
              <path
                d={'M' + x + ' ' + (j === 1 ? 38 : 20) + 'V46'}
                stroke={ink}
              />
            </g>
          );
        })}
        {seq(12).map(k => (
          <T key={k} x={28 + k * 38} y={116} size={14}>
            {k + 1}월
          </T>
        ))}
      </Scene>
      <Range
        label="생태발자국"
        v={foot}
        min={0.5}
        max={6}
        step={0.01}
        read={foot.toFixed(2)}
        on={v => {
          F(v);
          set(-1);
        }}
      />
      <Range
        label="생태용량"
        v={cap}
        min={0.5}
        max={2}
        step={0.01}
        read={cap.toFixed(2)}
        on={v => {
          C(v);
          set(-1);
        }}
      />
    </Frame>
  );
}
