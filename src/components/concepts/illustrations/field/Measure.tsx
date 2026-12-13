import { useState } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Range,
  Toggle,
  useTime,
  accent,
  sea,
  ink,
  css,
  seq,
} from './kit';
export function Kilo() {
  const [i, set] = useState(3);
  return (
    <Frame
      kind="세브르 · 국제도량형국"
      source={[
        [
          'BIPM · 국제 킬로그램 원기',
          'https://www.bipm.org/en/mass-metrology/ipk',
        ],
      ]}
      title="유리종 세 겹 안에 보관한 1 kg"
      note="복제본과의 상대 질량 차이는 수십 μg 규모였어요. 머리카락은 굵기와 길이에 따라 질량이 달라요. 2019년부터 플랑크 상수 h의 값을 고정해 kg을 정의해요."
    >
      <Scene
        label="유리 덮개와 원기, 50 마이크로그램의 크기 비교"
        bg="#1e3038"
        h={268}
      >
        <defs>
          <linearGradient id="ipk">
            <stop stopColor="#828f91" />
            <stop offset=".28" stopColor="#fffcde" />
            <stop offset=".72" stopColor="#859092" />
            <stop offset="1" stopColor="#fff3d7" />
          </linearGradient>
        </defs>
        <ellipse cx={135} cy={218} rx={119} ry={21} fill="url(#ipk)" />
        <path d="M86 126v80a49 10 0 0 0 98 0v-80" fill="url(#ipk)" />
        <ellipse cx={135} cy={126} rx={49} ry={11} fill="#efe8d7" />
        {seq(i).map(n => (
          <g
            key={n}
            transform={'translate(135 214) scale(' + (1 + n * 0.29) + ')'}
          >
            <path
              d="M-67 0V-51Q-67 -100 0 -107Q67 -100 67 -51V0Q0 16 -67 0Z"
              fill="#acdef512"
              stroke="#c8f2fa"
              strokeWidth="1.2"
            />
            <circle cy={-113} r="6" fill="#a4cadd" />
            <path
              d="M-56 -12V-55Q-54 -83 -25 -90"
              stroke="#fff9"
              strokeWidth="4"
              fill="none"
            />
          </g>
        ))}
        <T x={135} y={256} c="white">
          백금·이리듐 원기
        </T>
        <T x={367} y={47} c="#ffd587" size={22}>
          50 μg
        </T>
        <path
          d="M294 126Q321 15 419 98T369 140"
          stroke="#e3c69b"
          strokeWidth={2.5}
          fill="none"
        />
        <T x={369} y={172} c="white" size={14}>
          머리카락 한 올 비유
        </T>
        <path d="M296 211H441" stroke="#c5ccc9" />
        <circle cx={302} cy={211} r={5} fill="#fff" />
        <circle cx={434} cy={211} r={6} fill="#ffc36b" />
        <T x={367} y={240} size={14} c="white">
          0 μg　　　　 50 μg
        </T>
      </Scene>
      <Range label="유리종" v={i} max={3} on={set} unit="겹" />
    </Frame>
  );
}
export function Units() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="눈금의 기준을 어디에 둘까?"
      kind="측정의 역사"
      note={
        [
          '팔 길이나 지역마다 다른 자를 쓰면 같은 천의 길이도 달라져요.',
          '미터는 처음에 북극에서 적도까지 자오선 길이의 1천만분의 1을 목표로 정했어요.',
          '세슘 원자의 특정 전이 주파수로 초를 정의하고, 빛이 진공에서 이동한 거리로 미터를 정의해요.',
        ][i]
      }
    >
      <Scene label="지역의 자와 지구 자오선, 원자시계" h={177}>
        {seq(3).map(k => (
          <g key={k} opacity={k === i ? 1 : 0.43}>
            {k === 0 ? (
              <>
                {seq(2).map(j => (
                  <g key={j}>
                    <rect
                      x={12}
                      y={41 + j * 40}
                      width={105 + j * 28}
                      height={22}
                      fill="#c19356"
                    />
                    {seq(10).map(n => (
                      <path
                        key={n}
                        d={
                          'M' +
                          (17 + n * (10 + j * 3)) +
                          ' ' +
                          (41 + j * 40) +
                          'v11'
                        }
                        stroke={ink}
                      />
                    ))}
                  </g>
                ))}
              </>
            ) : k === 1 ? (
              <>
                <circle cx={238} cy={74} r={55} fill="#b3cdca" />
                <ellipse
                  cx={238}
                  cy={74}
                  rx={27}
                  ry={55}
                  fill="none"
                  stroke={sea}
                />
                <path d="M183 74H293" stroke={ink} />
                <path
                  d="M238 19A27 55 0 0 1 265 74"
                  strokeWidth={5}
                  stroke={accent}
                  fill="none"
                />
              </>
            ) : (
              <>
                <polyline
                  points={seq(126)
                    .map(n =>
                      [335 + n, 70 + 27 * Math.sin(n * 0.36)]
                        .map(n => n.toFixed(2))
                        .join(',')
                    )
                    .join(' ')}
                  stroke={accent}
                  fill="none"
                  strokeWidth={3}
                />
                <T x={396} y={123}>
                  Cs-133
                </T>
              </>
            )}
            <T x={79 + k * 159} y={161}>
              {['서로 다른 자', '자오선', '원자시계'][k]}
            </T>
          </g>
        ))}
      </Scene>
      <Pick label="기준" items={['지역', '지구', '원자']} i={i} on={set} />
    </Frame>
  );
}
const stars = seq(87).map(i => (
  <circle
    key={i}
    cx={(i * 137) % 480}
    cy={(i * i * 33) % 245}
    r={0.6 + (i % 3) * 0.32}
    fill="#e7edf6"
    opacity={0.4 + (i % 4) * 0.17}
  />
));
export function Horn() {
  const [v, V] = useState(35),
    [clean, C] = useState(true);
  return (
    <Frame
      title="안테나 방향을 돌려도 남는 신호"
      kind="하늘 관측 모형"
      note="장비와 주변의 잡음을 따져도 하늘 전 방향에서 거의 고른 배경복사가 남아요. 약 2.7 K는 오늘날의 평균값을 반올림한 값이에요. 초기 측정값과 미세한 온도 차이는 생략했어요."
    >
      <Scene label="회전하는 혼 안테나와 잔여 온도계" bg="#132438">
        {stars}
        <circle
          cx={135}
          cy={124}
          r={101}
          stroke="#a4c0d6"
          strokeDasharray="2 5"
          fill="#163351"
        />
        <g transform={'translate(135 124) rotate(' + v + ')'}>
          <path d="M-14 22L-36 -53H36L14 22Z" fill="#b6cbcd" />
          <path d="M-11 22L-17 -53H18L11 22" fill="white" />
          <ellipse cy="-53" rx={36} ry={9} fill="#526877" stroke="white" />
          {seq(3).map(n => (
            <path
              key={n}
              d={'M-28 ' + (-65 - n * 10) + 'q28 -10 56 0'}
              fill="none"
              stroke="#ffcc6b"
              strokeWidth={2}
            />
          ))}
          <circle r={12} cy="22" fill="#84939c" />
        </g>
        <T x={362} y={65} c="#bce2ff">
          남은 신호
        </T>
        <T x={362} y={118} c="#ffd787" size={29}>
          {clean ? '약 2.7 K' : '잡음 포함'}
        </T>
        <polyline
          points={seq(92)
            .map(n =>
              [
                272 + 2 * n,
                171 +
                  Math.sin(n * 5) * 2 +
                  (clean ? 0 : 20 * Math.sin((n * v) / 70)),
              ]
                .map(n => n.toFixed(2))
                .join(',')
            )
            .join(' ')}
          stroke="#a6eeee"
          strokeWidth={2}
          fill="none"
        />
        <T x={362} y={211} c="white" size={14}>
          관측 방향 {v}°
        </T>
      </Scene>
      <Range label="관측 방향" v={v} on={V} max={360} unit="°" />
      <div className={css.row}>
        <Toggle label="장비·주변 잡음 제외" value={clean} on={C} />
      </div>
    </Frame>
  );
}
export function Expansion() {
  const { p, controls } = useTime(5200, 0.25),
    r = 58 + 49 * p;
  return (
    <Frame
      title="풍선 위 은하 사이가 벌어지면"
      kind="팽창 모형"
      note="같은 비율로 팽창하면 처음에 더 먼 은하의 거리가 더 많이 늘어요. 허블은 거리와 후퇴 속도의 관계를 관측했고 가모프와 동료들은 뜨거운 초기 우주의 흔적을 연구했어요. 풍선은 표면의 거리만 비유해요."
    >
      <Scene
        label="풍선 표면의 은하와 거리 대 후퇴 속도 비례 그래프"
        bg="#142336"
      >
        {stars}
        <defs>
          <radialGradient id="balloon" cx=".3" cy=".26" r=".8">
            <stop stopColor="#cf8856" />
            <stop offset="1" stopColor="#772d34" />
          </radialGradient>
        </defs>
        <circle cx={128} cy={121} r={r} fill="url(#balloon)" />
        {seq(13).map(i => (
          <ellipse
            key={i}
            cx={(128 + 0.81 * r * Math.sin(i * 37)).toFixed(2)}
            cy={(121 + 0.54 * r * Math.cos(i * 11)).toFixed(2)}
            rx="5"
            ry="3"
            fill="#ffe6ad"
          />
        ))}
        <path
          d={'M' + (128 - 0.55 * r) + ' 121h' + r * 1.1}
          stroke="white"
          strokeDasharray="4 3"
        />
        <T x={128} y={240} c="white">
          거리 × {(r / 58).toFixed(2)}
        </T>
        <path d="M276 52V192H455" fill="none" stroke="white" />
        <T x={322} y={35} c="white">
          후퇴 속도
        </T>
        <T x={431} y={218} c="white">
          거리
        </T>
        <path d="M276 192L449 59" stroke="#f6b464" strokeWidth="2" />
        {seq(6).map(k => (
          <circle
            key={k}
            cx={298 + k * 28}
            cy={175 - 21.55 * k}
            r={5}
            fill="#fff"
          />
        ))}
        <T x={355} y={240} c="white" size={14}>
          비례 관계 예시
        </T>
      </Scene>
      {controls}
    </Frame>
  );
}
