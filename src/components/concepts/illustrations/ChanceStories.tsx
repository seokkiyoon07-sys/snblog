'use client';
import { useState } from 'react';
import { Choices, Range, ui, list, fmt } from './StoryTools';
import { Shuffle, PackageOpen } from 'lucide-react';
import css from './ChanceStories.module.css';

function shuffled(n: number) {
  const items = list(n, i => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
const suits = ['♠', '♥', '♣', '♦'];
const ranks = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];
export function Deck() {
  const [cards, set] = useState(() => list(52, i => i)),
    [locked, lock] = useState(0);
  const ways = list(52 - locked, i => BigInt(i + 1)).reduce(
    (v, k) => v * k,
    BigInt(1)
  );
  return (
    <section className={css.deck}>
      <div className={ui.pad}>
        <h3>앞자리를 고정하고 나머지 섞기</h3>
        <div className={css.cards}>
          {cards.map((c, i) => (
            <i
              key={c}
              data-red={Math.floor(c / 13) % 2 === 1}
              data-hold={i < locked}
            >
              {ranks[c % 13]}
              <span>{suits[Math.floor(c / 13)]}</span>
            </i>
          ))}
        </div>
        <Range
          title="앞에서 고정"
          min={0}
          max={52}
          value={locked}
          change={lock}
          unit="장"
        />
        <button
          className={ui.go}
          type="button"
          disabled={locked >= 51}
          onClick={() =>
            set([
              ...cards.slice(0, locked),
              ...shuffled(52 - locked).map(i => cards[locked + i]),
            ])
          }
        >
          <Shuffle size={16} />
          　나머지 {52 - locked}장 섞기
        </button>
        <p>
          가능한 배열은 <b>{52 - locked}!</b> =
        </p>
        <strong className={css.big}>{ways.toLocaleString('ko-KR')}</strong>
      </div>
    </section>
  );
}
export function Triangle() {
  const [rows, size] = useState(32);
  const [mod, set] = useState(2);
  const grid: number[][] = [[1]];
  for (let r = 1; r < rows; r++)
    grid.push(
      list(
        r + 1,
        i => ((grid[r - 1][i - 1] ?? 0) + (grid[r - 1][i] ?? 0)) % mod
      )
    );
  const step = 500 / rows;
  return (
    <section className={css.triangle}>
      <div className={ui.pad}>
        <h3>나누어떨어지는 자리를 비워 보면?</h3>
        <svg
          viewBox="0 0 520 450"
          role="img"
          aria-label="파스칼 삼각형의 나머지 패턴"
        >
          {grid.map((row, r) => (
            <g key={r}>
              {row.map((v, i) => (
                <circle
                  key={i}
                  cx={260 + (i - r / 2) * step}
                  cy={10 + r * step * 0.866}
                  r={step * 0.423}
                  fill={
                    ['#25334b', '#ffdf71', '#47e5c5', '#ba9bff', '#ff957e'][v]
                  }
                />
              ))}
            </g>
          ))}
        </svg>
        <Choices
          items={['2로 나누기', '3으로 나누기', '5로 나누기']}
          value={[2, 3, 5].indexOf(mod)}
          select={i => set([2, 3, 5][i])}
        />
        <Range title="행 개수" min={4} max={56} value={rows} change={size} />
        <p>
          {mod === 2
            ? '홀수만 금색으로 남기면 작은 삼각형이 큰 삼각형 속에 반복돼요.'
            : '짙은 남색은 나머지 0, 다른 색은 나머지마다 다르게 표시했어요.'}
        </p>
      </div>
    </section>
  );
}
function birthday(day: number) {
  const date = new Date(Date.UTC(2025, 0, day + 1));
  return date.getUTCMonth() + 1 + '/' + date.getUTCDate();
}
export function Classmates() {
  const [people, change] = useState(23);
  const [days, assign] = useState<number[]>([]);
  const [stats, set] = useState({ n: 0, overlap: 0 });
  const prob = 1 - list(people, i => 1 - i / 365).reduce((p, v) => p * v, 1);
  const repeated = [...new Set(days.filter((d, i) => days.indexOf(d) !== i))];
  function experiment(times: number) {
    let same = 0;
    let last: number[] = [];
    for (let i = 0; i < times; i++) {
      last = list(people, () => Math.floor(Math.random() * 365));
      if (new Set(last).size < people) same++;
    }
    assign(last);
    set({ n: stats.n + times, overlap: stats.overlap + same });
  }
  return (
    <section className={css.classroom}>
      <div className={ui.pad}>
        <div className={css.blackboard}>
          우리 반 {people}명　·　생일이 겹칠 확률 <b>{fmt(prob * 100, 1)}%</b>
        </div>
        <div className={css.desks}>
          {list(people, i => (
            <div key={i} data-match={repeated.includes(days[i])}>
              {days.length ? birthday(days[i]) : i + 1 + '번'}
            </div>
          ))}
        </div>
        <Range
          title="학생 수"
          min={2}
          max={45}
          value={people}
          change={n => {
            change(n);
            assign([]);
            set({ n: 0, overlap: 0 });
          }}
          unit="명"
        />
        <div className={ui.row}>
          <button className={ui.go} type="button" onClick={() => experiment(1)}>
            생일 뽑기
          </button>
          <button type="button" onClick={() => experiment(100)}>
            100개 반 실험
          </button>
        </div>
        <p role="status">
          {stats.n
            ? '마지막 반에서 ' +
              (repeated.length
                ? repeated.map(birthday).join(', ') + ' 생일이 겹쳤어요.'
                : '모두 생일이 달라요.') +
              '　누적 ' +
              stats.overlap +
              ' / ' +
              stats.n +
              '개 반에서 겹쳤어요.'
            : '365일이 같은 확률로 나온다고 가정해요. 지금 비교할 수 있는 학생 쌍은 ' +
              (people * (people - 1)) / 2 +
              '쌍이에요.'}
        </p>
      </div>
    </section>
  );
}
export function Screening() {
  const [patients, set] = useState(1);
  const [filtered, filter] = useState(true);
  const yes = patients * 100,
    no = 100000 - yes,
    a = patients * 99,
    b = 1000 - patients;
  const ratio = (100 * a) / (a + b);
  return (
    <section className={css.screen}>
      <div className={ui.pad}>
        <h3>양성인 사람만 다시 세기</h3>
        <Range
          title="1,000명 중 해당 인원"
          min={1}
          max={20}
          value={patients}
          change={set}
        />
        <Choices
          items={['전체 10만 명', '양성 결과만']}
          value={Number(filtered)}
          select={i => filter(!!i)}
        />
        <div className={css.samples}>
          <div>
            질환 있음
            <br />
            <strong>{fmt(filtered ? a : yes)}명</strong>
          </div>
          <div>
            질환 없음
            <br />
            <strong>{fmt(filtered ? b : no)}명</strong>
          </div>
        </div>
        <div className={css.proportion}>
          <i style={{ width: (filtered ? ratio : yes / 1000) + '%' }} />
        </div>
        <h4>
          {filtered ? '양성 중 실제 해당 비율' : '전체 중 실제 해당 비율'}　
          <b>{fmt(filtered ? ratio : yes / 1000, 2)}%</b>
        </h4>
        <p>
          {filtered
            ? '질환이 있는 사람의 99%와 없는 사람의 1%가 양성이에요. ' +
              a +
              ' ÷ (' +
              a +
              ' + ' +
              b +
              ')로 계산해요.'
            : '10만 명을 두 집단으로 나눴어요. 양성 결과만 남기면 두 집단의 비율이 어떻게 달라질까요?'}
        </p>
        <small>민감도와 특이도를 모두 99%로 정한 가상 확률 실험입니다.</small>
      </div>
    </section>
  );
}
export function Roulette() {
  const [zeros, set] = useState(1);
  const [angle, spin] = useState(0);
  const [record, update] = useState({ wins: 0, rounds: 0 });
  const count = 36 + zeros;
  function run(n: number) {
    let wins = 0,
      slot = 0;
    for (let i = 0; i < n; i++) {
      slot = Math.floor(Math.random() * count);
      if (slot >= zeros && (slot - zeros) % 2 === 0) wins++;
    }
    update({ wins: record.wins + wins, rounds: record.rounds + n });
    spin(angle - (angle % 360) + 1440 - (360 * (slot + 0.5)) / count);
  }
  return (
    <section className={css.wheel}>
      <div className={css.wheelFrame}>
        <div
          className={css.disc}
          style={{
            background:
              'repeating-conic-gradient(' +
              list(
                count,
                i =>
                  (i < zeros
                    ? '#19975e'
                    : (i - zeros) % 2
                      ? '#14212e'
                      : '#ba2d41') +
                  ' ' +
                  (i * 360) / count +
                  'deg ' +
                  ((i + 1) * 360) / count +
                  'deg'
              ).join(',') +
              ')',
            transform: 'rotate(' + angle + 'deg)',
          }}
        >
          {list(count, i => (
            <span
              key={i}
              style={{
                transform: 'rotate(' + ((i + 0.5) * 360) / count + 'deg)',
              }}
            >
              {i < zeros ? (i ? '00' : '0') : i - zeros + 1}
            </span>
          ))}
        </div>
      </div>
      <div className={ui.pad}>
        <h3>초록 칸의 효과</h3>
        <Choices
          items={['없음', '0', '0과 00']}
          value={zeros}
          select={v => {
            set(v);
            update({ wins: 0, rounds: 0 });
            spin(0);
          }}
        />
        <p>
          빨강이면 +1점, 나머지는 −1점
          <br />한 판 기댓값 <b>{fmt(-zeros / count, 4)}점</b>
        </p>
        <div className={ui.row}>
          <button type="button" onClick={() => run(1)}>
            한 번
          </button>
          <button type="button" onClick={() => run(1000)}>
            1,000회 모의실험
          </button>
        </div>
        <strong>
          {fmt(record.rounds)}판 · 누적 {fmt(2 * record.wins - record.rounds)}점
        </strong>
        <small>
          색깔별 칸 수만 실제와 맞춘 모형이에요. 여러 번 돌리면 마지막 칸을 보여
          줍니다.
        </small>
      </div>
    </section>
  );
}
export function Serials() {
  const [ids, set] = useState([38, 84, 147, 226]);
  const [show, reveal] = useState(false);
  const total = 276;
  const max = Math.max(...ids),
    estimate = max + max / ids.length - 1;
  return (
    <section className={css.archive}>
      <div className={ui.pad}>
        <h3>물류 창고의 마지막 번호는?</h3>
        <p>1번부터 차례로 번호를 붙인 상자에서 중복 없이 골라 보세요.</p>
        <div className={css.boxes}>
          {ids.map(id => (
            <i key={id} data-max={id === max}>
              № {String(id).padStart(3, '0')}
            </i>
          ))}
        </div>
        <div className={ui.row}>
          <button
            className={ui.go}
            type="button"
            onClick={() => {
              const more = shuffled(total).find(i => !ids.includes(i + 1))! + 1;
              set([...ids, more]);
            }}
            disabled={ids.length >= 12}
          >
            <PackageOpen size={16} /> 한 상자 더
          </button>
          <button
            type="button"
            onClick={() => {
              set(
                shuffled(total)
                  .slice(0, 3)
                  .map(i => i + 1)
              );
              reveal(false);
            }}
          >
            다시 뽑기
          </button>
        </div>
        <p>
          가장 큰 번호 + 평균 빈칸 수<br />
          {max} + ({max} ÷ {ids.length} − 1) ≈ <b>{fmt(estimate, 1)}개</b>
        </p>
        <button type="button" onClick={() => reveal(!show)}>
          {show
            ? '실제 ' +
              total +
              '개 · 오차 ' +
              fmt(Math.abs(total - estimate), 1) +
              '개'
            : '실제 수량 확인'}
        </button>
      </div>
    </section>
  );
}
