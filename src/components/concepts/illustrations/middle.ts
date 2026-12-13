import {
  type Collection,
  type Point,
  lab,
  rad,
  fmt,
  circle,
  sample,
  aqua,
  gold,
  white,
  mint,
  muted,
  ink,
} from './studio';

export const middle: Collection = {
  'mid-01-angle-parallel': {
    // 그림자와 엇각
    history: lab(
      '평행선에 생기는 엇각',
      '각도(°)',
      [35, 145, 60],
      (s, n) => {
        const a = rad(n),
          x = 0.86 / Math.tan(a);
        for (const sign of [-1, 1]) {
          s.line([-3.9, sign * 0.86], [3.9, sign * 0.86], aqua, 0.06);
          const from = sign > 0 ? Math.PI : 0;
          s.path(
            sample(from, from + a, t => circle(sign * x, sign * 0.86, 0.54, t)),
            gold,
            0.07
          );
          s.text(circle(sign * x, sign * 0.86, 1.04, from + a / 2), n + '°');
        }
        s.line([-x * 2.5, -2.15], [x * 2.5, 2.15], white, 0.04);
        return [
          `두 엇각은 모두 ${n}°`,
          '가로 두 직선이 평행할 때 가로지르는 직선을 기울여도 두 엇각의 크기는 같아요.',
        ];
      },
      { pitch: 0 }
    ),

    spark: lab(
      '태양빛과 지구 둘레',
      '관측 지점',
      [1, 3, 2],
      (s, n) => {
        const angle = rad(n * 3.6),
          r = 2.85,
          base = -1.93;
        const point = (t: number, length: number): Point => [
          length * Math.sin(t),
          base + length * Math.cos(t),
        ];
        s.path(
          sample(-1.1, 1.1, t => point(t, r)),
          aqua,
          0.14
        );
        for (const t of [0, angle]) {
          const stick = point(t, 4.26);
          s.line([0, base], stick, muted, 0.03);
          s.line(point(t, r), stick, white, 0.075);
          s.line(
            stick,
            [stick[0], base + Math.sqrt(r * r - stick[0] ** 2)],
            gold,
            0.038
          );
          s.line(point(t, r), [point(t, r)[0], 2.49], gold, 0.032);
        }
        s.ball([0, base], 0.09, mint);
        s.path(
          sample(0, angle, t => point(t, r)),
          gold,
          0.15
        );
        s.text([-1.46, 1.82], '평행한 햇빛', gold);
        s.text([2.56, 1.44], fmt(n * 3.6) + '°', gold, 0.48);
        s.text([2.52, -0.1], 400 * n + ' km', aqua);
        return [
          400 * n + ' km × 360° ÷ ' + fmt(n * 3.6) + '° = 40,000 km',
          '두 도시 사이 거리를 늘리면 그림자 각과 중심각도 같은 비율로 커져요. 거리 800 km와 각도 7.2°를 기준으로 만든 모형이에요.',
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-02-triangle-centers': {
    history: lab(
      '오일러 직선',
      '꼭짓점의 가로 위치',
      [-2, 2, -2],
      (s, t) => {
        const h = 3.6,
          base = -1.65;
        const a: Point = [t, base + h],
          b: Point = [-3, base],
          c: Point = [3, base];
        const o: Point = [0, base + (t * t + h * h - 9) / (2 * h)],
          g: Point = [t / 3, base + h / 3],
          foot: Point = [t, base + (9 - t * t) / h];
        s.path([a, b, c, a], muted);
        s.line(a, [t, base], muted);
        s.line(a, [0, base], mint);
        const p = (u: number): Point => [
          o[0] + u * (foot[0] - o[0]),
          o[1] + u * (foot[1] - o[1]),
        ];
        s.line(p(-0.5), p(1.25), gold, 0.066);
        for (const [point, name, color] of [
          [o, 'O', aqua],
          [g, 'G', mint],
          [foot, 'H', gold],
        ] as const) {
          s.ball(point, 0.115, color);
          s.text(
            [
              point[0] + (name === 'G' ? -0.35 : 0.36),
              point[1] + (name === 'H' ? 0.29 : -0.24),
            ],
            name,
            color
          );
        }
        return [
          'OG : GH = 1 : 2',
          '외심 O와 수심 H를 잇는 금색 선을 따라가 보세요. 꼭짓점이 움직여도 무게중심 G는 O에서 H까지의 1/3 지점에 있어요.',
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-03-similarity': {
    spark: lab('몸의 길이를 키우면', '길이 배율', [1, 10, 2], (s, n) => {
      const size = 0.28 * n;
      s.box([-2.15, -1.53 + size / 2, 0], [size, size, 0.07], mint);
      s.box([1.88, -1.53 + size / 2, 0], [size, size, size], gold);
      s.text([-2.15, 2.03], '단면적 × ' + n * n, mint);
      s.text([1.88, 2.03], '부피 × ' + n ** 3, gold);
      return [
        '단위 면적당 하중 ' + n + '배',
        '같은 모양과 밀도라면 무게는 ' +
          n ** 3 +
          '배, 지탱하는 면적은 ' +
          n * n +
          '배예요. 둘을 나눠 보세요.',
      ];
    }),
    history: lab(
      '탈레스의 그림자 시계',
      '그림자 길이 배율',
      [1, 3, 1],
      (s, n) => {
        const x = -2.4,
          h = 2.42,
          r = 0.64 * n;
        const apex: Point = [x, h - 0.9],
          foot: Point = [x, -0.9],
          end: Point = [x + h * r, -0.9];
        const corners: Point[] = [
          [-3.65, -0.9, 1],
          [-1.15, -0.9, 1],
          [-1.15, -0.9, -1],
          [-3.65, -0.9, -1],
        ];
        for (let i = 0; i < 4; i++)
          s.path(
            [apex, corners[i], corners[(i + 1) % 4], apex],
            gold,
            0.028,
            i % 2 ? '#936337' : '#b78148'
          );
        s.line(foot, apex, white, 0.048);
        s.line(foot, end, mint, 0.08);
        s.line(apex, end, gold);
        s.line([1.9, -0.9], [1.9, 0.1], white, 0.095);
        s.line([1.9, 0.1], [1.9 + r, -0.9], gold);
        s.line([1.9, -0.9], [1.9 + r, -0.9], mint, 0.08);
        s.text([x, 2.06], '피라미드', gold);
        s.text([2.3, 0.65], '막대 1 m');
        return [
          '막대 그림자 ' + fmt(r) + ' m · 높이의 ' + fmt(r) + '배',
          '햇빛의 방향이 같아 두 삼각형은 닮음이에요. 피라미드 밑면 중심부터 그림자 끝까지의 길이를 ' +
            fmt(r) +
            '로 나누면 높이가 나와요.',
        ];
      }
    ),
  },
  'mid-04-pythagoras-trig': {
    spark: lab(
      '열두 매듭으로 삼각형 만들기',
      '밧줄 모양',
      [1, 3, 2],
      (s, n) => {
        const [a, b, c] = [
          [4, 4, 4],
          [3, 4, 5],
          [2, 5, 5],
        ][n - 1];
        const t = Math.acos((a * a + b * b - c * c) / (2 * a * b)),
          k = 0.97;
        const points: Point[] = [
          [(-b * k) / 2, -1.6],
          [(b * k) / 2, -1.6],
          [(-b * k) / 2 + a * Math.cos(t) * k, -1.6 + a * Math.sin(t) * k],
        ];
        [b, c, a].forEach((len, i) => {
          const p = points[i],
            q = points[(i + 1) % 3];
          s.line(p, q, gold, 0.09);
          for (let j = 0; j < len; j++)
            s.ball(
              [
                p[0] + ((q[0] - p[0]) * j) / len,
                p[1] + ((q[1] - p[1]) * j) / len,
              ],
              j === 0 ? 0.14 : 0.09,
              j === 0 ? mint : white
            );
        });
        if (n === 2)
          s.path(
            [
              [-1.94, -1.24],
              [-1.58, -1.24],
              [-1.58, -1.6],
            ],
            mint
          );
        return [
          '두 변 사이 각도 ' + fmt((t * 180) / Math.PI, 1) + '°',
          n === 2
            ? '3² + 4² = 5²이므로 가장 긴 변 맞은편이 직각이에요.'
            : '밧줄 길이는 그대로 두고 세 변에 매듭을 다르게 나눠 보세요.',
        ];
      },
      { pitch: 0 }
    ),
    history: lab(
      '점토판 속 직각삼각형',
      '세 수의 묶음',
      [1, 3, 1],
      (s, n) => {
        const [a, b, c] = [
          [3, 4, 5],
          [119, 120, 169],
          [3367, 3456, 4825],
        ][n - 1];
        const width = (3.2 * b) / a;
        s.path(
          [
            [-3.5, -1.6],
            [-3.5, 1.6],
            [-3.5 + width, -1.6],
            [-3.5, -1.6],
          ],
          gold,
          0.08
        );
        s.path(
          [
            [-3.5, -1.34],
            [-3.24, -1.34],
            [-3.24, -1.6],
          ],
          white
        );
        s.text([-4.06, 0], a, aqua);
        s.text([-3.5 + width / 2, -2.04], b, mint);
        s.text([-3.12 + width / 2, 0.37], c, gold);
        s.tile(2.72, 0.8, 'a² + b²', ink, 2.51, 1);
        s.tile(2.72, -0.57, '= c²', '#226b67', 2.51, 1);
        return [
          a + '² + ' + b + '² = ' + c + '²',
          '두 짧은 변의 제곱을 더하면 ' +
            (c * c).toLocaleString('ko-KR') +
            '이에요. 빗변의 제곱과 같으므로 직각삼각형이 됩니다.',
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-05-circle': {
    history: lab(
      '지름을 바라보는 각',
      '꼭짓점 위치(°)',
      [20, 160, 60],
      (s, n) => {
        const p = circle(0, 0, 2, rad(n)),
          a: Point = [-2, 0],
          b: Point = [2, 0];
        s.ring([0, 0], 2, muted);
        s.path([a, p, b], gold, 0.064);
        s.line(a, b, aqua, 0.067);
        s.line([0, 0], p, mint);
        const marker = (u: number, v: number): Point => [
          p[0] + u * Math.cos(rad(n / 2)) + v * Math.sin(rad(n / 2)),
          p[1] + u * Math.sin(rad(n / 2)) - v * Math.cos(rad(n / 2)),
        ];
        s.path([marker(-0.26, 0), marker(-0.26, 0.26), marker(0, 0.26)], white);
        s.ball(p, 0.11, gold);
        s.text([-2.43, 0], 'A');
        s.text([2.43, 0], 'B');
        s.text([0, -0.78], '90°', gold, 0.48);
        return [
          '∠APB = 90°',
          '반지름을 그어 만든 두 이등변삼각형에서 같은 각끼리 짝을 지어 보세요. 두 밑각의 합이 90°가 돼요.',
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-06-roots-factor': {
    spark: lab(
      '반으로 자른 종이의 비율',
      '자른 횟수',
      [0, 4, 1],
      (s, n) => {
        let w = 5.72,
          h = w / Math.SQRT2,
          x = -2.86,
          y = -h / 2;
        s.box([0, 0, 0], [w, h, 0.065], muted);
        for (let i = 0; i < n; i++) {
          if (w > h) {
            w /= 2;
            x += w;
          } else {
            h /= 2;
            y += h;
          }
          s.box(
            [x + w / 2, y + h / 2, 0.1 * (i + 1)],
            [w, h, 0.073],
            [aqua, mint, white, gold][i]
          );
        }
        s.text(
          [x + w / 2, y + h / 2, 0.1 * n + 0.06],
          'A' + (n + 3),
          ink,
          0.44
        );
        return [
          'A' + (n + 3) + ' · 긴 변 ÷ 짧은 변 = √2',
          '이상적인 종이 규격에서는 긴 변을 반으로 잘라도 모양이 같아요. x = 2/x가 되어 x² = 2를 얻어요.',
        ];
      },
      { pitch: 3 }
    ),
    history: lab(
      '대각선을 분수로 나타낼 수 있을까?',
      '가정과 모순',
      [1, 3, 1],
      (s, n) => {
        s.path(
          [
            [-3.65, -1.46],
            [-0.73, -1.46],
            [-0.73, 1.46],
            [-3.65, 1.46],
            [-3.65, -1.46],
          ],
          aqua,
          0.066
        );
        s.line([-3.65, -1.46], [-0.73, 1.46], gold, 0.073);
        s.text([-2.12, -1.88], 1);
        s.text([-2.52, 0.42], '√2', gold);
        ['√2 = p/q', 'p² = 2q²', 'q² = 2k²']
          .slice(0, n)
          .forEach((t, i) => s.tile(2.05, (1 - i) * 1.32, t, ink, 3.66, 1));
        return [
          ['기약분수라고 가정', 'p가 짝수라면 p = 2k', 'q도 짝수이므로 모순'][
            n - 1
          ],
          [
            '서로소인 자연수 p, q로 √2를 나타낼 수 있다고 해 볼게요.',
            '양변을 제곱하면 p²은 짝수예요. 홀수의 제곱은 홀수이므로 p가 짝수여야 해요.',
            'p = 2k를 대입하면 q도 짝수예요. 두 수에 공약수 2가 생겨 처음 가정이 깨져요.',
          ][n - 1],
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-07-linear-func': {
    spark: lab(
      '언덕길의 기울기',
      '도로 선택',
      [1, 3, 2],
      (s, n) => {
        const slope = [1 / 12, 0.1, 0.3][n - 1],
          rise = 7 * slope;
        const left: Point = [-3.5, -0.84],
          end: Point = [3.5, -0.84 + rise];
        s.path([left, [3.5, -0.84], end, left], muted, 0.04, '#365561');
        s.line(left, end, aqua, 0.094);
        for (let i = 0; i <= 7; i++)
          s.ball([i - 3.5, -0.84 + slope * i], 0.064, white);
        s.text([0, -1.35], '수평 12 m');
        s.text([2.91, rise - 0.31], '+' + fmt(12 * slope) + ' m', gold);
        s.text([-2.12, 1.61], fmt(100 * slope) + '%', gold, 0.59);
        return [
          '기울기 ' +
            fmt(slope * 100) +
            '% · 약 ' +
            fmt((Math.atan(slope) * 180) / Math.PI, 1) +
            '°',
          '수평거리 12 m에서 높이 차가 ' +
            fmt(12 * slope) +
            ' m예요. 퍼센트는 높이 차를 수평거리로 나눈 값에 100을 곱한 수예요.',
        ];
      },
      { pitch: 0 }
    ),
    history: lab(
      '두 직선이 만나는 좌표',
      '기울기 a',
      [-1, 2, 1],
      (s, n) => {
        s.axes();
        const x = n === -1 ? 0 : 2 / (n + 1),
          y = x - 1;
        s.line([-1.8, 1.4], [3.8, -1.4], gold, 0.055);
        const extent = n === 0 ? 3.8 : 1.5 / Math.abs(n);
        s.line(
          [-extent, (-extent * n - 1) / 2],
          [extent, (extent * n - 1) / 2],
          aqua,
          0.06
        );
        s.text([-2.65, 1.97], 'y = −x + 1', gold);
        s.text(
          [2.5, -2.08],
          'y = ' + ['−x − 1', '−1', 'x − 1', '2x − 1'][n + 1],
          aqua
        );
        if (n !== -1) s.ball([x, (1 - x) / 2], 0.14, white);
        return [
          n === -1
            ? '평행한 두 직선'
            : '교점 (' + fmt(x) + ', ' + fmt(-y) + ')',
          n === -1
            ? '기울기가 같고 절편이 달라 두 직선은 만나지 않아요.'
            : '두 직선의 y값이 같아지는 곳을 찾으면 연립방정식의 해가 나와요.',
        ];
      },
      { pitch: 0 }
    ),
  },
  'mid-08-quad-func': {
    history: lab(
      '원뿔과 나란히 움직이는 절단면',
      '절단면 위치',
      [1, 3, 2],
      (s, n) => {
        const d = n * 0.56,
          top = 2.2,
          h = 4.2;
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          s.line(
            [0, top, 0],
            [h * Math.cos(a), top - h, h * Math.sin(a)],
            muted,
            0.018
          );
        }
        const w = Math.sqrt(2 * d * h - d * d);
        const section = sample(-w, w, x => {
          const v = (x * x + d * d) / (2 * d);
          return [x, top - v, v - d];
        });
        s.path(section, gold, 0.084);
        s.path(
          [
            [-w, top - h, h - d],
            [-w, top - d / 2, -d / 2],
            [w, top - d / 2, -d / 2],
            [w, top - h, h - d],
          ],
          aqua,
          0.036
        );
        return [
          '절단면에 나타나는 포물선',
          '원뿔의 꼭짓점에서 밑면까지 이어지는 한 직선과 평행하게 잘랐어요. 그림을 돌려 금색 단면과 하늘색 평면의 방향을 비교하세요.',
        ];
      },
      { pitch: 6 }
    ),
  },
};
