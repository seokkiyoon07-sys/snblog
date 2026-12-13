import { useState } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Range,
  Arrow,
  useTime,
  accent,
  sea,
  ink,
  paper,
  seq,
} from './kit';
import { orbitPath } from './models';
import countries from './world.json';
import { Satellite, Shell } from 'lucide-react';

export function Mountain() {
  const { p, seek, controls } = useTime(8000, 0.04);
  const i = Math.min(3, Math.floor(p * 4)),
    lift = Math.max(0, Math.min(1, (p - 0.18) * 1.56)),
    erosion = Math.max(0, (p - 0.76) / 0.24);
  const y = 163 - lift * 118,
    x = 164 + 76 * lift;
  const layer = (dy: number) =>
    seq(97)
      .map(k => {
        const u = k * 5;
        const profile = Math.exp(-(((u - x) / 110) ** 2));
        return [
          u,
          y +
            dy +
            (160 - y) * (1 - profile) +
            lift *
              profile *
              (Math.sin((u - x) / 16) * 10 + Math.abs(u - x) * 0.18),
        ]
          .map(n => n.toFixed(2))
          .join(',');
      })
      .join(' ');
  return (
    <Frame
      title="조개 화석은 어떻게 산 정상에 갔을까?"
      kind="지질 시간 · 단면 모형"
      note={
        <>
          {
            [
              '바다 밑에 쌓인 퇴적물 사이에 조개 화석이 남아요.',
              '판이 수렴하면서 퇴적층이 압축되고 휘어져요.',
              '같은 지층이 높은 산의 일부로 올라와요.',
              '침식으로 위쪽 암석이 깎여 해양 화석이 드러나요.',
            ][i]
          }{' '}
          현재 에베레스트 정상은 약 8,849 m예요. 단면의 높이와 시간은 축척을
          줄인 예시예요.
        </>
      }
    >
      <Scene
        label="주황색 조개 화석을 따라 바다에서 산 정상까지"
        h={259}
        bg="#dae9ee"
      >
        <rect y={120} width={480} height={129} fill="#87bfca" />
        <path d="M0 120H480" stroke={sea} strokeDasharray="4 4" />
        {['#aa9879', '#e5cb91', '#ad7451', '#ecd7ac', '#926952'].map(
          (fill, k) => (
            <polygon
              key={k}
              points={
                layer([-25 + erosion * 23, 0, 18, 40, 65][k]) + ' 480,260 0,260'
              }
              fill={fill}
              stroke="#725942"
            />
          )
        )}
        <circle
          cx={x}
          cy={y}
          r={15}
          fill={accent}
          stroke="white"
          strokeWidth={2}
        />
        <Shell x={x - 10} y={y - 10} width={20} height={20} color="white" />
        <T x={x} y={y - 26} c={ink}>
          같은 화석
        </T>
        <T x={50} y={112}>
          해수면
        </T>
        {i > 0 && (
          <>
            <Arrow d="M39 217H154" color={paper} />
            <Arrow d="M440 217H327" color={paper} />
          </>
        )}
        <T x={238} y={238} c="white">
          {i ? '대륙판 수렴' : '해저 퇴적층'}
        </T>
        {i >= 2 && (
          <>
            <path d="M430 45V120m-8 0h16m-16 -75h16" stroke={ink} />
            <T x={391} y={36}>
              약 8,849 m
            </T>
          </>
        )}
      </Scene>
      {controls}
      <Pick
        label="과정"
        items={['퇴적', '충돌', '융기', '노출']}
        i={i}
        on={v => seek(v === 3 ? 1 : (v + 0.4) / 4)}
      />
    </Frame>
  );
}
export function Orbit() {
  const [degree, D] = useState(27),
    [speed, S] = useState(100);
  const a = (degree * Math.PI) / 180;
  const points = orbitPath(speed / 100);
  return (
    <Frame
      title="빗면 위 가속에서 위성의 자유낙하까지"
      kind="갈릴레이와 뉴턴"
      note="빗면에서 같은 시간마다 찍은 위치 사이가 점점 벌어져요. 오른쪽 위성은 지구 쪽으로 계속 떨어져도 지표면이 그만큼 휘어지면 원을 그려요. 공기와 마찰을 제외한 모형이에요."
    >
      <Scene label="등시간 간격으로 측정한 빗면 위치와 위성의 궤도" h={259}>
        <rect x={223} width={257} height={259} fill="#14243a" />
        <T x={112} y={27}>
          빗면 · 같은 시간 간격
        </T>
        <T x={352} y={26} c="white">
          지구를 향한 낙하
        </T>
        <path
          d={
            'M20 188V' +
            (188 - 182 * Math.sin(a)) +
            'L' +
            (20 + 182 * Math.cos(a)) +
            ' 188Z'
          }
          fill="#b1bdb2"
          stroke={ink}
        />
        {seq(7).map(k => {
          const s =
            ((182 * Math.sin(a)) / Math.sin(Math.PI / 3)) * (k / 6) ** 2;
          return (
            <circle
              key={k}
              cx={20 + s * Math.cos(a)}
              cy={180 + (s - 182) * Math.sin(a)}
              r={k === 6 ? 7 : 3}
              fill={accent}
            />
          );
        })}
        <circle cx={350} cy={130} r={57} fill="#4983a3" />
        <path
          d="M301 107q31 -34 54 -31l12 28l-34 16l8 20l-20 9Z M360 129l39 -18l2 37l-18 21Z"
          fill="#8bbb98"
        />
        <circle
          cx={350}
          cy={130}
          r={86}
          stroke="#92aac2"
          fill="none"
          strokeDasharray="3 5"
        />
        <polyline
          points={points.map(q => q.map(n => n.toFixed(2)).join(',')).join(' ')}
          stroke="#ffce72"
          strokeWidth={3}
          fill="none"
        />
        <Satellite x={339} y={34} color="white" />
        <T x={111} y={238}>
          경사 {degree}°
        </T>
        <T x={350} y={242} c="white">
          {points.length < 240
            ? '지표와 만남'
            : speed === 100
              ? '원궤도'
              : '타원궤도'}
        </T>
      </Scene>
      <Range label="경사" v={degree} min={10} max={60} unit="°" on={D} />
      <Range
        label="위성 속도"
        v={speed}
        min={60}
        max={106}
        step={2}
        read={'원궤도의 ' + speed + '%'}
        on={S}
      />
    </Frame>
  );
}
export function Drift() {
  const [v, set] = useState(0);
  const a = v / 100;
  const shifts: Record<string, number[]> = {
    'North America': [75, 5, 15, 118, 63],
    'South America': [61, 12, -24, 165, 131],
    Africa: [-6, -1, 3, 259, 124],
    Europe: [-14, -4, 0, 260, 58],
    Asia: [-30, -5, 0, 363, 69],
    Oceania: [-94, 29, -36, 411, 151],
  };
  const india = [-67, 61, -32, 340, 102];
  return (
    <Frame
      title="대서양 양쪽의 해안선을 다시 모으면"
      kind="대륙 이동 · 개략도"
      source={[['Natural Earth', 'https://www.naturalearthdata.com/']]}
      note="베게너는 해안선과 같은 화석의 분포에 주목했어요. 뒤에 발견된 해령 양옆의 대칭 자기 줄무늬는 해저 확장을 뒷받침해요. 현대 윤곽을 이동시킨 모식도이며 고지리 복원값은 아니에요."
    >
      <Scene
        label="판게아에서 현재까지 대륙의 상대 이동과 해저 자기 줄무늬"
        h={297}
        bg="#d8e9eb"
      >
        {countries.map(c => {
          const [x, y, r, cx, cy] =
            c.id === 'IND' ? india : (shifts[c.continent] ?? [0, 0, 0, 0, 0]);
          return (
            <path
              key={c.id}
              d={c.d}
              transform={
                'translate(' +
                x * (1 - a) +
                ' ' +
                y * (1 - a) +
                ') rotate(' +
                r * (1 - a) +
                ' ' +
                cx +
                ' ' +
                cy +
                ')'
              }
              fill={
                c.continent === 'South America' || c.continent === 'Africa'
                  ? '#a8b979'
                  : '#93aa9d'
              }
              stroke="#748c81"
              strokeWidth={0.35}
            />
          );
        })}
        <path
          d={'M' + (192 + 60 * (1 - a)) + ' 129q-12 14 -18 26 M245 129l15 14'}
          stroke={accent}
          strokeWidth={5}
          strokeDasharray="5 3"
          fill="none"
        />
        <T x={102} y={193} size={14} c={accent}>
          빗금 · 화석 분포 예시
        </T>
        <rect y={202} width={480} height={100} fill="#222e39" />
        {[-1, 1].flatMap(s =>
          seq(8).map(k => (
            <rect
              key={s + ':' + k}
              x={240 + (s > 0 ? k : -k - 1) * (6 + 21 * a)}
              y={246}
              width={6 + 21 * a}
              height={32}
              fill={k % 2 ? '#81929c' : '#edb688'}
            />
          ))
        )}
        <T x={242} y={228} c="white">
          ←　해령　→
        </T>
        <path d="M240 235v52" stroke="white" strokeWidth={3} />
      </Scene>
      <Range
        label="판게아 → 현재"
        v={v}
        on={set}
        read={v === 100 ? '현재' : v === 0 ? '약 2.5억 년 전' : v + '% 이동'}
      />
    </Frame>
  );
}
export function Elk() {
  const [bite, B] = useState(0),
    [wet, W] = useState(1);
  const growth = [
    [0.42, 1],
    [0.13, 0.36],
  ][bite][wet];
  return (
    <Frame
      title="늑대가 돌아오면 모든 강변이 푸르러질까?"
      kind="옐로스톤 · 조건 모형"
      note={
        <>
          늑대 재도입은 고정했어요.{' '}
          <strong>
            {bite
              ? '섭식압이 커서 새순이 자주 잘려요.'
              : wet
                ? '어린 나무가 자라기 좋은 조합이에요.'
                : '덜 먹혀도 수분이 부족해 회복이 더뎌요.'}
          </strong>{' '}
          실제 식생에는 홍수와 지형 등도 작용해요.
        </>
      }
    >
      <Scene label="수분과 섭식압에 따른 강변 버드나무의 높이" bg="#d9e6e3">
        <path
          d="M0 108L67 40L135 93L208 31L312 124L412 62L480 113V186H0"
          fill="#789587"
        />
        <path
          d="M0 107Q212 173 480 105V259H0"
          fill={wet ? '#9ba967' : '#c7ad77'}
        />
        <path
          d="M210 141Q394 155 246 187T209 253"
          fill="none"
          stroke={wet ? '#569aae' : '#90b4b7'}
          strokeWidth={wet ? 48 : 13}
        />
        {seq(10).map(k => (
          <g
            key={k}
            transform={
              'translate(' +
              (k < 5 ? 19 + k * 29 : 340 + (k - 5) * 30) +
              ' ' +
              (190 + (k % 4) * 12) +
              ') scale(1 ' +
              growth +
              ')'
            }
          >
            <path
              d="M0 0V-77M0 -34L-15 -61M0 -28L19 -48"
              stroke="#62523a"
              strokeWidth={4}
            />
            {[-14, 0, 14].map(x => (
              <ellipse
                key={x}
                cx={x}
                cy={x ? -55 : -80}
                rx="14"
                ry="23"
                fill={x ? sea : '#397850'}
              />
            ))}
          </g>
        ))}
        <g transform="translate(194 110)" fill="#604631">
          <ellipse rx={31} ry={14} />
          <path d="M-26 0l-13 -40h-18v-10h27l18 46M-24 2v39h5l4 -39M18 2v39h5l2 -39" />
          <path
            d="M-33 -43l-15 -28m5 16l-14 -2m18 6l9 -25m-4 15l12 -6"
            stroke="#604631"
            strokeWidth={3}
            fill="none"
          />
        </g>
        <T x={64} y={29}>
          엘크 섭식
        </T>
        <T x={377} y={29}>
          강변 식생
        </T>
        <T
          x={232}
          y={230}
          c={ink}
          stroke={paper}
          strokeWidth={4}
          paintOrder="stroke"
        >
          {wet ? '수분 충분' : '수분 부족'}
        </T>
      </Scene>
      <Pick label="섭식압" items={['낮음', '높음']} i={bite} on={B} />
      <Pick label="수분" items={['부족', '충분']} i={wet} on={W} />
    </Frame>
  );
}
