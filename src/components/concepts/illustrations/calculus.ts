import {
  type Collection,
  type Point,
  type Stage,
  lab,
  sample,
  fmt,
  circle,
  rad,
  aqua,
  gold,
  red,
  white,
  ink,
  mint,
  muted,
} from './studio';

function phone(s: Stage) {
  s.box([-2.46, 0], [2.35, 4.33, 0.42], muted);
  s.box([-2.46, 0, 0.24], [2.14, 4.11, 0.08], ink);
  s.box([-2.46, 1.88, 0.31], [0.65, 0.1, 0.06], muted);
}
function areaBars(s: Stage, n: number, f: (x: number) => number) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const h = f(i / n);
    sum += h / n;
    s.box(
      [-3.6 + ((i + 0.5) * 7.2) / n, -1.73 + 1.65 * h],
      [7.14 / n, 3.3 * h, 0.32],
      i % 2 ? mint : aqua
    );
  }
  s.path(
    sample(0, 1, t => [-3.6 + t * 7.2, -1.73 + 3.3 * f(t), 0.18]),
    gold,
    0.063
  );
  s.line([-3.72, -1.76], [3.72, -1.76]);
  return sum;
}
export const calculus: Collection = {
  'calc-01-limit': {
    spark: lab(
      '아킬레스가 거북이의 옛 위치에 닿을 때',
      '추격 단계',
      [0, 10, 2],
      (s, n) => {
        const gap = 2 ** -n,
          x = 3.6 - 7.2 * gap;
        for (const y of [1, -1]) s.box([0, y - 0.33], [8.6, 0.09, 1.02], ink);
        for (let i = 0; i < n; i++)
          s.ball([3.6 - 7.2 * 2 ** -i, 0.78], 0.074, muted);
        s.ball([x, 1], 0.26, gold);
        s.ball([x + 3.6 * gap, -1], 0.3, mint);
        s.ball([x + 3.6 * gap + 0.31, -1.05], 0.135, mint);
        s.line([3.6, -1.73], [3.6, 1.89], white);
        s.text([-1, 1.9], '아킬레스', gold);
        s.text([-1, -1.98], '거북이', mint);
        return [
          `남은 간격 = 1/${2 ** n}`,
          '거북이가 절반 속도로 달리는 예예요. 한 단계를 마칠 때마다 간격과 다음 구간에 걸리는 시간이 절반으로 줄어요.',
        ];
      }
    ),
    history: lab(
      '허용 오차 안으로 들어오기',
      '정밀도 단계',
      [1, 8, 3],
      (s, n) => {
        const e = 1 / n;
        s.axes();
        s.box([0, 0, -0.17], [7.2, 4 * e, 0.1], ink);
        s.line([-3.6, 2 * e], [3.6, 2 * e], mint);
        s.line([-3.6, -2 * e], [3.6, -2 * e], mint);
        s.line([-3.35, -2.2], [3.35, 2.2], gold, 0.06);
        for (const sign of [-1, 1])
          s.ball([(sign * 3.35 * 2 * e) / 2.2, sign * 2 * e], 0.113, aqua);
        return [
          `f(x) = 2x · ε = ${fmt(e, 3)}, δ = ${fmt(e / 2, 3)}`,
          '두 축의 눈금이 다른 그림이에요. |x|를 ε/2보다 작게 잡으면 |2x|도 원하는 오차 ε보다 작아져요.',
        ];
      }
    ),
  },

  'calc-02-continuity': {
    spark: lab(
      '지구 반대편 두 점의 온도',
      '회전 각도(°)',
      [0, 180, 60],
      (s, n) => {
        s.ball([0, 0], 1.93, '#296ba5');
        for (let i = -2; i <= 2; i++) {
          const y = i * 0.62,
            r = Math.sqrt(1.93 ** 2 - y * y);
          s.path(
            sample(0, Math.PI, t => [r * Math.cos(t), y, r * Math.sin(t)]),
            muted,
            0.016
          );
        }
        const p = circle(0, 0, 1.96, rad(n)),
          q = circle(0, 0, 1.96, rad(n + 180));
        const t = 9 * Math.cos(rad(n));
        s.line(p, q, white, 0.025);
        s.ball(p, 0.19, gold);
        s.ball(q, 0.19, aqua);
        s.text([-3.35, 0], fmt(15 - t, 1) + '°C', aqua);
        s.text([3.35, 0], fmt(15 + t, 1) + '°C', gold);
        return [
          `가상 기온 차이 ${fmt(2 * t, 1)}°C`,
          '반 바퀴 돌면 두 지점이 자리를 바꿔 온도 차의 부호가 뒤집혀요. 기온이 연속으로 변하면 그 사이에 차가 0인 순간이 있어요.',
        ];
      },
      { theme: 'space' }
    ),
    history: lab(
      '부호로 좁혀 가는 근의 위치',
      '이등분 횟수',
      [0, 8, 2],
      (s, n) => {
        let a = 0,
          b = 2;
        for (let i = 0; i < n; i++) {
          const m = (a + b) / 2;
          if (m * m < 2) a = m;
          else b = m;
        }
        const p = (x: number): Point => [-3.37 + 3.37 * x, (x * x - 2) * 0.96];
        s.axes(-3.37, 0);
        s.path(sample(0, 2, p), white);
        s.line([p(a)[0], 0], [p(b)[0], 0], gold, 0.14);
        s.ball(p(a), 0.14, aqua);
        s.ball(p(b), 0.14, red);
        return [
          `${fmt(a, 5)} < √2 < ${fmt(b, 5)}`,
          '연속함수 y = x² − 2의 양 끝값이 서로 다른 부호가 되도록 구간을 반으로 좁혀요.',
        ];
      }
    ),
  },

  'calc-03-derivative': {
    spark: lab(
      '스마트폰이 감지하는 기울기',
      '기울기(°)',
      [0, 90, 35],
      (s, n) => {
        phone(s);
        const a = rad(n),
          x = 1.34 * Math.sin(a),
          y = 1.34 * Math.cos(a);
        s.line([-2.46, 0, 0.36], [-2.46 + x, -y, 0.36], gold, 0.07);
        s.ball([-2.46 + x, -y, 0.36], 0.11, gold);
        for (const [i, h] of [Math.sin(a), Math.cos(a)].entries()) {
          s.box(
            [i * 1.58 + 0.85, -1.48 + 1.54 * h],
            [0.9, Math.max(0.01, 3.08 * h), 0.63],
            i ? mint : aqua
          );
          s.text([i * 1.58 + 0.85, -1.97], i ? '세로축' : '가로축');
        }
        return [
          `가로 ${fmt(Math.sin(a))}g · 세로 ${fmt(Math.cos(a))}g`,
          '정지한 휴대폰을 기준으로 본 중력 방향이에요. 기울일수록 센서 두 축에 나타나는 성분의 크기가 바뀌어요.',
        ];
      }
    ),
    history: lab(
      '두 점을 잇는 선에서 접선으로',
      '확대 단계',
      [0, 7, 2],
      (s, n) => {
        const h = 2 ** (1 - n);
        const p = (x: number): Point => [2 * x - 2, 0.44 * x * x - 1.66];
        s.path(sample(-0.8, 3, p), muted);
        s.path(
          sample(0, 2.7, x => [2 * x - 2, 0.44 * (1 + 2 * (x - 1)) - 1.66]),
          aqua
        );
        s.path(
          sample(0.4, 2.6, x => [
            2 * x - 2,
            0.44 * (1 + (2 + h) * (x - 1)) - 1.66,
          ]),
          gold,
          0.054
        );
        s.ball(p(1), 0.12, white);
        s.ball(p(1 + h), 0.12, gold);
        return [
          `x²의 평균변화율 = 2 + ${fmt(h, 5)}`,
          '두 번째 점이 x = 1에 다가가면 금색 직선이 파란 접선에 가까워져요. 이때 기울기의 극한은 2예요.',
        ];
      }
    ),
  },

  'calc-04-diff-app1': {
    spark: lab(
      '오차가 줄어드는 방향 찾기',
      '학습 횟수',
      [0, 9, 2],
      (s, n) => {
        const p = (x: number, z: number): Point => [
          x,
          0.31 * x * x + 0.18 * z * z - 1.64,
          z,
        ];
        for (let i = -6; i <= 6; i++) {
          s.path(
            sample(-3, 3, x => p(x, i * 0.35)),
            i === 0 ? gold : muted,
            i === 0 ? 0.053 : 0.018
          );
          s.path(
            sample(-2.1, 2.1, z => p(i * 0.5, z)),
            muted,
            0.016
          );
        }
        for (let i = 0; i <= n; i++)
          s.ball(
            p(-3 * 0.65 ** i, 0),
            i === n ? 0.205 : 0.074,
            i === n ? gold : aqua
          );
        return [
          `L(w) = w² · 오차 ${fmt(9 * 0.65 ** (2 * n), 4)}`,
          '현재 기울기의 반대 방향으로 이동해요. 바닥에 가까워질수록 기울기가 작아져 한 번에 이동하는 거리도 줄어요.',
        ];
      },
      { pitch: 23 }
    ),
    history: lab(
      '평균 기울기와 같은 접선 찾기',
      '접점 위치 × 10',
      [-10, 20, 5],
      (s, n) => {
        const x = n / 10;
        const p = (t: number): Point => [2 * t - 1, 0.74 * t * t - 1.4];
        s.path(sample(-1.4, 2.2, p), white);
        s.line(p(-1), p(2), aqua, 0.06);
        s.path(
          sample(-0.48, 0.48, t => [
            2 * (x + t) - 1,
            0.74 * (x * x + 2 * x * t) - 1.4,
          ]),
          gold,
          0.066
        );
        s.ball(p(x), 0.14, gold);
        return [
          `평균 기울기 1 · 접선 기울기 ${fmt(2 * x)}`,
          'y = x²에서 x = −1과 2를 잇는 선을 그었어요. x = 0.5에서 두 직선이 평행해져요.',
        ];
      }
    ),
  },

  'calc-05-diff-app2': {
    spark: lab(
      '같은 부피로 만드는 음료수 캔',
      '반지름(mm)',
      [30, 55, 40],
      (s, n) => {
        const r = n / 10,
          h = 128 / (r * r),
          scaled = h * 0.31;
        s.cylinder([0, -scaled / 2], r * 0.312, 0.1, white);
        s.cylinder([0, 0], r * 0.31, scaled, aqua);
        s.cylinder([0, scaled / 2], r * 0.312, 0.1, white);
        s.cylinder([0, scaled / 2 + 0.055], r * 0.274, 0.008, muted);
        s.cylinder([0, scaled / 2 + 0.07, 0.21], 0.22, 0.018, ink);
        s.box([0, scaled / 2 + 0.095, -0.05], [0.25, 0.035, 0.54], white);
        s.text([0, 0, r * 0.32], '128π cm³', white, 0.4);
        s.text([2.78, 0], fmt(h) + ' cm', gold);
        return [
          `겉넓이 ≈ ${fmt(2 * Math.PI * (r * r + r * h))} cm²`,
          '부피를 고정했어요. 반지름이 4 cm일 때 높이와 지름이 모두 8 cm가 되면서 겉넓이가 최소가 돼요.',
        ];
      }
    ),
    history: lab(
      '가장 넓은 울타리',
      '가로 길이',
      [1, 9, 4],
      (s, n) => {
        const w = 0.64 * n,
          d = 0.64 * (10 - n);
        s.box([0, -0.38, 0], [w, 0.17, d], '#478c65');
        for (const x of [-w / 2, w / 2])
          for (const z of [-d / 2, d / 2])
            s.cylinder([x, 0.05, z], 0.064, 0.94, gold);
        for (const sign of [-1, 1]) {
          s.box([(sign * w) / 2, 0.13], [0.065, 0.24, d], white);
          s.box([0, 0.13, (sign * d) / 2], [w, 0.24, 0.065], white);
        }
        return [
          `${n} × ${10 - n} = ${n * (10 - n)} · 넓이의 변화율 ${10 - 2 * n}`,
          '둘레가 20일 때 넓이는 x(10 − x)예요. 정사각형이 되는 순간 변화율이 0이 되고 넓이가 가장 커져요.',
        ];
      },
      { pitch: 42 }
    ),
  },

  'calc-06-diff-app3': {
    spark: lab('손을 뗀 뒤의 스크롤', '시간(0.1초)', [0, 20, 7], (s, n) => {
      phone(s);
      const t = n / 10,
        d = 4 * t - t * t;
      for (let i = 0; i < 12; i++) {
        const y = 1.36 - i * 0.62 + d;
        if (y >= -1.79 && y <= 1.51) {
          s.box(
            [-2.46, y, 0.33],
            [1.81, 0.49, 0.04],
            i === 5 ? gold : '#497093'
          );
          s.text([-2.46, y, 0.39], i + 1, white, 0.26);
        }
      }
      s.line([0.1, -1.5], [3.8, -1.5], muted);
      s.line([0.1, 1.6], [3.8, -1.5], aqua, 0.05);
      s.ball([0.1 + 1.85 * t, 1.6 - 1.55 * t], 0.15, gold);
      s.text([2, 1.92], '속도', aqua);
      return [
        `${fmt(t)}초 · 스크롤 속도 ${fmt(4 - 2 * t)}`,
        '위치를 4t − t²로 놓은 모형이에요. 속도 4 − 2t가 0이 되는 2초에 멈춰요.',
      ];
    }),
    history: lab(
      '원운동에서 속도와 가속도',
      '회전 각도(°)',
      [0, 360, 45],
      (s, n) => {
        const a = rad(n),
          p = circle(0, 0, 1.78, a);
        s.ring([0, 0], 1.78, muted);
        s.ball([0, 0], 0.42, gold);
        const v: Point = [p[0] - 0.99 * Math.sin(a), p[1] + 0.99 * Math.cos(a)];
        s.line(p, v, aqua, 0.064);
        s.ball(v, 0.085, aqua);
        s.line(p, circle(0, 0, 0.66, a), red, 0.064);
        s.ball(circle(0, 0, 0.66, a), 0.085, red);
        s.ball(p, 0.19, mint);
        s.text([-3.28, 1.28], '속도', aqua);
        s.text([3.3, -1.28], '가속도', red);
        return [
          '속도는 접선 방향, 가속도는 중심 방향',
          '등속 원운동에서는 속력은 일정해도 속도의 방향이 계속 변해요. 두 선분이 이루는 각은 항상 90°예요.',
        ];
      },
      { theme: 'space', pitch: 3 }
    ),
  },

  'calc-07-indef-int': {
    spark: lab('터널 속 위치 복원', '출발 위치 C', [-2, 2, 1], (s, n) => {
      const p = (c: number, t: number): Point => [
        -3.3 + 6.6 * t,
        -1 + 2 * t * t + c * 0.57,
      ];
      for (let c = -2; c <= 2; c++)
        s.path(
          sample(0, 1, t => p(c, t)),
          c === n ? gold : muted,
          c === n ? 0.075 : 0.021
        );
      s.ball(p(n, 0), 0.146, aqua);
      s.ball(p(n, 1), 0.16, gold);
      return [
        `속도 2t → 위치 t² ${n < 0 ? '−' : '+'} ${Math.abs(n)}`,
        '속도 기록이 같아도 출발 위치가 다르면 도착 위치도 달라져요. 적분상수 C를 바꾸면서 곡선을 비교해 보세요.',
      ];
    }),
    history: lab('합을 나타내는 기호 Σ와 ∫', '분할 수', [1, 30, 8], (s, n) => {
      const sum = areaBars(s, n, x => x);
      return [
        `왼쪽 끝값으로 구한 합 ${fmt(sum, 4)}`,
        'y = x 아래에서 폭 1/n인 직사각형을 더해요. 0부터 1까지 적분한 넓이 1/2로 가까워져요.',
      ];
    }),
  },

  'calc-08-def-int': {
    spark: lab(
      '전류 그래프 아래 쌓이는 충전량',
      '충전 시간(분)',
      [0, 60, 30],
      (s, n) => {
        const p = (t: number): Point => [-3.6 + 0.12 * t, 1.68 - 0.048 * t];
        s.path(
          [[-3.6, -1.7], p(0), p(n), [p(n)[0], -1.7], [-3.6, -1.7]],
          mint,
          0.032,
          '#57daa76b'
        );
        s.line(p(0), p(60), gold, 0.053);
        s.line([-3.6, -1.7], [3.6, -1.7], white);
        s.ball(p(n), 0.15, white);
        s.text([-2.9, 2.11], '3,500 mA');
        s.text([3.04, -2.1], '60분');
        return [
          `누적 전기량 ${fmt(((3500 - 25 * n) * n) / 60)} mAh`,
          '전류가 3,500 mA에서 500 mA까지 일정한 비율로 감소하는 예예요. 초록색 넓이는 시간이 지나면서 쌓인 충전량이에요.',
        ];
      }
    ),
    history: lab(
      '리만의 직사각형과 배로우의 넓이',
      '분할 수',
      [1, 60, 10],
      (s, n) => {
        const sum = areaBars(s, n, x => x * x);
        return [
          `직사각형 합 ${fmt(sum, 4)} · 실제 넓이 1/3`,
          '0부터 1까지 y = x²의 왼쪽 끝값으로 구한 넓이예요. 원시함수 x³/3의 양 끝값을 빼면 정확한 넓이를 얻어요.',
        ];
      }
    ),
  },

  'calc-09-int-app': {
    spark: lab('로렌츠 곡선의 휘어진 정도', '지수 k', [1, 8, 3], (s, n) => {
      const curve = sample(0, 1, x => [-2 + 4 * x, -2 + 4 * x ** n]);
      s.path([...curve, curve[0]], gold, 0.045, '#ffbd4542');
      s.line([-2, -2], [2, 2], aqua, 0.052);
      s.path(
        [
          [-2, 2],
          [-2, -2],
          [2, -2],
        ],
        muted
      );
      s.text([0, -2.37], '누적 인구 비율');
      s.text([-3.27, 1.5], '누적 소득');
      return [
        `L(x) = x^${n} · 지니계수 ≈ ${fmt(1 - 2 / (n + 1), 3)}`,
        '모형에서 완전 평등선과 금빛 곡선 사이의 넓이를 두 배 하면 지니계수가 돼요.',
      ];
    }),
    history: lab(
      '아르키메데스의 삼각형 채우기',
      '채운 단계',
      [1, 6, 2],
      (s, n) => {
        const p = (x: number): Point => [3.45 * x, 1.87 - 3.55 * x * x];
        for (let level = 0; level < n; level++) {
          const width = 2 / 2 ** level;
          for (let i = 0; i < 2 ** level; i++) {
            const a = -1 + i * width;
            s.path(
              [p(a), p(a + width / 2), p(a + width), p(a)],
              white,
              0.012,
              [ink, '#99642c', '#2f8f88'][level % 3]
            );
          }
        }
        s.path(sample(-1, 1, p), gold, 0.052);
        return [
          `첫 삼각형 넓이의 ${fmt((4 / 3) * (1 - 0.25 ** n), 4)}배`,
          '단계마다 새로 더하는 삼각형의 전체 넓이는 직전 단계의 1/4이에요. 끝없이 채우면 처음 넓이의 4/3배가 돼요.',
        ];
      }
    ),
  },
};
