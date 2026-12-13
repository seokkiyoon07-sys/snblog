import { useState, useRef } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Range,
  Toggle,
  useTime,
  asset,
  accent,
  sea,
  ink,
  paper,
  css,
  seq,
} from './kit';
import carbon from './carbon.json';
import { Feather, Hammer } from 'lucide-react';
export function Apollo() {
  const video = useRef<HTMLVideoElement>(null);
  const [air, A] = useState(0);
  const { p, seek, controls } = useTime(2650);
  const t = 2 * p,
    g = air === 1 ? 9.81 : 1.62;
  const drop = (k: number) =>
    Math.min(
      1,
      (k === 0 ? (g * t * t) / 2 : (g / k) * (t - (1 - Math.exp(-k * t)) / k)) /
        1.6
    );
  return (
    <Frame
      kind="NASA · 1971"
      title="달 표면에서 두 물체가 닿는 순간"
      source={[
        [
          'NASA · Apollo 15',
          'https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/',
        ],
      ]}
      note="위는 NASA 원본 중 11초 발췌 영상이에요. 아래 모형에서는 같은 높이에서 놓아요. 지구에서 공기만 빼면 중력은 그대로인데 두 물체가 함께 도착해요."
    >
      <video
        controls
        playsInline
        preload="metadata"
        muted
        ref={video}
        aria-label="아폴로 15호 무음 발췌 영상. 우주인이 망치와 깃털을 동시에 놓자 함께 달 표면에 닿는다."
        src={asset + 'apollo.mp4'}
        poster={asset + 'apollo.jpg'}
      />
      <div className={css.row}>
        <b>영상에서 찾기</b>
        {['놓기 직전', '착지 무렵'].map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              const v = video.current;
              if (!v) return;
              v.pause();
              v.currentTime = i ? 6.25 : 4.35;
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Pick
        label="모형"
        items={['달 · 진공', '지구 · 공기', '지구 · 진공']}
        i={air}
        on={v => {
          A(v);
          seek(0);
        }}
      />
      <Scene
        h={207}
        bg={air ? '#dcebef' : '#1b2534'}
        label="높이 1.6 m에서 망치와 깃털의 동시 낙하"
      >
        <path d="M0 172Q65 165 111 172H480V207H0" fill="#ada89b" />
        {[Hammer, Feather].map((Icon, i) => (
          <g key={i}>
            <path
              d={'M' + (153 + 181 * i) + ' 45v124'}
              stroke="#849293"
              strokeDasharray="3 4"
            />
            <Icon
              x={133 + i * 181}
              y={20 + 111 * drop(air === 1 ? (i ? 7 : 0.03) : 0)}
              width={40}
              height={40}
              stroke={air ? ink : paper}
            />
            <T x={153 + 181 * i} y={195}>
              {i ? '깃털' : '망치'}
            </T>
          </g>
        ))}
        <T x={48} y={30} c={air ? ink : paper}>
          {t.toFixed(2)}초
        </T>
      </Scene>
      {controls}
    </Frame>
  );
}
export function DNA() {
  const [cross, C] = useState(true),
    [layers, L] = useState(false);
  return (
    <Frame
      title="사진 51번에 숨은 반복 간격"
      kind="프랭클린 · 고슬링, 1952"
      source={[
        [
          'King’s College London Archives · Photograph 51',
          'https://www.kcl.ac.uk/the-story-behind-photograph-51',
        ],
      ]}
      note="X자 배열은 나선 구조의 단서예요. 층선 간격을 회절 조건으로 환산하면 한 바퀴가 약 34 Å이에요. 사진 위 거리는 실제 분자 길이와 직접 같지 않아요."
    >
      <Scene
        h={300}
        label="실제 X선 회절 무늬 위의 교차 가이드와 DNA 나선 대응"
      >
        <image href={asset + 'photo51.webp'} width={300} height={300} />
        {cross && (
          <path
            d="M102 94L198 206M102 206L198 94"
            stroke="#bd431a"
            strokeDasharray="5 3"
            fill="none"
            strokeWidth="2"
          />
        )}
        {layers &&
          seq(7).map(j => (
            <path
              key={j}
              d={'M65 ' + (150 + (j - 3) * 10.65) + 'h170'}
              stroke={sea}
              strokeWidth="1.5"
            />
          ))}
        {seq(23).map(k => (
          <line
            key={k}
            x1={372 + 35 * Math.sin((k * Math.PI) / 5)}
            x2={372 - 35 * Math.sin((k * Math.PI) / 5)}
            y1={39 + k * 10}
            y2={39 + k * 10}
            stroke="#aaa497"
            strokeWidth={3}
          />
        ))}
        {[-1, 1].map(sign => (
          <polyline
            key={sign}
            points={seq(111)
              .map(k =>
                [372 + 35 * sign * Math.sin((k * Math.PI) / 25), 39 + 2 * k]
                  .map(n => n.toFixed(2))
                  .join(',')
              )
              .join(' ')}
            fill="none"
            stroke={sign > 0 ? accent : sea}
            strokeWidth={5}
          />
        ))}
        {layers && (
          <>
            <path
              d="M416 64H432V164H416"
              stroke={ink}
              strokeWidth={2}
              fill="none"
            />
            <T x={453} y={118} size={14}>
              34 Å
            </T>
          </>
        )}
        <T x={384} y={285}>
          이중 나선 모형
        </T>
      </Scene>
      <div className={css.row}>
        <Toggle label="X자" value={cross} on={C} />
        <Toggle label="층선과 34 Å" value={layers} on={L} />
        <a href={asset + 'photo51.webp'} target="_blank" rel="noreferrer">
          사진 확대
        </a>
      </div>
    </Frame>
  );
}
export function Finches() {
  const [i, set] = useState(0);
  const mark = [
    [73, 76, 60, 48],
    [46, 178, 29, 16],
  ][i];
  return (
    <Frame
      kind="1845년 삽화"
      title="같은 섬 무리, 다른 모양의 부리"
      source={[
        [
          'Darwin · Journal of Researches',
          'https://commons.wikimedia.org/wiki/File:Darwin%27s_finches_by_Gould.jpg',
        ],
      ]}
      note="1831~36년 비글호 항해 → 1837년 굴드의 분류 → 1845년 삽화 → 1859년 《종의 기원》. 부리만 보고 먹이를 단정할 수는 없어요."
    >
      <Scene h={260} label="핀치 네 종의 역사 삽화에서 부리 형태 확대">
        <image href={asset + 'finches.webp'} width={340} height={257} />
        <ellipse
          cx={mark[0]}
          cy={mark[1]}
          rx={mark[2]}
          ry={mark[3]}
          stroke={accent}
          strokeWidth={3}
          fill="#be471818"
        />
        <T x={410} y={95} c={accent} size={22}>
          {i ? '작고 얕은' : '굵고 깊은'}
        </T>
        <T x={410} y={124}>
          부리
        </T>
        <T x={410} y={171} size={15}>
          {i ? '작은 씨앗' : '단단한 씨앗'}
        </T>
        <T x={410} y={194} size={15}>
          섭취에 유리
        </T>
      </Scene>
      <Pick label="살펴볼 부리" i={i} on={set} items={['1번', '3번']} />
    </Frame>
  );
}
export function Carbon() {
  const [yr, Y] = useState(2025);
  const offset = (yr - 1958) * 12 - 2;
  const year = carbon.slice(offset, offset + 12),
    low = Math.floor(Math.min(...year)) - 1;
  const path = (
    data: number[],
    min: number,
    range: number,
    y: number,
    height: number
  ) =>
    data
      .map((v, k) =>
        [
          (76 + (k * 377) / (data.length - 1)).toFixed(2),
          (y - ((v - min) * height) / range).toFixed(2),
        ].join(',')
      )
      .join(' ');
  return (
    <Frame
      title="한 해의 톱니와 67년의 기울기"
      kind="마우나로아 · 월평균 CO₂"
      source={[
        ['NOAA GML · Scripps', 'https://gml.noaa.gov/ccgg/trends/data.html'],
      ]}
      note={
        <>
          {yr}년 월평균은{' '}
          <strong>
            {Math.min(...year)}~{Math.max(...year)} ppm
          </strong>
          이에요. 북반구 식생의 계절 주기와 장기 상승을 구분해 보세요. 2022년
          말~2023년에는 분화로 마우나케아 관측이 일부 포함돼요.
        </>
      }
    >
      <Scene
        h={335}
        label="1958년 3월부터 2025년 12월까지의 월평균과 선택한 연도 확대"
      >
        {[320, 370, 420].map(v => (
          <g key={v}>
            <T x={45} y={151 - (v - 310) * 1.08}>
              {v}
            </T>
            <path
              d={'M76 ' + (145 - (v - 310) * 1.08) + 'H453'}
              stroke="#ccc9bd"
            />
          </g>
        ))}
        <T x={100} y={21} size={14}>
          ppm
        </T>
        <polyline
          points={path(carbon, 310, 125, 145, 135)}
          fill="none"
          stroke={sea}
          strokeWidth="1.8"
        />
        <rect
          x={76 + (377 * offset) / 813}
          y={12}
          width={6}
          height={136}
          fill={accent}
          opacity=".6"
        />
        <T x={84} y={170}>
          1958
        </T>
        <T x={437} y={170}>
          2025
        </T>
        <T x={235} y={191} c={accent}>
          {yr}년 확대 · ppm
        </T>
        <path d="M76 207H453M76 301H453" stroke="#cbc6b4" />
        <T x={42} y={213}>
          {low + 12}
        </T>
        <T x={42} y={306}>
          {low}
        </T>
        <polyline
          points={path(year, low, 12, 301, 94)}
          stroke={accent}
          fill="none"
          strokeWidth="3"
        />
        {year.map((v, k) => (
          <circle
            key={k}
            cx={76 + (377 * k) / 11}
            cy={301 - ((v - low) * 94) / 12}
            r={4}
            fill={accent}
          >
            <title>{k + 1 + '월 ' + v + ' ppm'}</title>
          </circle>
        ))}
        <T x={76} y={327}>
          1월
        </T>
        <T x={441} y={327}>
          12월
        </T>
      </Scene>
      <Range label="확대 연도" v={yr} min={1959} max={2025} on={Y} unit="년" />
    </Frame>
  );
}
export function Snow() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="한가운데 펌프와 예외가 된 이웃들"
      kind="1854년 유행 · 1855년 지도"
      source={[
        [
          'John Snow · 원지도',
          'https://commons.wikimedia.org/wiki/File:Snow-cholera-map-1.jpg',
        ],
        [
          '조사 기록',
          'https://www.ph.ucla.edu/epi/snow/histmed8%282%29_11_20_1980.pdf#page=5',
        ],
      ]}
      note={
        [
          '검은 짧은 선은 사망 기록이에요. 밀집 지역의 펌프가 조사 단서가 됐어요.',
          '인근 구빈원은 별도 급수원을 이용해 주변보다 피해가 적었어요.',
          '양조장 노동자는 맥주나 자체 우물물을 이용했어요. 가까이 살아도 실제로 마신 물은 달랐어요.',
        ][i]
      }
    >
      <Scene label="소호 원지도와 식수원 조사 결과" h={305}>
        <image href={asset + 'snow.webp'} width={324} height={305} />
        <circle
          cx={173}
          cy={146}
          r={29}
          fill="#b544161c"
          stroke={accent}
          strokeWidth={2}
        />
        <path
          d="M196 130L325 66H464"
          stroke={accent}
          strokeWidth={2}
          fill="none"
        />
        <T x={398} y={55} c={accent}>
          브로드가 주변
        </T>
        <T x={401} y={143} size={19}>
          {['주민', '구빈원', '양조장'][i]}
        </T>
        <T x={401} y={175}>
          {['공용 펌프', '별도 급수원', '자체 우물 등'][i]}
        </T>
        <T x={401} y={235} c={sea}>
          식수원 조사
        </T>
      </Scene>
      <Pick
        label="조사 집단"
        i={i}
        on={set}
        items={['주민', '구빈원', '양조장']}
      />
      <div className={css.row}>
        <a href={asset + 'snow.webp'} target="_blank" rel="noreferrer">
          지도 확대 ↗
        </a>
      </div>
    </Frame>
  );
}
