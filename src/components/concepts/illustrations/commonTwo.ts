import {
  type Collection,
  type Point,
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
  violet,
  muted,
} from './studio';

export const commonTwo: Collection = {
  'c2-01-coord': {
    history: lab('천장 위 파리의 주소', '파리의 위치', [0, 8, 3], (s, n) => {
      const x = n - 4,
        y = [1, 2, 3, 2, 1, -1, -3, -2, 0][n];
      for (let i = -4; i <= 4; i++)
        s.line([i * 0.8, -2.2], [i * 0.8, 2.2], ink);
      for (let i = -3; i <= 3; i++)
        s.line([-3.4, i * 0.67], [3.4, i * 0.67], ink);
      s.axes();
      s.path(
        [
          [0, 0],
          [x * 0.8, 0],
          [x * 0.8, y * 0.67],
        ],
        gold,
        0.06
      );
      for (const sign of [-1, 1])
        s.ball([x * 0.8 + sign * 0.14, y * 0.67 + 0.09], 0.14, aqua);
      s.ball([x * 0.8, y * 0.67], 0.14, gold);
      return [
        `파리의 좌표 (${x}, ${y})`,
        '원점부터 가로 위치를 먼저, 세로 위치를 다음에 읽으면 파리가 있는 곳을 두 수로 전달할 수 있어요.',
      ];
    }),
  },

  'c2-02-line': {
    spark: lab('점들에 가장 잘 맞는 직선', '기울기 × 10', [0, 8, 5], (s, n) => {
      s.axes();
      const m = n / 10;
      s.path(
        [
          [-3, -3 * m],
          [3, 3 * m],
        ],
        gold
      );
      let error = 0;
      [-1.1, -1.2, -0.1, 0.3, 0.5, 0.8, 1.1].forEach((y, i) => {
        const x = i - 3;
        error += (y - m * x) ** 2;
        s.line([x, m * x], [x, y], red, 0.056);
        s.ball([x, y], 0.125, aqua);
      });
      return [
        `y = ${m}x · 오차 제곱합 ${fmt(error)}`,
        '붉은 선은 관측값과 예측값 사이의 차이예요. 직선을 기울여 오차 제곱합을 가장 작게 만들어 보세요.',
      ];
    }),
    history: lab(
      '두 점을 잇는 직선의 기울기',
      '세로 변화량',
      [-3, 3, 2],
      (s, n) => {
        s.axes();
        const a: Point = [-1.5, -n / 2],
          b: Point = [1.5, n / 2];
        s.path([a, [1.5, -n / 2], b], aqua, 0.047, '#69e4ff33');
        s.line(a, b, gold, 0.065);
        s.ball(a, 0.14, gold);
        s.ball(b, 0.14, gold);
        s.text([0, -n / 2 + (n < 0 ? 0.4 : -0.4)], 3);
        s.text([2.03, 0.25], n, aqua);
        return [
          `기울기 = ${n} ÷ 3 = ${fmt(n / 3)}`,
          '가로 거리를 3으로 고정했어요. 세로 변화량의 부호가 바뀌면 직선이 기울어진 방향도 바뀌어요.',
        ];
      }
    ),
  },

  'c2-03-circle': {
    history: lab(
      '원뿔을 수평으로 자르기',
      '밑면에서 높이',
      [0, 8, 4],
      (s, n) => {
        const r = 2.25 * (1 - n / 9),
          y = -1.6 + n * 0.4;
        for (let i = 0; i < 24; i++) {
          const t = (i * Math.PI) / 12;
          s.line(
            [2.25 * Math.cos(t), -1.6, 2.25 * Math.sin(t)],
            [0, 2, 0],
            muted,
            0.018
          );
        }
        s.cylinder([0, y, 0], r, 0.08, gold);
        s.line([0, y + 0.06, 0], [r, y + 0.06, 0], ink, 0.046);
        return [
          `단면의 반지름 ${fmt(r)}`,
          '원뿔의 밑면과 평행하게 자른 단면은 원이에요. 꼭짓점에 가까워질수록 원이 작아져요.',
        ];
      },
      { pitch: 22 }
    ),
  },

  'c2-04-transform': {
    spark: lab(
      '당구대 너머의 거울상',
      '목표 공의 위치',
      [-2, 3, 2],
      (s, n) => {
        const a: Point = [-3, -1.75],
          b: Point = [n, -0.77],
          mirror: Point = [n, 1.77];
        const hit: Point = [-3 + ((n + 3) * 2.25) / 3.52, 0.5];
        s.box([0, -0.74, -0.15], [7.8, 2.55, 0.18], '#18624f');
        s.line([-3.95, 0.5], [3.95, 0.5], gold, 0.115);
        s.path([a, hit, b], white, 0.05);
        s.line(hit, mirror, aqua, 0.047);
        s.line(b, mirror, muted);
        s.ball(a, 0.19, white);
        s.ball(b, 0.19, red);
        s.ball(mirror, 0.19, aqua);
        s.ball(hit, 0.11, gold);
        return [
          `쿠션에 닿는 가로 위치 ${fmt(hit[0])}`,
          '빨간 공을 쿠션 너머로 대칭이동한 파란 공까지 직선을 그었어요. 직선이 쿠션과 만나는 곳에서 실제 경로가 꺾여요.',
        ];
      },
      { theme: 'table' }
    ),
    history: lab(
      '회전해도 같은 삼각형',
      '회전 각도(°)',
      [0, 180, 60],
      (s, n) => {
        for (const angle of [0, n]) {
          const p = [0, 110, 205, 360].map(t =>
            circle(0, 0, 2, rad(t + angle))
          );
          s.path(
            p,
            angle ? gold : muted,
            0.045,
            angle ? '#ffbf5526' : '#75e7ff18'
          );
          for (const pt of p) s.ball(pt, 0.11, angle ? gold : muted);
        }
        s.ball([0, 0], 0.08, white);
        return [
          `원점을 중심으로 ${n}° 회전`,
          '삼각형의 위치와 방향은 바뀌어도 세 변의 길이와 세 내각은 그대로예요.',
        ];
      }
    ),
  },

  'c2-05-set-intro': {
    spark: lab('이발사의 두 가지 가정', '가정 번호', [1, 2, 1], (s, n) => {
      const self = n === 1;
      s.tile(-2.55, 0, self ? '한다' : '안 한다', ink, 2.3, 1.55);
      s.text([-2.55, 1.27], '스스로 면도');
      s.text([0, 0], '→', gold, 0.8);
      s.tile(2.55, 0, self ? '안 한다' : '한다', red, 2.3, 1.55);
      s.text([2.55, 1.27], '규칙에 따른 결론');
      s.text([0, -1.65], '같은 사람 · 반대 결론', red, 0.42);
      return [
        self
          ? '스스로 한다면 규칙상 할 수 없어요'
          : '스스로 안 한다면 규칙상 해야 해요',
        '스스로 면도하지 않는 사람만, 그리고 그들 모두를 면도하는 이발사에게 자신의 규칙을 적용해 보세요.',
      ];
    }),
    history: lab('자연수와 짝수를 짝짓기', '보이는 쌍', [1, 8, 6], (s, n) => {
      for (let i = 1; i <= n; i++) {
        const x = i - (n + 1) / 2;
        s.line([x, 1.2], [x, -1.2], muted);
        s.tile(x, 1.14, i, ink, 0.86, 0.84);
        s.tile(x, -1.14, i * 2, violet, 0.86, 0.84);
      }
      return [
        `${n} ↔ ${2 * n}`,
        '자연수 n에 짝수 2n을 하나씩 연결해요. 이 규칙을 끝없이 이어 가면 빠지거나 두 번 연결되는 짝수가 없어요.',
      ];
    }),
  },

  'c2-06-set-ops': {
    history: lab('드모르간의 두 색칠법', '법칙 번호', [1, 2, 1], (s, n) => {
      for (let i = -11; i <= 11; i++)
        for (let j = -5; j <= 5; j++) {
          const x = i * 0.35,
            y = j * 0.39;
          const a = Math.hypot(x + 1, y) < 1.77,
            b = Math.hypot(x - 1, y) < 1.77;
          s.ball([x, y], 0.11, (n === 1 ? !(a || b) : !(a && b)) ? gold : ink);
        }
      s.ring([-1, 0], 1.77, aqua);
      s.ring([1, 0], 1.77, mint);
      return n === 1
        ? [
            '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ',
            '두 원 어디에도 속하지 않는 점을 금색으로 표시했어요.',
          ]
        : ['(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ', '두 원 중 하나라도 벗어나는 점은 금색이에요.'];
    }),
  },

  'c2-07-prop': {
    history: lab('불 대수의 두 스위치', '입력 조합', [0, 3, 3], (s, n) => {
      const a = n >> 1,
        b = n % 2;
      for (const y of [1, -1]) {
        s.line([-3, y], [3, y], muted, 0.08);
        s.tile(-3, y, a, a ? mint : ink, 1, 1);
        s.tile(-1.5, y, b, b ? mint : ink, 1, 1);
        s.tile(0.48, y, y > 0 ? 'AND' : 'OR', ink, 1.68, 1);
        s.ball([3, y], 0.56, (y > 0 ? a && b : a || b) ? gold : ink);
      }
      return [
        `AND = ${a * b} · OR = ${a || b}`,
        '두 스위치가 모두 켜져야 위쪽 등이 켜져요. 아래쪽 등은 하나만 켜져도 빛나요.',
      ];
    }),
  },

  'c2-08-func': {
    spark: lab(
      '출력에서 입력을 알아낼 수 있을까?',
      '출력 칸 수',
      [2, 6, 3],
      (s, n) => {
        for (let i = 0; i < 6; i++) {
          const x = (i - 2.5) * 1.32;
          s.line(
            [x, 1.4],
            [((i % n) - (n - 1) / 2) * 1.32, -1.4],
            i >= n ? gold : aqua
          );
          s.tile(x, 1.4, i, ink, 1, 0.78);
        }
        for (let i = 0; i < n; i++)
          s.tile((i - (n - 1) / 2) * 1.32, -1.4, i, mint, 1, 0.78);
        return [
          `입력 6개 → 출력 ${n}개`,
          '나머지를 이용해 여러 입력이 같은 출력에 모이는 충돌을 보여 주는 모형이에요. 출력 칸을 늘리며 대응을 비교해 보세요.',
        ];
      }
    ),
    history: lab(
      '대응이 함수가 되는 조건',
      '화살표 상태',
      [1, 3, 2],
      (s, n) => {
        for (let i = 0; i < 3; i++) {
          const y = 1.45 * (1 - i);
          if (i !== 1 || n >= 2)
            s.line([-2, y], [2, i === 0 ? 1 : -1], aqua, 0.05);
          s.tile(-2, y, i + 1, ink, 1.15, 0.9);
        }
        if (n === 3) s.line([-2, 0], [2, 1], red, 0.056);
        s.tile(2, 1, 'A', gold);
        s.tile(2, -1, 'B', mint);
        return [
          ['함수가 아니에요', '함수예요', '함수가 아니에요'][n - 1],
          [
            '입력 2에 연결된 출력이 없어요.',
            '입력마다 출력이 하나씩 있어요. 여러 입력이 같은 출력에 닿아도 괜찮아요.',
            '입력 2가 두 출력에 동시에 연결돼요.',
          ][n - 1],
        ];
      }
    ),
  },

  'c2-09-rational-func': {
    spark: lab(
      '같은 거리의 왕복 시간',
      '돌아올 때 시속',
      [20, 90, 40],
      (s, n) => {
        for (const [y, v, color] of [
          [1, 60, aqua],
          [-1, n, gold],
        ] as const) {
          const w = 120 / v;
          s.box([-3.2 + w / 2, y], [w, 0.65, 0.57], color);
          s.text([-0.4, y + 0.63], v + ' km/h · ' + fmt(w) + '시간');
        }
        return [
          `평균 시속 ${fmt(240 / (2 + 120 / n))} km`,
          '편도 120 km를 왕복해요. 막대가 길수록 걸린 시간이 길어요. 전체 거리 240 km를 두 시간의 합으로 나눠 보세요.',
        ];
      }
    ),
    history: lab(
      '부피가 두 배인 정육면체',
      '한 변의 비율(%)',
      [100, 160, 126],
      (s, n) => {
        const k = n / 100;
        s.box([-2.1, 0], [1.85, 1.85, 1.85], aqua);
        s.box([2, 0], [1.85 * k, 1.85 * k, 1.85 * k], gold);
        s.text([-2.1, 0], '1');
        s.text([2, 0], fmt(k ** 3, 3));
        return [
          `한 변 ${k}배 → 부피 ${fmt(k ** 3, 3)}배`,
          '부피를 두 배로 만들려면 한 변을 2의 세제곱근인 약 1.26배로 늘려야 해요.',
        ];
      },
      { pitch: 23 }
    ),
  },

  'c2-10-radical-func': {
    spark: lab(
      '수심에 따라 달라지는 긴 파동',
      '수심(m)',
      [1, 100, 36],
      (s, n) => {
        const depth = 0.3 + n * 0.029;
        s.box([0, 0.9 - depth / 2, -0.5], [7.8, depth, 0.9], '#135687');
        s.path(
          sample(
            -3.9,
            3.9,
            x => [x, 0.9 + 0.17 * Math.sin((20 * x) / Math.sqrt(n)), 0],
            180
          ),
          aqua,
          0.074
        );
        s.line([-3.9, 0.9 - depth], [3.9, 0.9 - depth], gold, 0.12);
        s.text([0, 1.85], n + ' m');
        return [
          `모형 속력 ≈ ${fmt(Math.sqrt(9.8 * n))} m/s`,
          '주기를 고정하고 v = √(gh)를 적용했어요. 수심이 네 배가 되면 속력과 이웃한 마루 사이 거리는 두 배가 돼요.',
        ];
      }
    ),
    history: lab('정사각형의 대각선', '한 변의 길이', [1, 5, 4], (s, n) => {
      const r = n * 0.41;
      s.box([0, 0], [r * 2, r * 2, 0.34], ink);
      s.line([-r, -r, 0.18], [r, r, 0.18], gold, 0.065);
      s.text([0, 0, 0.22], n === 1 ? '√2' : n + '√2');
      s.text([r + 0.4, 0], n, aqua);
      return [
        `대각선의 제곱 = ${n * n} + ${n * n} = ${2 * n * n}`,
        '피타고라스 정리에 따라 대각선은 한 변의 √2배예요. 한 변을 늘려도 이 비율은 일정해요.',
      ];
    }),
  },
};
