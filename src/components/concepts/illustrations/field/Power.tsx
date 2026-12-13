import { useState, type PointerEvent } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Range,
  useTime,
  accent,
  sea,
  ink,
  paper,
  seq,
} from './kit';
function Coil({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {seq(6).map(j => (
        <ellipse
          key={j}
          cx={x}
          cy={y}
          rx={72 - j * 9}
          ry={14 - j * 1.7}
          fill="none"
          stroke="#c87836"
          strokeWidth={2}
        />
      ))}
    </g>
  );
}
export function Charge() {
  const [ac, A] = useState(1),
    [pan, P] = useState(0),
    [x, X] = useState(0);
  const { p, controls, seek } = useTime(5000, 0.25);
  const coupling = Math.max(0, 1 - Math.abs(x) / 150);
  const voltage = (t: number) =>
    coupling *
    (ac ? -Math.cos(t * 4 * Math.PI) : t < 0.08 ? -(1 - t / 0.08) : 0);
  const strength = ac ? coupling : Math.abs(voltage(p));
  function drag(e: PointerEvent<SVGSVGElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    X(
      Math.max(
        -150,
        Math.min(150, Math.round(((e.clientX - b.left) / b.width) * 480 - 240))
      )
    );
  }
  return (
    <Frame
      title="코일을 비껴 놓으면 왜 약해질까?"
      kind="유도 실험대"
      note={
        <>
          {ac
            ? '교류는 전류 방향이 계속 바뀌어 자기선속도 변해요.'
            : '직류는 전원을 연결한 직후 잠깐만 유도되고 일정해지면 유도 전압이 사라져요.'}{' '}
          {pan
            ? '냄비 바닥의 유도 전류가 저항을 만나 열을 내요.'
            : '수신 코일에 생긴 전압으로 충전해요.'}{' '}
          세기는 상대 비교용이에요.
        </>
      }
    >
      <Pick label="기기" items={['무선 충전', '인덕션']} i={pan} on={P} />
      <Scene
        h={286}
        label="수신부를 좌우로 끌어 아래 코일과 정렬"
        style={{ touchAction: 'pan-y', cursor: 'grab', background: '#172931' }}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={e => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);
        }}
      >
        {seq(7).map(k => (
          <ellipse
            key={k}
            cx="240"
            cy="126"
            rx={31 + k * 14}
            ry={54 + k * 3}
            stroke="#71cabb"
            strokeWidth={1.6}
            fill="none"
            opacity={
              ac ? 0.23 + Math.abs(Math.sin(p * 4 * Math.PI)) * 0.54 : 0.54
            }
            strokeDasharray="7 4"
            strokeDashoffset={ac ? Math.sin(p * Math.PI * 4) * 16 : 0}
          />
        ))}
        <rect x={122} y={158} width={236} height={34} rx={12} fill="#43616a" />
        <Coil x={240} y={163} />
        <g transform={'translate(' + x + ' 0)'}>
          {pan ? (
            <>
              <path d="M158 36L173 93H307L322 36" fill="#909d9e" />
              <ellipse cx={240} cy={36} rx={82} ry={15} fill="#c6e2eb" />
              <rect
                x={173}
                y={85}
                width={134}
                height={10}
                rx={5}
                fill="#ff6821"
                opacity={strength ** 2}
              />
              <T x={240} y={72}>
                발열 {Math.round(100 * strength ** 2)}%
              </T>
            </>
          ) : (
            <>
              <rect
                x={155}
                y={22}
                width={170}
                height={67}
                rx={12}
                fill="#f4f4e9"
                stroke="#708087"
                strokeWidth={4}
              />
              <rect
                x={206}
                y={33}
                height={16}
                width={68 * strength}
                fill="#4aa883"
              />
              <rect
                x={206}
                y={33}
                height={16}
                width={68}
                stroke={ink}
                fill="none"
              />
              <T x={240} y={73}>
                충전 세기 {Math.round(100 * strength)}%
              </T>
              <Coil x={240} y={94} />
            </>
          )}
        </g>
        <T x={77} y={171} c="white">
          송신부
        </T>
        <T x={74} y={240} c="white" size={15}>
          유도 전압
        </T>
        <path d="M137 235H455" stroke="#6d8186" />
        <polyline
          points={seq(201)
            .map(n =>
              [137 + n * 1.58, 235 - voltage(n / 200) * 29]
                .map(n => n.toFixed(2))
                .join(',')
            )
            .join(' ')}
          fill="none"
          stroke="#ffb574"
          strokeWidth={3}
        />
        <circle
          cx={137 + p * 316}
          cy={235 - voltage(p) * 29}
          r={6}
          fill="white"
        />
        <T x={412} y={279} size={13} c={paper}>
          시간 →
        </T>
      </Scene>
      <Pick
        label="전원"
        items={['직류', '교류']}
        i={ac}
        on={i => {
          A(i);
          seek(0);
        }}
      />
      <Range
        label="수신부"
        min={-150}
        max={150}
        v={x}
        on={X}
        read={
          x === 0
            ? '정렬'
            : (x < 0 ? '왼쪽 ' : '오른쪽 ') +
              Math.round(Math.abs(x) / 1.5) +
              '%'
        }
      />
      {controls}
    </Frame>
  );
}
export function Ring() {
  const { p, seek, controls } = useTime(5000, 0.22);
  const closed = p >= 0.2 && p < 0.67;
  const turn = (t: number) =>
    t < 0 ? 0 : Math.sin(Math.min(1, t * 6) * Math.PI) * Math.exp(-t * 8);
  const angle = 85 * (turn(p - 0.2) - turn(p - 0.67));
  const step = p < 0.2 ? 0 : p < 0.37 ? 1 : p < 0.67 ? 2 : 3;
  return (
    <Frame
      kind="패러데이 · 1831"
      title="스위치를 누를 때와 뗄 때"
      note="철 고리에 감긴 두 코일은 전선으로 연결되지 않아요. 자속이 증가할 때와 감소할 때 검류계 바늘은 반대 방향으로 움직이고, 자속이 일정하면 0으로 돌아와요."
    >
      <Scene h={244} label="왼쪽 스위치의 개폐와 오른쪽 검류계 편향">
        <circle
          cx={219}
          cy={111}
          r={71}
          fill="none"
          stroke="#586464"
          strokeWidth={29}
        />
        <path
          d="M154 76H61V146H154M284 76H398V146H284"
          fill="none"
          stroke={ink}
          strokeWidth={3}
        />
        {[-1, 1].flatMap(sign =>
          seq(10).map(k => (
            <ellipse
              key={sign + ':' + k}
              cx={219 + sign * 71}
              cy={80 + k * 7}
              rx={21}
              ry={6}
              stroke="#d08147"
              strokeWidth={4}
              fill="none"
            />
          ))
        )}
        <rect x={25} y={95} width={70} height={36} rx={4} fill={ink} />
        <T x={60} y={119} c="white">
          전지
        </T>
        <path d="M72 76H119" stroke={paper} strokeWidth={6} />
        <path
          d={closed ? 'M72 76H119' : 'M72 76L113 47'}
          stroke={accent}
          strokeWidth={5}
        />
        <circle cx={72} cy={76} r={5} />
        <circle cx={119} cy={76} r={5} />
        <circle
          cx={398}
          cy={111}
          r={59}
          fill="white"
          stroke={ink}
          strokeWidth={3}
        />
        <T x={398} y={80}>
          0
        </T>
        <T x={358} y={111}>
          −
        </T>
        <T x={435} y={111}>
          +
        </T>
        <path
          d="M398 137V86"
          stroke={accent}
          strokeWidth={4}
          transform={'rotate(' + angle.toFixed(2) + ' 398 137)'}
        />
        <circle cx={398} cy={137} r={6} />
        <T x={63} y={193}>
          {closed ? '닫힘' : '열림'}
        </T>
        <T x={221} y={117}>
          철 고리
        </T>
        <T x={397} y={199}>
          검류계
        </T>
        <T x={242} y={228} c={sea}>
          {Math.abs(angle) > 1
            ? angle > 0
              ? '자속 증가'
              : '자속 감소'
            : '자속 변화 없음'}
        </T>
      </Scene>
      {controls}
      <Pick
        label="순간"
        items={['연결 전', '닫는 순간', '유지', '여는 순간']}
        i={step}
        on={i => seek([0, 0.26, 0.5, 0.73][i])}
      />
    </Frame>
  );
}
