'use client';
import { useState, useEffect } from 'react';
import {
  RotateCcw,
  Check,
  Play,
  Undo2,
  Film,
  MountainSnow,
  Orbit,
  Cat,
  Music,
  Ghost,
  Flower2,
} from 'lucide-react';
import { solution } from './algebra';
import styles from './Puzzles.module.css';

const cards = [
  ['A', '8', '모음이라서 뒷면이 짝수인지 봐야 해요.'],
  ['K', '3', '자음에는 숫자 조건이 없어요.'],
  ['4', 'P', '짝수 뒤에 자음이 와도 규칙에 맞아요.'],
  ['7', 'E', '홀수 뒤에 모음이 숨어 있었어요. 규칙이 깨졌죠.'],
];
export function Wason() {
  const [chosen, setChosen] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const right =
    chosen.length === 2 && chosen.includes('A') && chosen.includes('7');
  return (
    <figure className={styles.table} aria-label="웨이슨의 카드 실험">
      <strong>“모음 뒤에는 반드시 짝수가 있다.”</strong>
      <p>규칙을 검증하는 데 꼭 필요한 카드만 골라 보세요.</p>
      <div className={styles.hand}>
        {cards.map(([front, back]) => {
          const selected = chosen.includes(front);
          return (
            <button
              key={front}
              type="button"
              disabled={show}
              aria-pressed={selected}
              aria-label={show ? front + ' 뒷면 ' + back : front}
              data-flip={show}
              onClick={() =>
                setChosen(
                  selected
                    ? chosen.filter(k => k !== front)
                    : [...chosen, front]
                )
              }
            >
              <span>
                <b>{front}</b>
                <b>
                  {back}
                  <small>{front}의 뒷면</small>
                </b>
              </span>
              {selected && <Check size={20} />}
            </button>
          );
        })}
      </div>
      <button
        className={styles.turn}
        type="button"
        disabled={!show && !chosen.length}
        onClick={() => {
          if (show) setChosen([]);
          setShow(!show);
        }}
      >
        {show ? '다시 고르기' : '뒷면 확인하기 · ' + chosen.length + '장'}
      </button>
      {show && (
        <div className={styles.explain} role="status">
          <strong>
            {right ? '두 장 모두 찾았어요!' : '꼭 확인할 두 장은 A와 7이에요.'}
          </strong>
          {cards.map(([front, , why]) => (
            <p key={front}>
              <b>{front}</b> {why}
            </p>
          ))}
        </div>
      )}
    </figure>
  );
}

export function Hanoi() {
  const [history, setHistory] = useState([solution[0]]);
  const [lift, setLift] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const pegs = history[history.length - 1],
    count = history.length - 1;
  const done = pegs[2].length === 4;
  function reset() {
    setHistory([solution[0]]);
    setError('');
    setLift(null);
    setDemo(false);
  }
  function choose(i: number) {
    setError('');
    if (lift === null) {
      if (pegs[i].length) setLift(i);
      else setError('원반이 있는 기둥을 먼저 선택하세요.');
      return;
    }
    if (lift !== i) {
      const next = pegs.map(peg => peg.slice());
      const disk = next[lift].pop()!;
      if (next[i].length && next[i][next[i].length - 1] < disk) {
        setError('큰 원반은 작은 원반 위에 놓을 수 없어요.');
        return;
      }
      next[i].push(disk);
      setHistory([...history, next]);
    }
    setLift(null);
  }
  useEffect(() => {
    if (!demo) return;
    if (done) {
      setDemo(false);
      return;
    }
    const id = setTimeout(() => setHistory(solution.slice(0, count + 2)), 820);
    return () => clearTimeout(id);
  }, [count, done, demo]);
  return (
    <figure className={styles.temple} aria-label="하노이의 탑">
      <header>
        <strong>황금 원반을 C로 옮기세요</strong>
        <span>{count}회 이동</span>
      </header>
      <div className={styles.pegs}>
        {pegs.map((peg, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={lift === i}
            disabled={demo || done}
            onClick={() => choose(i)}
            aria-label={'ABC'[i] + ' 기둥 · ' + peg.length + '개'}
          >
            <span>{'ABC'[i]}</span>
            {peg.map((d, j) => (
              <i
                key={d}
                style={{
                  width: 20 + d * 16 + '%',
                  bottom:
                    (lift === i && j === peg.length - 1 ? 79 : 5 + j * 13) +
                    '%',
                }}
              >
                {d}
              </i>
            ))}
          </button>
        ))}
      </div>
      <p role="status">
        {done
          ? '완성! ' +
            (count === 15
              ? '최소 횟수 7 + 1 + 7 = 15회예요.'
              : '최소 이동 기록은 15회예요.')
          : demo
            ? count < 7
              ? '먼저 위쪽 원반 세 개를 B로 옮겨요.'
              : count === 7
                ? '이제 가장 큰 원반을 C로 옮겨요.'
                : '남은 세 개를 C로 옮기면 돼요.'
            : error ||
              (lift === null
                ? '기둥을 눌러 맨 위 원반을 들어 보세요.'
                : '내려놓을 기둥을 고르세요. 같은 기둥을 누르면 취소돼요.')}
      </p>
      <footer>
        <button type="button" onClick={reset}>
          <RotateCcw size={15} />
          처음
        </button>
        <button
          type="button"
          disabled={demo || !count}
          onClick={() => {
            setHistory(history.slice(0, -1));
            setLift(null);
            setError('');
          }}
        >
          <Undo2 size={15} />한 수 뒤로
        </button>
        <button
          type="button"
          onClick={() => {
            if (demo) setDemo(false);
            else {
              reset();
              setDemo(true);
            }
          }}
        >
          <Play size={15} />
          {demo ? '직접 계속하기' : '15수 시범'}
        </button>
      </footer>
    </figure>
  );
}

const movies = [
  ['설산', MountainSnow, '#226da9'],
  ['궤도', Orbit, '#6254bf'],
  ['야옹', Cat, '#c66030'],
  ['재즈', Music, '#9a3865'],
  ['유령', Ghost, '#4b5369'],
  ['화원', Flower2, '#168678'],
] as const;
export function Movies() {
  const [mine, setMine] = useState([0, 1, 4]);
  const friend = [0, 2, 4, 5];
  const both = mine.filter(i => friend.includes(i)).length;
  const all = mine.length + friend.length - both;
  return (
    <figure className={styles.movies} aria-label="영화 취향 비교">
      <header>
        <strong>
          <Film size={20} />
          같이 본 영화 찾기
        </strong>
        <span>취향 일치도 {Math.round((both / all) * 100)}%</span>
      </header>
      <p>
        민수가 본 영화에는 별표가 있어요. 내가 본 영화를 눌러 표시해 보세요.
      </p>
      <div>
        {movies.map(([name, Icon, color], i) => (
          <button
            type="button"
            key={name}
            style={{
              background: 'linear-gradient(150deg,' + color + ',#141221)',
            }}
            aria-pressed={mine.includes(i)}
            onClick={() =>
              setMine(
                mine.includes(i) ? mine.filter(j => i !== j) : [...mine, i]
              )
            }
          >
            <small>{friend.includes(i) ? '★ 민수' : ''}</small>
            <Icon size={38} />
            <b>{name}</b>
            <span>{mine.includes(i) ? '✓ 봤어요' : '추가 +'}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite">
        둘 다 본 영화 <b>{both}편</b> ÷ 한 명이라도 본 영화 <b>{all}편</b> ={' '}
        {(both / all).toFixed(2)}
      </p>
    </figure>
  );
}
