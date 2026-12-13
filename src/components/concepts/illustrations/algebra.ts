import {
  type Collection,
  type Point,
  lab,
  series,
  sample,
  fmt,
  rad,
  aqua,
  gold,
  white,
  ink,
  mint,
  violet,
  muted,
} from './studio';

function hanoi() {
  const pegs = [[4, 3, 2, 1], [], []] as number[][];
  const frames: number[][][] = [];
  function save() {
    frames.push(pegs.map(peg => peg.slice()));
  }
  function move(n: number, from: number, to: number, via: number) {
    if (!n) return;
    move(n - 1, from, via, to);
    pegs[to].push(pegs[from].pop()!);
    save();
    move(n - 1, via, to, from);
  }
  save();
  move(4, 0, 2, 1);
  return frames;
}
export const solution = hanoi();

export const algebra: Collection = {
  'alg-01-exponent': {
    spark: lab(
      '종이 한 장에서 달까지',
      '접은 횟수',
      [0, 42, 41],
      (s, n) => {
        const mm = 0.1 * 2 ** n;
        const km = mm / 1e6;
        s.ball([-3.43, 0], 0.78, '#318fff');
        s.ball([2.95, 0], 0.36, white);
        s.text([-3.43, -1.18], '지구');
        s.text([2.95, -0.9], '달');
        s.line([-2.65, 0], [2.59, 0], muted);
        s.line([-2.65, 0], [-2.65 + (5.24 * km) / 384400, 0], gold, 0.14);
        s.text([0, 1.46], `0.1 mm × 2^${n}`, gold, 0.5);
        return [
          `예상 두께 ${mm < 1000 ? fmt(mm) + ' mm' : km < 1 ? fmt(mm / 1000) + ' m' : fmt(km) + ' km'}`,
          '두께만 두 배씩 커진다고 가정했어요. 41회에서 42회로 한 번 더 접으면 달까지의 평균 거리 약 38만 4천 km를 넘어요.',
        ];
      },
      { theme: 'space' }
    ),
    history: lab('지수 한 칸의 의미', '지수 n', [-3, 5, 2], (s, n) => {
      for (let i = -3; i <= 5; i++) {
        const x = (i - 1) * 0.96,
          y = i * 0.34 - 0.34;
        s.box([x, y], [0.88, 0.56, 0.63], i === n ? gold : ink);
        s.text([x, y, 0.32], i < 0 ? '1/' + 2 ** -i : 2 ** i, white, 0.29);
      }
      return [
        `2^(${n}) = ${n < 0 ? '1/' + 2 ** -n : 2 ** n}`,
        '오른쪽으로 한 칸 가면 두 배, 왼쪽으로 가면 절반이에요. 같은 규칙으로 0과 음의 지수까지 이어져요.',
      ];
    }),
  },

  'alg-02-log': {
    spark: lab('첫 자리에 자주 오는 숫자', '첫 숫자', [1, 9, 1], (s, n) => {
      const values = series(9, i => Math.log10(1 + 1 / (i + 1)));
      s.bars(
        values,
        n - 1,
        series(9, i => String(i + 1))
      );
      return [
        `첫 자리가 ${n}일 확률 ≈ ${fmt(values[n - 1] * 100, 1)}%`,
        '벤포드 분포를 따르는 자료의 예측 비율이에요. 숫자 n에서 n+1까지의 로그 눈금 폭이 막대 높이를 결정해요.',
      ];
    }),
    history: lab('곱셈을 덧셈으로 바꾸는 자', '곱할 수', [1, 5, 3], (s, n) => {
      const x = (v: number) => -3.7 + 7.4 * Math.log10(v);
      s.box([0, -0.4], [7.88, 0.84, 0.35], ink);
      for (let i = 1; i <= 10; i++) {
        s.line([x(i), -0.7], [x(i), -0.03], white);
        s.text([x(i), -1.15], i, white, 0.29);
      }
      s.line([x(1), 0.53], [x(2), 0.53], aqua, 0.13);
      s.line([x(2), 0.53], [x(2 * n), 0.53], gold, 0.13);
      s.ball([x(2 * n), 0.53], 0.16, gold);
      s.text([0, 1.55], `2 × ${n} = ${2 * n}`, gold, 0.5);
      return [
        `log 2 + log ${n} = log ${n * 2}`,
        '파란 길이와 금색 길이를 이어 붙이면 두 수를 곱한 값의 눈금에 닿아요.',
      ];
    }),
  },

  'alg-03-exp-func': {
    history: lab('복리 계산을 잘게 나누면', '분할 횟수', [1, 32, 4], (s, n) => {
      const v = (i: number) => (1 + 1 / i) ** i;
      const p = (i: number): Point => [
        -3.6 + (7.2 * (i - 1)) / 31,
        -1.75 + 4.7 * (v(i) - 2),
      ];
      s.line([-3.9, 1.626], [3.9, 1.626], gold);
      s.text([2.4, 2.1], 'e ≈ 2.71828', gold);
      s.path(
        series(32, i => p(i + 1)),
        mint
      );
      s.ball(p(n), 0.17, gold);
      return [
        `(1 + 1/${n})^${n} ≈ ${fmt(v(n), 5)}`,
        '원금 1에 연이율 100%를 나누어 적용하는 수학 모형이에요. 횟수가 늘수록 금색 선에 가까워져요.',
      ];
    }),
  },

  'alg-04-log-func': {
    spark: lab('두 배씩 커지는 자극', '두 배가 된 횟수', [0, 6, 4], (s, n) => {
      for (let i = 0; i <= 6; i++) {
        const x = -3.7 + (7.4 * 2 ** i) / 64;
        s.ball([x, 1.06], 0.086, i === n ? gold : aqua);
        s.ball([(i - 3) * 1.23, -1.04], 0.15, i === n ? gold : mint);
        s.line(
          [x, 1.06],
          [(i - 3) * 1.23, -1.04],
          i === n ? gold : muted,
          i === n ? 0.06 : 0.012
        );
        s.text([(i - 3) * 1.23, -1.63], i, white);
      }
      s.text([0, 1.9], '자극의 세기', aqua);
      return [
        `세기 ${2 ** n}배 → log₂(${2 ** n}) = ${n}`,
        '위쪽 눈금에서 같은 비율로 커지는 자극을 로그로 옮기면 아래쪽에서는 같은 간격으로 보입니다.',
      ];
    }),
    history: lab(
      '두 로그 자를 밀어 곱하기',
      '윗자의 시작점',
      [1, 4, 3],
      (s, n) => {
        const scale = (x: number) => -3.7 + Math.log10(x) * 7.4;
        for (const upper of [false, true]) {
          const y = upper ? 0.58 : -0.58;
          const x = scale(upper ? n : 1);
          s.box(
            [(x + 3.92) / 2, y],
            [3.92 - x, 1, 0.23],
            upper ? ink : '#845120'
          );
          for (let i = 1; i <= (upper ? Math.floor(10 / n) : 10); i++) {
            const u = scale(i * (upper ? n : 1));
            s.text([u, y, 0.15], i, white, 0.29);
            s.line(
              [u, y + (upper ? -0.27 : 0.27), 0.15],
              [u, y + (upper ? -0.5 : 0.5), 0.15]
            );
          }
        }
        s.line([scale(2 * n), -1.32], [scale(2 * n), 1.32], gold, 0.055);
        return [
          `${n} × 2 = ${n * 2}`,
          '윗자의 1을 아랫자의 원하는 수에 맞추세요. 윗자의 2 바로 아래에 곱셈 결과가 나타나요.',
        ];
      }
    ),
  },

  'alg-05-trig': {
    spark: lab(
      '두 파동을 더해 소리 지우기',
      '위상 차이(°)',
      [0, 180, 120],
      (s, n) => {
        for (const [y, color, phase] of [
          [1.55, aqua, 0],
          [0.1, violet, rad(n)],
          [-1.45, gold, 0],
        ] as const) {
          s.line([-3.9, y], [3.9, y], ink);
          s.path(
            sample(-3.9, 3.9, x => [
              x,
              y +
                (y < 0
                  ? 0.42 * (Math.sin(x * 2) + Math.sin(x * 2 + rad(n)))
                  : 0.57 * Math.sin(x * 2 + phase)),
            ]),
            color,
            0.057
          );
        }
        return [
          `합성파의 진폭 ≈ ${fmt(2 * Math.cos(rad(n) / 2))}`,
          '위의 두 파형을 더한 결과가 금색 파형이에요. 두 파동의 진폭이 같고 위상 차이가 180°면 완전히 상쇄돼요.',
        ];
      }
    ),
    history: lab(
      '현의 절반에서 사인까지',
      '각도 θ(°)',
      [5, 85, 40],
      (s, n) => {
        const a = rad(n),
          x = 2 * Math.cos(a),
          y = 2 * Math.sin(a);
        s.ring([0, 0], 2, muted);
        s.path(
          [
            [x, y],
            [0, 0],
            [x, -y],
          ],
          white
        );
        s.line([0, 0], [x, 0]);
        s.line([x, -y], [x, y], violet, 0.065);
        s.line([x, 0], [x, y], gold, 0.09);
        s.text([x + 0.87, y / 2], 'sin θ', gold);
        return [
          `반지름 1 · 현 길이의 절반 ≈ ${fmt(y / 2, 3)}`,
          '그림에서 반지름을 1로 보면 중심각 2θ에 대한 현의 절반이 sin θ예요.',
        ];
      },
      { pitch: 0 }
    ),
  },

  'alg-06-trig-graph': {
    spark: lab(
      '다리의 흔들림과 공진',
      '외력 진동수 단계',
      [1, 19, 9],
      (s, n) => {
        const f = n / 10,
          amp = 1 / Math.hypot(1 - f * f, 0.2 * f);
        for (const x of [-3.6, 3.6]) s.box([x, -0.6], [0.45, 3.22, 1.42], ink);
        for (let i = 0; i < 33; i++) {
          const x = -3.52 + i * 0.22;
          s.box(
            [x, amp * 0.32 * Math.cos((x * Math.PI) / 7.2), 0],
            [0.218, 0.19, 1.26],
            i % 2 ? aqua : mint
          );
        }
        s.line([-3.6, 0], [3.6, 0], gold, 0.034);
        return [
          `진동수 비 ${fmt(f)} · 진폭 배율 ${fmt(amp)}`,
          '감쇠가 있는 단순 진동 모형의 최대 변형을 그렸어요. 외력의 진동수가 고유 진동수에 가까워질 때 크게 흔들려요.',
        ];
      }
    ),
    history: lab(
      '사인파로 네모난 파형 만들기',
      '더한 항의 수',
      [1, 16, 4],
      (s, n) => {
        s.path(
          sample(-Math.PI, Math.PI, t => [t * 1.15, t < 0 ? -1.32 : 1.32]),
          muted,
          0.02
        );
        s.path(
          sample(
            -Math.PI,
            Math.PI,
            t => [
              1.15 * t,
              ((1.32 * 4) / Math.PI) *
                series(n, i => Math.sin((2 * i + 1) * t) / (2 * i + 1)).reduce(
                  (a, b) => a + b,
                  0
                ),
            ],
            300
          ),
          gold,
          0.055
        );
        return [
          `가장 높은 주파수는 기본파의 ${2 * n - 1}배`,
          '홀수 배 주파수의 사인파를 차례로 더해 보세요. 평평한 부분이 넓어지고 모서리 근처에는 잔물결이 남아요.',
        ];
      }
    ),
  },

  'alg-07-trig-app': {
    spark: lab(
      '가까운 별과 먼 별의 시차',
      '별까지의 거리',
      [2, 8, 4],
      (s, n) => {
        const star: Point = [0, -1.67 + n * 0.46];
        for (const x of [-1.35, 1.35]) {
          s.line([x, -1.67], star, aqua);
          s.ball([x, -1.67], 0.22, '#5d97ff');
        }
        s.line([-1.35, -1.67], [1.35, -1.67], muted);
        s.ball([0, -1.67], 0.25, gold);
        s.ball(star, 0.15, white);
        s.text([1.24, star[1]], '별');
        s.text([-2.51, -1.64], '지구');
        s.text([2.64, -1.64], '6개월 뒤');
        return [
          `시차각 ≈ ${fmt((Math.atan(1.35 / (n * 0.46)) * 180) / Math.PI, 1)}°`,
          '각도를 크게 과장한 모형이에요. 별이 멀어질수록 두 관측선을 잇는 꼭짓각의 절반이 작아져요.',
        ];
      },
      { theme: 'space' }
    ),
    history: lab(
      '두 변 사이의 각과 맞은편 변',
      '끼인각(°)',
      [20, 160, 90],
      (s, n) => {
        const a = rad(n),
          origin: Point = [-1, -1.17],
          b: Point = [1.8, -1.17],
          c: Point = [-1 + 2.1 * Math.cos(a), -1.17 + 2.1 * Math.sin(a)];
        s.path([b, origin, c], aqua, 0.06);
        s.line(b, c, gold, 0.066);
        s.text([0.4, -1.66], 4);
        s.text([c[0], c[1] + 0.39], 3);
        s.ball(origin, 0.13, white);
        return [
          `맞은편 변 ≈ ${fmt(Math.sqrt(25 - 24 * Math.cos(a)))}`,
          '두 변의 길이는 3과 4예요. 끼인각이 90°일 때 코사인 항이 사라지면서 나머지 변은 5가 돼요.',
        ];
      }
    ),
  },

  'alg-08-seq-arith-geo': {
    spark: lab(
      '체스판의 쌀알 두 배 규칙',
      '칸 번호',
      [1, 64, 8],
      (s, n) => {
        for (let i = 0; i < 64; i++) {
          const x = ((i % 8) - 3.5) * 0.64,
            z = (Math.floor(i / 8) - 3.5) * 0.64;
          s.box(
            [x, -0.1, z],
            [0.63, 0.18, 0.63],
            i === n - 1 ? gold : (i + Math.floor(i / 8)) % 2 ? ink : '#b98954'
          );
          if (i < n) s.ball([x, 0.12, z], i === n - 1 ? 0.21 : 0.105, white);
        }
        return [
          `${n}번째 칸 · ${(BigInt(2) ** BigInt(n - 1)).toLocaleString('ko-KR')}알`,
          '구슬은 채운 칸을 표시해요. 첫 칸은 한 알, 다음 칸부터는 바로 앞 칸의 두 배예요.',
        ];
      },
      { theme: 'table', pitch: 56 }
    ),
    history: lab('가우스의 짝짓기', '앞쪽 수', [1, 50, 3], (s, n) => {
      s.tile(-2.45, 0.55, n, ink, 1.85, 1.6);
      s.tile(2.45, 0.55, 101 - n, ink, 1.85, 1.6);
      s.text([0, 0.55], '+', gold, 0.84);
      s.path(
        [
          [-2.45, -0.47],
          [-2.45, -1.18],
          [2.45, -1.18],
          [2.45, -0.47],
        ],
        gold
      );
      s.text([0, -1.68], '101', gold, 0.51);
      return [
        `${n} + ${101 - n} = 101`,
        '양쪽 끝에서 하나씩 꺼내면 합이 101인 쌍이 50개가 생겨요. 따라서 전체 합은 5,050이에요.',
      ];
    }),
  },

  'alg-09-seq-sum': {
    spark: lab('탁자 밖으로 나가는 블록', '블록 수', [1, 12, 6], (s, n) => {
      s.box([-2.55, -2], [3.29, 0.45, 2], ink);
      let overhang = 0;
      for (let k = n; k >= 1; k--) {
        overhang += 1 / (2 * k);
        s.box(
          [-0.91 + 2.85 * (overhang - 0.5), -1.61 + (n - k) * 0.32],
          [2.85, 0.305, 1.45],
          k % 2 ? gold : aqua
        );
      }
      s.line([-0.91, -2.4, 1], [-0.91, 2.3, 1], white);
      return [
        `돌출 길이 ≈ 블록 ${fmt(overhang, 3)}개 길이`,
        '위에서 k번째 블록의 끝을 아래 받침보다 1/(2k)만큼 내밀었어요. 조금씩 더한 길이가 블록 한 개보다 길어져요.',
      ];
    }),
    history: lab(
      '한 줄로 접어 쓰는 덧셈',
      '마지막 항 n',
      [1, 10, 6],
      (s, n) => {
        for (let i = 0; i < n; i++)
          for (let j = 0; j <= i; j++)
            s.box(
              [(i - (n - 1) / 2) * 0.69, -1.83 + 0.407 * j],
              [0.63, 0.38, 0.64],
              i === n - 1 ? gold : mint
            );
        return [
          `1부터 ${n}까지의 합 = ${(n * (n + 1)) / 2}`,
          '각 기둥의 블록 수가 한 항이에요. 이 모든 항을 더하라는 뜻을 수학자는 Σ 기호로 줄여 써요.',
        ];
      }
    ),
  },

  'alg-10-induction': {
    history: lab('귀납법의 도미노', '넘어지는 순서', [0, 9, 4], (s, n) => {
      for (let i = 8; i >= 0; i--) {
        const x = -3.7 + i * 0.825;
        const a = rad(Math.min(85, Math.max(0, (n - i) * 39)));
        const dx = 2.08 * Math.sin(a),
          dy = 2.08 * Math.cos(a);
        s.line([x, -1.15], [x + dx, -1.15 + dy], i < n ? gold : aqua, 0.275);
        s.ball([x + dx * 0.85, -1.15 + dy * 0.85], 0.061, white);
      }
      s.box([0, -1.47], [8.8, 0.27, 1.24], ink);
      return [
        '첫 번째가 넘어지고, 다음 것도 넘어져요',
        '첫 명제가 참인지 확인하고 k번째가 참이면 k+1번째도 참임을 보이는 두 단계가 수학적 귀납법이에요.',
      ];
    }),
  },
};
