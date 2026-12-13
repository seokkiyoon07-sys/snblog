'use client';
import { Fragment, useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  MessagesSquare,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  initialScores,
  outgoing,
  pages,
  redistribute,
  transition,
} from './pageRankMath';
import s from './PageRankLab.module.css';

const ids = ['A', 'B', 'C'];
const icons = [BookOpen, MessagesSquare, NotebookPen];
// Endpoints follow the card bounds in the 400 × 290 drawing.
const positions = [
  [88, 145],
  [284, 65],
  [284, 225],
];
const paths: Record<string, string> = {
  AB: 'M 88 102 C 88 23 141 45 214 45',
  BA: 'M 217 80 C 179 80 167 127 155 127',
  AC: 'M 88 188 C 88 267 141 245 214 245',
  CA: 'M 217 211 C 179 211 167 163 155 163',
  CC: 'M 315 183 C 317 120 388 127 388 205 Q 388 225 354 225',
};
const prob = (x: number) => Number(x.toFixed(3)).toString();
const pct = (x: number) => (x * 100).toFixed(2) + '%';

function WebMap({
  scores,
  focus,
  select,
}: {
  scores: number[];
  focus: number;
  select: (n: number) => void;
}) {
  return (
    <div className={s.web}>
      <div className={s.map}>
        <svg viewBox="0 0 400 290" aria-hidden="true">
          {outgoing.flatMap((links, i) =>
            links.map(j => {
              const name = ids[i] + ids[j],
                active = j === focus;
              const d = paths[name];
              const tip =
                name === 'CC'
                  ? [354, 225]
                  : name === 'BA'
                    ? [155, 127]
                    : name === 'CA'
                      ? [155, 163]
                      : name === 'AB'
                        ? [214, 45]
                        : [214, 245];
              const reverse = name === 'BA' || name === 'CA' || name === 'CC';
              return (
                <g key={name} className={active ? s.activeEdge : s.edge}>
                  <path
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={active ? 2.8 : 1.8}
                  />
                  <path
                    transform={
                      'translate(' +
                      tip.join(' ') +
                      ') rotate(' +
                      (reverse ? 180 : 0) +
                      ')'
                    }
                    d="M 4 0 L -6 -5 L -6 5 Z"
                    fill="currentColor"
                  />
                  {active && (
                    <circle
                      className={s.pulse}
                      r={links.length === 1 ? 4.5 : 3.5}
                      fill="#f5ffff"
                    >
                      <animateMotion
                        dur="1.65s"
                        path={d}
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                </g>
              );
            })
          )}
        </svg>
        {pages.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              className={s.page}
              aria-pressed={focus === i}
              aria-label={ids[i] + ' ' + name + '의 유입 점수'}
              type="button"
              onClick={() => select(i)}
              style={{
                left: positions[i][0] / 4 + '%',
                top: positions[i][1] / 2.9 + '%',
              }}
            >
              <span className={s.chrome}>
                <i />
                <i />
                <i />
                <span>{ids[i]}</span>
              </span>
              <span className={s.site}>
                <Icon aria-hidden size={15} />
                {name}
              </span>
              <strong>{pct(scores[i])}</strong>
            </button>
          );
        })}
      </div>
      <p>페이지를 눌러 들어오는 링크를 살펴보세요.</p>
    </div>
  );
}
const start = () => ({ scores: initialScores(), step: 0 });
export function PageRankLab() {
  const [focus, select] = useState(0);
  const [random, toggle] = useState(true);
  const [{ scores, step }, set] = useState(start);
  const [playing, play] = useState(false);
  const jump = random ? 0.15 : 0;
  const matrix = transition(jump);
  const next = redistribute(matrix, scores);
  const current = ids[focus];
  useEffect(() => {
    if (!playing) return;
    const m = transition(jump);
    let remaining = 10;
    const timer = window.setInterval(() => {
      set(({ scores, step }) => ({
        scores: redistribute(m, scores),
        step: step + 1,
      }));
      if (--remaining === 0) {
        clearInterval(timer);
        play(false);
      }
    }, 1250);
    return () => clearInterval(timer);
  }, [playing, jump]);
  function reset() {
    play(false);
    set(start());
  }
  const description = [
    'B는 유일한 링크로, C는 두 링크 중 하나로 A를 가리켜요.',
    'B를 가리키는 링크는 A에서 오는 하나뿐이에요.',
    'C는 A의 점수 일부를 받고 자기 자신에게도 링크를 걸어요.',
  ];
  return (
    <figure
      id="page-rank"
      data-unit-activity="페이지랭크"
      className={s.lab}
      aria-label="페이지랭크 행렬 실험"
    >
      <div className={s.head}>
        <div>
          <span>PageRank　/　{step}회 이동</span>
          <h3>한 번 더 이동하면 점수는 어디로 갈까요?</h3>
        </div>
        <button
          className={s.toggle}
          type="button"
          aria-pressed={random}
          onClick={() => {
            reset();
            toggle(!random);
          }}
        >
          <Shuffle size={15} aria-hidden />
          임의 이동 {random ? '15%' : '없음'}
          <i />
        </button>
      </div>
      <div className={s.pane}>
        <WebMap scores={scores} focus={focus} select={select} />
        <div className={s.math}>
          <div className={s.rule}>
            {random ? (
              <>
                <b>링크 85%</b>
                <span>+</span>
                <b>임의 이동 15%</b>
              </>
            ) : (
              <b>링크만 따라가기 100%</b>
            )}
          </div>
          <p>
            {random
              ? '15%를 세 곳에 나누면 각 칸에 0.05가 더해져요. 링크가 두 개인 A에서 B로 갈 확률은 0.85 ÷ 2 + 0.05 = 0.475예요.'
              : '각 페이지의 점수를 나가는 링크 수로 나눠요. 위 그림과 같은 조건이에요.'}
          </p>
          <div
            className={s.equation}
            aria-label="이동 행렬 곱하기 현재 점수는 다음 점수"
          >
            <div className={s.matrix}>
              <div className={s.mTitle}>
                이동 행렬 <i>M</i>
              </div>
              <div className={s.row}>
                <span />
                {ids.map(id => (
                  <span key={id}>{id}</span>
                ))}
              </div>
              {matrix.map((row, i) => (
                <button
                  type="button"
                  key={i}
                  className={s.row}
                  aria-label={ids[i] + '행 보기'}
                  aria-pressed={focus === i}
                  onClick={() => select(i)}
                >
                  <b>{ids[i]}</b>
                  {row.map((v, j) => (
                    <span key={j}>{prob(v)}</span>
                  ))}
                </button>
              ))}
            </div>
            {[scores, next].map((vector, index) => (
              <Fragment key={index}>
                <div className={s.op}>{index ? '=' : '×'}</div>
                <div className={s.vector}>
                  <div className={s.mTitle}>{index ? '다음' : '현재'}</div>
                  <div className={s.symbol}>
                    v<sub>{index ? 'n+1' : 'n'}</sub>
                  </div>
                  {vector.map((v, i) => (
                    <span key={i} data-mark={index === 1 && focus === i}>
                      {pct(v)}
                    </span>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
          <p className={s.hint}>
            열은 <b>출발</b>, 행은 <b>도착</b>이에요. 각 열의 합은 1입니다.
          </p>
        </div>
      </div>
      <div className={s.explain}>
        <div>
          <strong>{current}가 받을 점수</strong>
          <span>{description[focus]}</span>
        </div>
        <div className={s.terms} aria-live={playing ? 'off' : 'polite'}>
          {matrix[focus].map((v, j) => (
            <div key={j}>
              <span>{ids[j]}에서</span>
              <b>
                {prob(v)} × {pct(scores[j])}
              </b>
            </div>
          ))}
          <div>
            <span>다음 {current}</span>
            <b>{pct(next[focus])}</b>
          </div>
        </div>
      </div>
      <div className={s.actions}>
        <button type="button" onClick={reset}>
          <RotateCcw size={15} />
          처음
        </button>
        <button
          type="button"
          aria-pressed={playing}
          onClick={() => play(!playing)}
        >
          {playing ? (
            <>
              <Pause size={15} />
              일시 정지
            </>
          ) : (
            <>
              <Play size={15} />
              10회 연속
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            play(false);
            set({ scores: next, step: step + 1 });
          }}
        >
          한 번 이동
          <ArrowRight size={16} />
        </button>
      </div>
      <figcaption>
        세 페이지로 단순화한 모형입니다. 임의 이동 설정을 바꾸면 같은 점수에서
        다시 시작해요. 표시값은 반올림했습니다.
      </figcaption>
    </figure>
  );
}
