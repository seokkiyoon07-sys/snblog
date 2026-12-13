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

function factorial(n: number): number {
  return n < 2 ? 1 : n * factorial(n - 1);
}
function choose(n: number, k: number) {
  return Math.round(factorial(n) / (factorial(k) * factorial(n - k)));
}
// Reuse the same sequence at each step, including when scrubbing backwards.
function sequence(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const table = { theme: 'table' } as const;
export const probability: Collection = {
  'prob-01-perm': {
    spark: lab(
      '카드의 자리를 정하는 순서',
      '정한 자리',
      [1, 7, 3],
      (s, n) => {
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 1.1;
          s.tile(
            x,
            i < n ? 0.31 : 0,
            i < n ? 'AKQJ987'[i] : '?',
            i < n ? (i % 2 ? red : ink) : '#38594a',
            0.95,
            1.65
          );
          s.text([x, -1.37], i < n ? 7 - i : '·', gold);
        }
        return [
          `앞 ${n}자리 배열 ${fmt(factorial(7) / factorial(7 - n))}가지`,
          '일곱 장으로 줄인 예예요. 한 장을 고를 때마다 다음 자리에 올 수 있는 선택지가 하나씩 줄어요.',
        ];
      },
      table
    ),
    history: lab(
      '곱셈을 줄여 쓴 느낌표',
      '서로 다른 물건 수',
      [1, 7, 4],
      (s, n) => {
        for (let i = 1; i <= n; i++) {
          const x = (i - (n + 1) / 2) * 1.14;
          for (let j = 0; j < i; j++)
            s.ball([x, -1.25 + j * 0.46], 0.21, i === n ? gold : aqua);
          s.text([x, -1.89], i);
        }
        return [
          `${n}! = ${series(n, i => i + 1).join(' × ')} = ${fmt(factorial(n))}`,
          '기둥마다 구슬 하나씩을 고르는 경우의 수를 모두 곱하면 계승 n!이 돼요.',
        ];
      }
    ),
  },

  'prob-02-comb': {
    spark: lab(
      '파스칼 삼각형에서 홀수 찾기',
      '행 수',
      [2, 24, 16],
      (s, n) => {
        const gap = 4.15 / n;
        for (let i = 0; i < n; i++)
          for (let j = 0; j <= i; j++) {
            const odd = choose(i, j) % 2 === 1;
            s.ball(
              [(j - i / 2) * gap * 1.72, ((n - 1) / 2 - i) * gap],
              gap * 0.45,
              odd ? gold : ink
            );
          }
        return [
          `${n}줄 · 홀수는 금색, 짝수는 남색`,
          '각 항을 2로 나눈 나머지만 표시했어요. 줄 수를 늘리면 작은 삼각형이 큰 삼각형 안에 되풀이돼요.',
        ];
      },
      table
    ),
    history: lab(
      '양휘와 파스칼의 덧셈 삼각형',
      '여섯째 행의 자리 k',
      [1, 5, 3],
      (s, n) => {
        for (let i = 0; i <= 6; i++)
          for (let j = 0; j <= i; j++) {
            const parent = i === 5 && (j === n || j === n - 1);
            s.tile(
              (j - i / 2) * 1.05,
              1.98 - i * 0.66,
              choose(i, j),
              parent ? mint : i === 6 && j === n ? gold : ink,
              0.9,
              0.56
            );
          }
        return [
          `${choose(5, n - 1)} + ${choose(5, n)} = ${choose(6, n)}`,
          '맨 위를 0행으로 두었어요. 금색 자리는 바로 위의 초록색 두 수를 더한 값이에요.',
        ];
      }
    ),
  },

  'prob-03-prob-intro': {
    spark: lab('교실에서 생일이 겹칠 확률', '학생 수', [2, 50, 23], (s, n) => {
      let different = 1;
      for (let i = 0; i < n; i++) {
        different *= (365 - i) / 365;
        const x = -3.46 + (i % 10) * 0.77,
          y = 1.72 - Math.floor(i / 10) * 0.77;
        s.box([x, y - 0.18], [0.49, 0.28, 0.53], ink);
        s.ball([x, y + 0.11], 0.19, i === n - 1 ? gold : aqua);
      }
      s.line([-3.65, -2.13], [3.65, -2.13], muted, 0.105);
      s.line([-3.65, -2.13], [3.65 - 7.3 * different, -2.13], gold, 0.115);
      s.line([0, -2.34], [0, -1.93], white);
      return [
        `${(n * (n - 1)) / 2}쌍 · 겹칠 확률 ${fmt(100 * (1 - different), 1)}%`,
        '생일이 독립이고 365일에 고르게 분포한다고 가정했어요. 모두 다른 확률을 1에서 빼면 금색 막대가 23명에서 절반을 넘어요.',
      ];
    }),
    history: lab(
      '중단된 승부를 공정하게 나누기',
      '가상 결과 번호',
      [1, 4, 3],
      (s, n) => {
        ['AA', 'AB', 'BA', 'BB'].forEach((word, i) => {
          const x = (i - 1.5) * 1.95;
          s.tile(
            x,
            i === n - 1 ? 0.44 : 0,
            word,
            i === 3 ? violet : ink,
            1.51,
            1.44
          );
          s.text(
            [x, -1.27],
            i === 3 ? 'B 승' : 'A 승',
            i === n - 1 ? gold : white
          );
        });
        return [
          'A의 몫 48 · B의 몫 16',
          '3승을 먼저 하면 이기는 경기에서 현재 2 대 1이에요. 승률이 같은 두 사람의 다음 두 판을 가정하면 네 가지 중 세 가지에서 A가 먼저 3승에 닿아요.',
        ];
      }
    ),
  },

  'prob-04-cond-prob': {
    spark: lab(
      '양성 결과 안에서 다시 세기',
      '천 명당 해당 인원',
      [1, 20, 1],
      (s, n) => {
        const yes = 99 * n,
          no = 1000 - n,
          w = (7.6 * yes) / (yes + no);
        s.box([-3.8 + w / 2, 0], [w, 1.28, 0.78], gold);
        s.box([w / 2, 0], [7.6 - w, 1.28, 0.78], aqua);
        s.text([-1.96, 1.47], '참양성 ' + fmt(yes), gold);
        s.text([1.96, 1.47], '위양성 ' + fmt(no), aqua);
        s.text([0, -1.44], '전체 양성 ' + fmt(yes + no), white);
        return [
          `양성 중 참양성 ≈ ${fmt((100 * yes) / (yes + no), 1)}%`,
          '본문의 가상 검사에서 민감도와 특이도는 각각 99%예요. 10만 명 중 양성으로 나온 사람만 모아 금색 부분의 비율을 비교하세요.',
        ];
      }
    ),
    history: lab(
      '관측할수록 달라지는 믿음',
      '연속 앞면 횟수',
      [0, 8, 2],
      (s, n) => {
        const p = 0.75 ** n / (0.75 ** n + 0.5 ** n);
        for (const [i, v] of [1 - p, p].entries()) {
          const x = i ? 1.78 : -1.78;
          s.cylinder([x, -1.45 + v * 1.62], 0.82, v * 3.24, i ? gold : aqua);
          s.text([x, -2], i ? '앞면 확률 ¾' : '앞면 확률 ½');
        }
        return [
          `두 번째 동전을 골랐을 확률 ≈ ${fmt(100 * p, 1)}%`,
          '두 동전 중 하나를 같은 확률로 골라 계속 던져요. 앞면만 연달아 관측하면 앞면 확률이 높은 동전 쪽으로 무게가 실려요.',
        ];
      }
    ),
  },

  'prob-05-prob-dist': {
    spark: lab(
      '룰렛의 초록색 한 칸',
      '초록 칸 수',
      [0, 2, 1],
      (s, n) => {
        const count = 36 + n;
        for (let i = 0; i < count; i++) {
          const a = (tau * i) / count;
          const p = circle(0, 0, 2.01, a);
          s.ball(p, 0.153, i >= 36 ? mint : i % 2 ? '#56617c' : red);
        }
        s.ring([0, 0], 1.68, gold);
        s.ball([0, 0], 0.57, gold);
        s.text([0, 0], count, white, 0.44);
        return [
          `한 판의 순기댓값 ${fmt(-n / count, 4)}`,
          '빨간색 18칸이면 +1, 나머지 칸이면 −1로 정했어요. 초록색 칸을 더하면 두 결과의 확률 차이가 생겨요.',
        ];
      },
      table
    ),
    history: lab(
      '주사위의 평균은 어디로 갈까?',
      '던진 횟수',
      [1, 120, 40],
      (s, n) => {
        const random = sequence(714),
          points: Point[] = [];
        let sum = 0;
        for (let i = 1; i <= n; i++) {
          sum += 1 + Math.floor(random() * 6);
          points.push([-3.8 + (i * 7.6) / 120, (sum / i - 3.5) * 0.8]);
        }
        s.line([-3.9, 0], [3.94, 0], gold);
        s.path(points, aqua, 0.046);
        s.ball(points[n - 1], 0.13, aqua);
        s.text([2.27, 1.53], '기댓값 3.5', gold);
        return [
          `${n}회까지의 평균 ${fmt(sum / n, 3)}`,
          '공정한 주사위를 던진 한 가지 모의 기록이에요. 시행 횟수가 커질수록 평균이 기댓값 주변에 모이는 경향이 있어요.',
        ];
      }
    ),
  },

  'prob-06-normal-dist': {
    history: lab(
      '동전 던지기와 종 모양 곡선',
      '동전 수',
      [2, 24, 12],
      (s, n) => {
        const values = series(n + 1, i => choose(n, i) / 2 ** n);
        s.bars(values, Math.floor(n / 2));
        const peak = Math.max(...values);
        s.path(
          sample(0, n, x => [
            ((x - n / 2) * 7.5) / (n + 1),
            -1.58 +
              (3.25 * Math.exp((-2 * (x - n / 2) ** 2) / n)) /
                (Math.sqrt((Math.PI * n) / 2) * peak),
            0.42,
          ]),
          white,
          0.046
        );
        return [
          `앞면 횟수의 평균 ${n / 2}회`,
          '공정한 동전의 앞면 횟수별 확률과 정규분포 근사 곡선을 겹쳤어요. 동전 수를 바꿔 두 모양을 비교해 보세요.',
        ];
      }
    ),
  },

  'prob-07-estimation': {
    spark: lab(
      '일련번호로 전체 수량 짐작하기',
      '표본 수',
      [1, 8, 5],
      (s, n) => {
        const samples = [38, 152, 226, 57, 125, 267, 93, 201].slice(0, n);
        const max = Math.max(...samples);
        s.line([-3.86, -1.16], [3.86, -1.16], white);
        samples.forEach((v, i) => {
          const x = (i - (n - 1) / 2) * 1.05;
          s.tile(x, 1.06, v, v === max ? gold : ink, 0.96, 0.88);
          const p: Point = [(v / 276) * 7.72 - 3.86, -1.16];
          s.line([x, 0.57], p, muted);
          s.ball(p, 0.126, v === max ? gold : aqua);
        });
        s.text([-3.86, -1.7], 1);
        s.text([3.86, -1.7], 276);
        return [
          `최댓값 ${max} → 전체 추정치 ${fmt(max + max / n - 1, 1)}`,
          '1부터 276까지 번호가 붙은 물건에서 중복 없이 뽑은 예시예요. 최댓값에 평균 빈칸 수를 더해 실제 총수와 비교해 보세요.',
        ];
      }
    ),
    history: lab(
      '여러 표본으로 만든 신뢰구간',
      '강조할 표본 번호',
      [1, 10, 4],
      (s, n) => {
        const centers = [
          -0.68, 0.92, -0.34, 0.31, 0.51, 1.94, -0.52, -1, 0.32, -0.17,
        ];
        s.line([0, -2.23], [0, 2.23], gold, 0.05);
        centers.forEach((x, i) => {
          const y = 1.89 - 0.42 * i;
          const color = Math.abs(x) > 1.3 ? red : i === n - 1 ? mint : muted;
          s.line(
            [x - 1.3, y],
            [x + 1.3, y],
            color,
            i === n - 1 ? 0.105 : 0.041
          );
          s.ball([x, y], i === n - 1 ? 0.135 : 0.078, color);
        });
        return [
          `${n}번째 구간 · 모평균 ${Math.abs(centers[n - 1]) <= 1.3 ? '포함' : '미포함'}`,
          '금색 선은 고정된 모평균이에요. 표본을 바꾸면 구간이 움직여요. 95%는 이 절차를 아주 많이 반복할 때의 장기적인 포함 비율이에요.',
        ];
      }
    ),
  },
};
