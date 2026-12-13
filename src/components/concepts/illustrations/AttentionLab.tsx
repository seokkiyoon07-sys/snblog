'use client';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Leaf,
  Ship,
} from 'lucide-react';
import { AttentionScene } from './AttentionScene';
import { attention, sentence, type Pair, type Token } from './attentionMath';
import s from './AttentionLab.module.css';

const number = (x: number, digits = 3) =>
  String(Number(x.toFixed(digits))).replace('-', '−');
const percent = (x: number) => (x * 100).toFixed(1) + '%';
const pair = (v: Pair) => '[' + v.map(x => number(x)).join(', ') + ']';
const factor = (x: number) => (x < 0 ? '(' + number(x) + ')' : number(x));
const stages = ['Q, K, V', 'QKᵀ 곱셈', '비율 계산', 'V 섞기'];

type Model = ReturnType<typeof attention> & {
  tokens: Token[];
  row: number;
  col: number;
  masked: boolean;
  pick: (i: number, j?: number) => void;
};

function SentenceMap({ model }: { model: Model }) {
  const { tokens, row, weights, pick, masked } = model;
  const w = weights[row],
    x = (row + 0.5) * 140;
  const strongest = w.indexOf(Math.max(...w));
  return (
    <>
      <div className={s.diagram}>
        <svg viewBox="0 0 700 106" aria-hidden="true">
          {w.map((v, i) => {
            if (!v) return null;
            const end = (i + 0.5) * 140,
              height = 82 - 20 * Math.abs(i - row);
            const d =
              row === i
                ? 'M ' +
                  (x - 11) +
                  ' 99 C ' +
                  (x - 57) +
                  ' 35 ' +
                  (x + 57) +
                  ' 35 ' +
                  (x + 11) +
                  ' 99'
                : 'M ' +
                  x +
                  ' 99 C ' +
                  x +
                  ' ' +
                  height +
                  ' ' +
                  end +
                  ' ' +
                  height +
                  ' ' +
                  end +
                  ' 98';
            const tip = row === i ? end + 11 : end;
            const color = i === strongest ? '#edb94d' : '#8fabbf';
            return (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={(2 + v * 10).toFixed(3)}
                  strokeLinecap="round"
                  opacity={i === strongest ? 1 : 0.8}
                />
                <path d={'M' + (tip - 7) + ' 94h14l-7 11Z'} fill={color} />
                {i === strongest && (
                  <circle r="4.5" fill="white" className={s.moving}>
                    <animateMotion path={d} dur="2s" repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>
        <div className={s.words}>
          {tokens.map(({ word }, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === row}
              data-best={i === strongest}
              onClick={() => pick(i)}
              aria-label={word + ' 기준으로 보기'}
            >
              <span>
                {i + 1} {row === i ? '· Q' : ''}
              </span>
              <b>{word}</b>
              <i>
                <i style={{ width: (w[i] * 100).toFixed(4) + '%' }} />
              </i>
              <strong>{masked && i > row ? '가림' : percent(w[i])}</strong>
            </button>
          ))}
        </div>
      </div>
      <p className={s.reading} aria-live="polite">
        ‘{tokens[row].word}’ 위치에서 가장 큰 비중은{' '}
        <b>
          ‘{tokens[strongest].word}’ {percent(w[strongest])}
        </b>
        입니다.
        {masked && row === 0 ? ' 첫 단어는 자기 자신만 볼 수 있어요.' : ''}
      </p>
    </>
  );
}

function Features({ model }: { model: Model }) {
  const { tokens, row, pick } = model;
  return (
    <>
      <h4>한 단어에서 서로 다른 세 가지 벡터를 만들어요.</h4>
      <p>
        단어마다 숫자들을 한 줄로 적어 쌓으면 입력 행렬 X가 됩니다. 여기에
        학습한 세 가중치 행렬을 각각 곱해요. Q는 찾을 정보, K는 비교할 단서, V는
        전달할 정보를 담아요.
      </p>
      <div className={s.features}>
        <div>
          <span>단어</span>
          <b>
            Q · 질문
            <br />
            <small>
              XW<sub>Q</sub>
            </small>
          </b>
          <b>
            K · 열쇠
            <br />
            <small>
              XW<sub>K</sub>
            </small>
          </b>
          <b>
            V · 값<br />
            <small>
              XW<sub>V</sub>
            </small>
          </b>
        </div>
        {tokens.map((t, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={row === i}
            onClick={() => pick(i)}
          >
            <b>{t.word}</b>
            <span>{pair(t.q)}</span>
            <span>{pair(t.k)}</span>
            <span>{pair(t.v)}</span>
          </button>
        ))}
      </div>
      <p>
        여기서는 단어가 다섯 개이고 각 벡터에 수가 두 개씩 있어요. 그래서 Q, K,
        V는 모두 <b>5행 2열</b>입니다.
      </p>
    </>
  );
}

function Product({
  model,
  adjust,
}: {
  model: Model;
  adjust: (n: number) => void;
}) {
  const { tokens, row, col, scores, pick, masked } = model;
  const q = tokens[row].q,
    k = tokens[col].k;
  return (
    <>
      <h4>Q의 한 행과 Kᵀ의 한 열을 곱해 더해요.</h4>
      <p>
        K의 행과 열을 바꾸면 2행 5열의 Kᵀ가 됩니다. 점수표의 칸을 누르면 곱한 두
        벡터가 표시돼요.
      </p>
      <div className={s.product}>
        <div className={s.source}>
          <b>
            Q <small>5 × 2</small>
          </b>
          <div className={s.brackets}>
            {tokens.map((t, i) => (
              <button
                type="button"
                key={i}
                data-query={i === row}
                onClick={() => pick(i, col)}
                aria-label={'Q ' + (i + 1) + '행 ' + t.word}
              >
                <span>{number(t.q[0])}</span>
                <span>{number(t.q[1])}</span>
              </button>
            ))}
          </div>
        </div>
        <b className={s.sign}>×</b>
        <div className={s.keys}>
          <b>
            Kᵀ <small>2 × 5</small>
          </b>
          <div className={s.brackets}>
            {tokens.map((t, i) => (
              <button
                type="button"
                key={i}
                data-key={i === col}
                onClick={() => pick(row, i)}
                aria-label={'K 전치 ' + (i + 1) + '열 ' + t.word}
              >
                <span>{number(t.k[0])}</span>
                <span>{number(t.k[1])}</span>
              </button>
            ))}
          </div>
        </div>
        <b className={s.equals}>=</b>
        <div className={s.scores}>
          <b>
            QKᵀ <small>5 × 5 · 가리기 전</small>
          </b>
          <div className={s.brackets}>
            {scores.map((line, i) =>
              line.map((v, j) => (
                <button
                  key={i + '-' + j}
                  type="button"
                  aria-label={
                    tokens[i].word + '에서 ' + tokens[j].word + ' 점수 ' + v
                  }
                  aria-pressed={row === i && col === j}
                  data-axis={row === i || col === j}
                  style={{
                    backgroundColor:
                      'rgba(35,110,128,' +
                      Math.max(0, Math.min(0.33, v * 0.05)) +
                      ')',
                  }}
                  onClick={() => pick(i, j)}
                >
                  {number(v)}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
      <div className={s.calc}>
        <div>
          <b>
            {row + 1}행 ‘{tokens[row].word}’
          </b>{' '}
          ×{' '}
          <strong>
            {col + 1}열 ‘{tokens[col].word}’
          </strong>
        </div>
        <div className={s.arithmetic}>
          <b>{factor(q[0])}</b> × <strong>{factor(k[0])}</strong> ＋{' '}
          <b>{factor(q[1])}</b> × <strong>{factor(k[1])}</strong> ={' '}
          <em>{number(scores[row][col])}</em>
        </div>
        <p aria-live="polite">
          ‘{tokens[col].word}’에 주는 비중　
          <b>{percent(model.weights[row][col])}</b>
        </p>
        {masked && col > row && (
          <p>아직 등장하지 않은 단어라서 다음 단계에서 비중이 0이 됩니다.</p>
        )}
      </div>
      <div className={s.adjust}>
        <span>Q의 첫 번째 수를 바꿔 보세요</span>
        <div>
          <button
            type="button"
            disabled={q[0] <= -2}
            aria-label="Q 첫 번째 수 줄이기"
            onClick={() => adjust(q[0] - 1)}
          >
            <Minus size={15} />
          </button>
          <output>{number(q[0])}</output>
          <button
            type="button"
            aria-label="Q 첫 번째 수 늘리기"
            disabled={q[0] >= 4}
            onClick={() => adjust(q[0] + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
    </>
  );
}

function Normalize({ model }: { model: Model }) {
  const { row, tokens, scores, logits, weights } = model;
  const w = weights[row],
    exps = logits[row].map(x => Math.exp(x));
  const sum = exps.reduce((a, b) => a + b, 0),
    best = w.indexOf(Math.max(...w));
  return (
    <>
      <h4>점수를 합이 1인 비율로 바꿔요.</h4>
      <p>
        Q와 K의 각 행에 수가 두 개라서 점수를 √2로 나눕니다. 그다음 각 수를 e의
        지수에 넣고, 그 결과를 전체 합으로 나눠요. 이 과정이{' '}
        <b>소프트맥스(softmax)</b>입니다.
      </p>
      <div className={s.numbers}>
        <div>
          <span>단어</span>
          <span>점수</span>
          <span>÷ √2</span>
          <span>
            e<sup>지수</sup>
          </span>
          <span>비중</span>
        </div>
        {tokens.map((t, i) => (
          <div key={i} data-top={best === i}>
            <b>{t.word}</b>
            <span>{number(scores[row][i])}</span>
            <span>{w[i] ? number(logits[row][i], 2) : '−∞'}</span>
            <span>{number(exps[i], 2)}</span>
            <b>{percent(w[i])}</b>
          </div>
        ))}
        <div>
          <b>합계</b>
          <span />
          <span />
          <b>{number(sum, 2)}</b>
          <b>100%</b>
        </div>
      </div>
      <div className={s.calc}>
        ‘{tokens[best].word}’의 비중　
        <b>
          {number(exps[best], 2)} ÷ {number(sum, 2)} ≈ {percent(w[best])}
        </b>
      </div>
      <p>
        {model.masked
          ? '뒤에 나올 단어는 나눈 점수를 −∞로 바꿉니다. 지수값이 0이 되어 계산에서 빠져요.'
          : '가리기를 해제해 앞뒤 단어를 모두 참조하는 상태입니다.'}{' '}
        표는 반올림한 값입니다.
      </p>
    </>
  );
}

function Mix({ model }: { model: Model }) {
  const { row, tokens, weights, parts, outputs } = model;
  return (
    <>
      <h4>각 단어의 V에 비중을 곱한 뒤 세로로 더해요.</h4>
      <p>
        예시에서는 V의 두 칸을 각각 ‘과일 단서’와 ‘선박 단서’로 정했습니다. 두
        수는 다음 단어를 맞힐 확률이 아닙니다.
      </p>
      <div className={s.mix}>
        <div>
          <span>단어</span>
          <span>비중</span>
          <span>V</span>
          <span>비중 × V</span>
        </div>
        {tokens.map((t, i) => (
          <div key={i}>
            <b>{t.word}</b>
            <span>{percent(weights[row][i])}</span>
            <span>{pair(t.v)}</span>
            <span>{pair(parts[row][i])}</span>
          </div>
        ))}
        <div>
          <b>결과</b>
          <span />
          <span />
          <b>{pair(outputs[row])}</b>
        </div>
      </div>
      <div className={s.calc}>
        ‘{tokens[row].word}’ 위치의 출력　<b>{pair(outputs[row])}</b>
      </div>
      <p>
        ‘배를’을 선택하고 장소를 바꿔 보세요. 두 장소의 점수가 같아도 V가 다르면
        결과 벡터가 달라져요.
      </p>
    </>
  );
}

function Workload() {
  const [n, choose] = useState(1024);
  const format = (x: number) => x.toLocaleString('ko-KR');
  return (
    <details className={s.workload}>
      <summary>문장이 두 배 길어지면 곱셈도 두 배가 될까요?</summary>
      <div>
        <p>
          Q와 K의 벡터가 각각 64칸인 헤드 하나를 생각해 보세요. 가리기 전의
          점수표를 전부 계산하면 칸마다 64번의 곱셈이 필요해요.
        </p>
        <div className={s.counts}>
          {[256, 512, 1024, 2048].map(size => (
            <button
              type="button"
              key={size}
              aria-pressed={n === size}
              onClick={() => choose(size)}
            >
              <span>
                <i style={{ width: (size / 2048) * 100 + '%' }} />
              </span>
              {format(size)}개
            </button>
          ))}
        </div>
        <div aria-live="polite" className={s.calc}>
          {format(n)} × {format(n)}칸 × 64회 = <b>{format(n * n * 64)}회</b>
        </div>
        <p>
          토큰 수가 두 배가 되면 행과 열이 모두 두 배가 되어 곱셈은 <b>네 배</b>
          로 늘어요. 각 칸의 내적은 서로 독립적으로 계산할 수 있어 GPU가 여러
          칸을 동시에 처리할 수 있습니다.
        </p>
      </div>
    </details>
  );
}

export function AttentionLab() {
  const [port, change] = useState(false);
  const [row, setRow] = useState(3),
    [col, setCol] = useState(1);
  const [stage, go] = useState(1),
    [masked, mask] = useState(true);
  const [edit, adjust] = useState<number | null>(null);
  const tokens = sentence(port);
  if (edit !== null) tokens[row].q[0] = edit;
  const result = attention(tokens, masked);
  function pick(i: number, j?: number) {
    if (i !== row) adjust(null);
    setRow(i);
    const weights = result.weights[i];
    setCol(j ?? weights.indexOf(Math.max(...weights)));
  }
  const model = { ...result, tokens, row, col, masked, pick };
  const output = result.outputs[row];
  function reset() {
    setRow(3);
    setCol(1);
    adjust(null);
    mask(true);
    go(1);
    change(false);
  }
  return (
    <figure
      id="self-attention"
      data-unit-activity="AI 셀프 어텐션"
      className={s.lab}
      aria-label="트랜스포머 셀프 어텐션 실험"
    >
      <div className={s.hero} data-port={port}>
        <AttentionScene port={port} />
        <div>
          <small>트랜스포머　/　셀프 어텐션</small>
          <h3>‘배’는 과일일까, 탈것일까?</h3>
          <div className={s.scenes} role="group" aria-label="문장의 장소">
            {[false, true].map((p, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={port === p}
                onClick={() => change(p)}
              >
                {p ? <Ship size={16} /> : <Leaf size={16} />}
                {p ? '항구' : '과수원'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={s.network}>
        <div className={s.line}>
          <b>단어를 눌러 어디에 주목하는지 보세요.</b>
          <button
            type="button"
            aria-pressed={masked}
            onClick={() => mask(!masked)}
          >
            <span>{masked && <Check size={13} />}</span>미래 단어 가리기
          </button>
        </div>
        <SentenceMap model={model} />
        <div className={s.signal}>
          <span>‘{tokens[row].word}’의 출력</span>
          {['과일 단서', '선박 단서'].map((label, i) => (
            <div key={i}>
              <span>{label}</span>
              <i>
                <i style={{ width: (output[i] * 100).toFixed(4) + '%' }} />
              </i>
              <b>{output[i].toFixed(3)}</b>
            </div>
          ))}
        </div>
      </div>
      <div className={s.panel}>
        <div className={s.menu} role="group" aria-label="어텐션 계산 단계">
          {stages.map((label, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-pressed={stage === i}
            >
              <span>0{i + 1}</span>
              {label}
            </button>
          ))}
        </div>
        <section className={s.body}>
          {stage === 0 ? (
            <Features model={model} />
          ) : stage === 1 ? (
            <Product model={model} adjust={adjust} />
          ) : stage === 2 ? (
            <Normalize model={model} />
          ) : (
            <Mix model={model} />
          )}
        </section>
        <div className={s.nav}>
          <button type="button" onClick={reset}>
            <RotateCcw size={15} />
            초기화
          </button>
          {stage > 0 && (
            <button type="button" onClick={() => go(stage - 1)}>
              <ArrowLeft size={14} />
              이전
            </button>
          )}
          {stage < 3 ? (
            <button type="button" onClick={() => go(stage + 1)}>
              {stages[stage + 1]}
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                change(!port);
                setRow(3);
                setCol(1);
                adjust(null);
              }}
            >
              장소 바꾸기
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
      <Workload />
      <figcaption>
        손으로 계산할 수 있게 만든 예시입니다. 한 어절을 한 토큰으로 보고 한
        개의 어텐션 헤드에 두 차원만 사용했어요. 실제 모델의 학습값과 다르며,
        단서 두 개는 설명을 위해 이름을 붙였습니다.{' '}
        <a
          href="https://arxiv.org/pdf/1706.03762#page=4"
          target="_blank"
          rel="noreferrer"
        >
          원 논문 §3.2.1
        </a>
      </figcaption>
    </figure>
  );
}
