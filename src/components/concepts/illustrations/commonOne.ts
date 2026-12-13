import {
  type Collection,
  type Point,
  lab,
  series,
  sample,
  fmt,
  circle,
  tau,
  aqua,
  gold,
  red,
  white,
  ink,
  mint,
  violet,
  muted,
} from './studio';

export const commonOne: Collection = {
  'c1-01-poly': {
    spark: lab('QR 코드의 사라진 조각', '잃어버린 점', [0, 4, 2], (s, n) => {
      // A decorative QR pattern alongside an erasure example over real numbers.
      const size = 17;
      s.box([-2.3, 0, 0], [3.57, 3.57, 0.14], white);
      for (let i = 0; i < size; i++)
        for (let j = 0; j < size; j++) {
          const u = Math.min(i, 16 - i),
            v = Math.min(j, 16 - j);
          const finder = u < 5 && v < 5 && (i < 5 || j < 5);
          if (
            finder
              ? Math.max(Math.abs(u - 2), Math.abs(v - 2)) !== 1
              : Math.sin(i * 72 + j * 39) > 0
          )
            s.box(
              [-3.86 + i * 0.195, 1.56 - j * 0.195, 0.085],
              [0.198, 0.198, 0.03],
              '#162436'
            );
        }
      if (n) s.box([-2.3, -0.18, 0.18], [0.53 * n, 0.45 * n, 0.1], red);
      const p = (x: number): Point => [
        0.55 + x * 0.85,
        -1.38 + 0.68 * (x - 2) ** 2,
      ];
      const lost = [1, 3, 2, 0].slice(0, n);
      if (n <= 2) s.path(sample(0, 4, p), mint);
      for (let i = 0; i < 5; i++) {
        const missing = lost.includes(i);
        if (!missing || n <= 2) s.ball(p(i), 0.15, missing ? gold : aqua);
      }
      s.text(
        [2.25, 2],
        n <= 2 ? '복원 가능' : '정보 부족',
        n <= 2 ? mint : red
      );
      return [
        `남은 점 ${5 - n}개 · 이차식의 계수 3개`,
        '왼쪽은 손상 예시예요. 오른쪽 모형에서는 서로 다른 x값에 대응하는 점이 세 개만 남아도 원래 이차식을 찾을 수 있어요.',
      ];
    }),
    history: lab('문장을 식으로 바꾸는 문자', '한 변 x', [1, 6, 3], (s, x) => {
      const w = x * 0.51;
      s.box([-1.3, 0], [w, w, 0.36], aqua);
      s.box([-1.3 + w / 2 + 0.54, 0], [1.02, w, 0.36], gold);
      s.text([-1.3, 0, 0.2], 'x²');
      s.text([-1.3 + w / 2 + 0.54, 0, 0.2], '2x');
      s.text([-1.3, -w / 2 - 0.38], x, aqua);
      s.text([-1.3 + w / 2 + 0.54, -w / 2 - 0.38], 2, gold);
      return [
        `x² + 2x = ${x * x + 2 * x}`,
        '정사각형에 폭이 2인 밭을 붙였어요. 변의 길이가 달라져도 전체 넓이를 쓰는 식은 같아요.',
      ];
    }),
  },

  'c1-02-remainder': {
    spark: lab(
      '몇 점을 모으면 비밀이 정해질까?',
      '모은 점',
      [1, 3, 2],
      (s, n) => {
        s.axes(-3, -1.9);
        const p = (x: number, k: number): Point => [
          -3 + x * 1.8,
          -1.58 +
            0.56 * (1 + (x - 1.7) ** 2 + k * (x - 1) * (n === 1 ? 1 : x - 2)),
        ];
        for (const k of n === 3 ? [0] : [-0.8, 0, 0.65]) {
          const color = k === 0 ? gold : k < 0 ? mint : violet;
          s.path(
            sample(0, 3.2, x => p(x, k)),
            color
          );
          s.ball(p(0, k), 0.115, color);
        }
        for (let i = 1; i <= n; i++) s.ball(p(i, 0), 0.17, white);
        s.text([2.4, 1.94], '흰 점 = 공유한 값', white, 0.31);
        return [
          n === 3
            ? '세 점으로 y절편이 결정돼요'
            : '같은 점을 지나는 여러 포물선',
          '비밀을 y절편에 둔 보간 모형이에요. 흰 점을 하나씩 늘리며 세로축의 점이 어떻게 바뀌는지 보세요.',
        ];
      }
    ),
    history: lab('호너의 계산판', '계산 단계', [0, 3, 2], (s, n) => {
      const coeff = [2, -1, 3, 4],
        sums = [2, 3, 9, 22];
      for (let i = 0; i < 4; i++) {
        const x = -2.85 + i * 1.9;
        s.tile(x, 1.25, coeff[i], ink, 1.4, 0.84);
        if (i <= n) {
          if (i) s.text([x, 0.18], '+ ' + 2 * sums[i - 1], aqua);
          s.tile(x, -1.08, sums[i], i === n ? gold : ink, 1.4, 0.97);
        }
      }
      s.line([-3.8, -0.28], [3.8, -0.28], gold);
      return [
        n === 0
          ? '첫 계수 2를 내려요'
          : `${sums[n - 1]} × 2 + ${coeff[n] < 0 ? '(−1)' : coeff[n]} = ${sums[n]}`,
        '2x³ − x² + 3x + 4에 x = 2를 넣어 봐요. 앞의 결과에 2를 곱하고 다음 계수를 더하면 마지막 값이 나머지예요.',
      ];
    }),
  },

  'c1-03-complex': {
    history: lab('봄벨리의 두 복소수', '계산 단계', [1, 3, 2], (s, n) => {
      s.axes(-3, 0);
      const height = n === 1 ? 1.8 : 1.28;
      const top: Point = [0.12, height],
        bottom: Point = [0.12, -height];
      const origin: Point = [-3, 0];
      s.line(origin, top, aqua, 0.07);
      s.ball(top, 0.13, aqua);
      s.line(n === 3 ? top : origin, n === 3 ? [3.24, 0] : bottom, gold, 0.07);
      s.text([0.22, height + 0.41], n === 1 ? '2 + 11i' : '2 + i', aqua);
      if (n === 3) {
        s.ball([3.24, 0], 0.16, gold);
        s.text([2.46, 1.2], '2 − i', gold);
        s.text([3.24, -0.46], '4');
      } else {
        s.ball(bottom, 0.13, gold);
        s.text([0.22, -height - 0.4], n === 1 ? '2 − 11i' : '2 − i', gold);
      }
      return [
        ['2 + 11i 와 2 − 11i', '(2 ± i)³ = 2 ± 11i', '(2 + i) + (2 − i) = 4'][
          n - 1
        ],
        [
          '삼차방정식의 근의 공식에 나타난 두 수를 복소평면에 찍었어요.',
          '각 수의 세제곱근 중 서로 켤레인 한 쌍을 골랐어요. 세로축 눈금을 확대했어요.',
          '두 번째 화살표를 첫 화살표 끝에 이어 보세요. 위아래 이동이 상쇄되어 실수 4에 닿아요.',
        ][n - 1],
      ];
    }),
  },

  'c1-04-quad-eq': {
    spark: lab(
      '카드와 황금 직사각형',
      '가로 길이(mm)',
      [75, 96, 86],
      (s, n) => {
        const h = 3.55,
          w = (h * n) / 53.98,
          ideal = (h * (1 + Math.sqrt(5))) / 2;
        s.box([-3 + w / 2, 0], [w, h, 0.13], ink);
        s.box([-2, 0.4, 0.1], [0.82, 0.65, 0.09], gold);
        for (let i = 0; i < 4; i++)
          s.line(
            [-2.4, 0.15 + i * 0.16, 0.16],
            [-1.6, 0.15 + i * 0.16, 0.16],
            ink
          );
        s.text([-0.25, -0.8, 0.13], `${n} × 53.98 mm`);
        s.path(
          [
            [-3, -h / 2, 0.14],
            [ideal - 3, -h / 2, 0.14],
            [ideal - 3, h / 2, 0.14],
            [-3, h / 2, 0.14],
            [-3, -h / 2, 0.14],
          ],
          gold,
          0.055
        );
        return [
          `가로 ÷ 세로 ≈ ${fmt(n / 53.98, 3)}`,
          '금빛 테두리는 황금비 1.618…이에요. 실제 카드의 비율 85.6 ÷ 53.98은 약 1.586이에요.',
        ];
      }
    ),
    history: lab(
      '밭을 잘라 정사각형 완성하기',
      '배치 단계',
      [1, 3, 2],
      (s, n) => {
        s.box([-1, -0.9], [1.76, 1.76, 0.31], aqua);
        s.text([-1, -0.9, 0.18], 'x²');
        s.box([0.8, -0.9], [1.76, 1.76, 0.31], mint);
        s.text([0.8, -0.9, 0.18], 'x/2');
        const x = n === 1 ? 2.6 : -1,
          y = n === 1 ? -0.9 : 0.9;
        s.box([x, y], [1.76, 1.76, 0.31], mint);
        s.text([x, y, 0.18], 'x/2');
        if (n === 3) {
          s.box([0.8, 0.9], [1.76, 1.76, 0.31], gold);
          s.text([0.8, 0.9, 0.18], '1/4');
        }
        return [
          ['x² + x = 3/4', 'x² + x/2 + x/2 = 3/4', '(x + 1/2)² = 1'][n - 1],
          [
            '파란 정사각형 옆에 넓이가 x인 밭이 있어요. 초록색 밭을 반으로 나눠 한 조각을 위로 옮겨 보세요.',
            '오른쪽 위에 빈칸이 생겼어요. 가로와 세로가 각각 1/2이라면 이 빈칸의 넓이는 얼마일까요?',
            '1/4을 채우면 전체 넓이는 3/4 + 1/4 = 1이에요. 한 변의 길이가 1이므로 x + 1/2 = 1, 즉 x = 1/2이에요.',
          ][n - 1],
        ];
      }
    ),
  },

  'c1-06-higher-eq': {
    spark: lab(
      '세제곱하면 1이 되는 수',
      '120° 회전 횟수',
      [0, 3, 1],
      (s, n) => {
        const p = (i: number) => circle(0, 0, 1.88, (tau * i) / 3);
        s.ring([0, 0], 1.88, muted);
        s.path(series(4, p), mint);
        for (let i = 0; i < 3; i++) {
          s.line([0, 0], p(i), i === n % 3 ? gold : muted, 0.05);
          s.ball(p(i), 0.15, i === n % 3 ? gold : aqua);
          s.text(circle(0, 0, 2.48, (tau * i) / 3), ['1', 'ω', 'ω²'][i]);
        }
        return [
          `${120 * n}° 회전 · ${['1', 'ω', 'ω²', '1'][n]}`,
          'ω를 곱할 때마다 다음 꼭짓점에 닿아요. 세 점의 중심이 원점이어서 1 + ω + ω² = 0이에요.',
        ];
      },
      { theme: 'space' }
    ),
    history: lab(
      '갈루아가 바라본 근의 순열',
      '자리 교환',
      [0, 4, 1],
      (s, n) => {
        const colors = [aqua, red, gold, mint, violet];
        const row = [1, 2, 3, 4, 5];
        for (let i = 0; i < n; i++) [row[i], row[i + 1]] = [row[i + 1], row[i]];
        row.forEach((v, i) => {
          const x = i * 1.58 - 3.16,
            from = (v - 3) * 1.58;
          s.line([from, 1.2], [x, -1.2], colors[v - 1]);
          s.ball([from, 1.2], 0.44, colors[v - 1]);
          s.text([from, 1.2], v);
          s.ball([x, -1.2], 0.44, colors[v - 1]);
          s.text([x, -1.2], v);
        });
        return [
          '다섯 근의 배열은 5! = 120가지',
          '서로 다른 근 다섯 개의 자리를 바꿔도 합과 곱은 같아요. 갈루아는 근들 사이의 대수적 관계를 보존하는 순열을 연구했어요.',
        ];
      }
    ),
  },

  'c1-07-linear-ineq': {
    spark: lab('두 집단 사이의 분류선', '경계 위치', [0, 8, 3], (s, n) => {
      const x = (n - 4) * 0.35;
      for (const sign of [-1, 1])
        for (let i = 0; i < 7; i++)
          s.ball(
            [sign * (1.6 + ((i * 7) % 5) * 0.47), (i - 3) * 0.58],
            0.16,
            sign < 0 ? aqua : gold
          );
      const d = 1.6 - Math.abs(x);
      s.box([x, 0, -0.2], [d * 2, 4, 0.08], ink);
      s.line([x, -2], [x, 2], white, 0.048);
      s.line([x - d, 0], [x + d, 0], mint, 0.08);
      return [
        `가장 가까운 점까지 ${fmt(d)}`,
        '흰 선을 옮겨 양쪽에서 확보할 수 있는 여백을 비교하세요. 이 예에서는 가운데에 놓을 때 최소 거리가 가장 커져요.',
      ];
    }),
    history: lab(
      '넓게 벌어진 쪽은 어디일까?',
      '왼쪽 개수',
      [1, 9, 3],
      (s, n) => {
        [n, 5].forEach((k, j) => {
          for (let i = 0; i < k; i++)
            s.ball(
              [
                (j ? 2.5 : -2.5) + ((i % 3) - 1) * 0.72,
                0.75 - Math.floor(i / 3) * 0.78,
              ],
              0.34,
              j ? gold : aqua
            );
        });
        s.text([0, 0], n === 5 ? '=' : n < 5 ? '<' : '>', white, 1.6);
        return [
          `${n} ${n === 5 ? '=' : n < 5 ? '<' : '>'} 5`,
          '왼쪽 구슬을 하나씩 더해 보세요. 부등호의 넓은 쪽은 항상 더 큰 수를 향해요.',
        ];
      }
    ),
  },

  'c1-08-quad-ineq': {
    history: lab('포물선과 x축의 교점', '상수항 c', [-4, 3, -2], (s, n) => {
      s.axes();
      const p = (x: number): Point => [x * 1.16, 0.46 * (x * x + n)];
      const extent = Math.sqrt(4.4 - n);
      s.path(sample(-extent, extent, p), gold);
      if (n <= 0)
        for (const sign of [-1, 1]) s.ball(p(sign * Math.sqrt(-n)), 0.13, aqua);
      return [
        `y = x² ${n < 0 ? '−' : '+'} ${Math.abs(n)} · 교점 ${n < 0 ? 2 : n === 0 ? 1 : 0}개`,
        n < 0
          ? '두 교점 사이에서 y가 음수예요.'
          : n === 0
            ? '원점에서만 0이고 나머지는 모두 양수예요.'
            : '포물선 전체가 가로축보다 높아요. 모든 실수에서 y가 양수예요.',
      ];
    }),
  },

  'c1-09-counting': {
    spark: lab(
      '색 큐브의 한 층 돌리기',
      '회전 각도(°)',
      [0, 90, 36],
      (s, n) => {
        const a = (n * tau) / 360;
        for (let y = -1; y <= 1; y++) {
          const layer = series(9, i => {
            const x = (i % 3) - 1,
              z = Math.floor(i / 3) - 1;
            return {
              x: y === 1 ? x * Math.cos(a) + z * Math.sin(a) : x,
              z: y === 1 ? z * Math.cos(a) - x * Math.sin(a) : z,
              color: [red, gold, mint, aqua, violet, white][(i + 3 + y) % 6],
            };
          });
          layer
            .sort((a, b) => a.z - b.z)
            .forEach(({ x, z, color }) =>
              s.box([x, y, z], [0.94, 0.94, 0.94], color, y === 1 ? n : 0)
            );
        }
        return [
          `윗층 ${n}° 회전`,
          '위에서 본 3×3 배열을 따라가 보세요. 90° 돌리면 가운데 자리는 고정되고 나머지 여덟 자리는 바뀌어요.',
        ];
      },
      { pitch: 30 }
    ),
    history: lab('짧고 긴 음절로 만든 운율', '음절 수', [1, 4, 3], (s, n) => {
      const count = 2 ** n;
      for (let i = 0; i < count; i++) {
        const x = ((i % 4) - 1.5) * 2.14,
          y = (Math.ceil(count / 4) - 1) * 0.55 - Math.floor(i / 4) * 1.1;
        for (let j = 0; j < n; j++) {
          const long = (i >> j) & 1;
          s.box(
            [x + (j - (n - 1) / 2) * 0.45, y],
            [0.32, long ? 0.78 : 0.28, 0.23],
            long ? gold : aqua
          );
        }
      }
      return [
        `2의 ${n}제곱 = ${count}가지`,
        '각 자리에 짧은 음절과 긴 음절 중 하나를 놓아요. 자리가 하나 늘면 가능한 운율이 두 배가 돼요.',
      ];
    }),
  },

  'c1-10-matrix': {
    spark: lab('링크를 따라 이동하는 점수', '이동 횟수', [0, 10, 2], (s, n) => {
      let score = [1 / 3, 1 / 3, 1 / 3];
      for (let i = 0; i < n; i++)
        score = [score[2], score[0] / 2, score[0] / 2 + score[1]];
      const points: Point[] = [
        [-2.65, -0.92],
        [0, 1.34],
        [2.65, -0.92],
      ];
      s.path([...points, points[0]], aqua);
      points.forEach((p, i) => {
        s.ball(p, 0.43 + score[i], i === 2 ? gold : mint);
        s.text(p, String.fromCharCode(65 + i));
      });
      s.text([0, -1.67], 'A ⇄ C', white);
      return [
        score
          .map(
            (v, i) => String.fromCharCode(65 + i) + ' ' + fmt(v * 100, 1) + '%'
          )
          .join(' · '),
        'A는 B와 C에 반씩, B는 C에, C는 A에 전부 전달해요. 링크만 따라가는 단순화한 모형이에요.',
      ];
    }),
    history: lab(
      '행렬은 순서가 중요하다',
      '가로 확대 배율',
      [1, 4, 2],
      (s, n) => {
        for (const sign of [-1, 1]) {
          const w = sign < 0 ? 0.8 : 0.8 * n,
            h = sign < 0 ? 0.8 * n : 0.8;
          s.box([2.1 * sign, 0], [w, h, 0.52], sign < 0 ? gold : aqua);
          s.text(
            [2.1 * sign, -2],
            sign < 0 ? '확대 후 90° 회전' : '90° 회전 후 확대',
            white,
            0.31
          );
        }
        return [
          n === 1
            ? '배율이 1이면 같은 결과'
            : '두 연산의 순서를 바꾸면 모양도 바뀌어요',
          '정사각형을 가로 방향으로만 늘려 보세요. 회전을 먼저 하는지에 따라 긴 변의 방향이 달라져요.',
        ];
      }
    ),
  },
};
