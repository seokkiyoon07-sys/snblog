import { useState, type PointerEvent } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Range,
  Arrow,
  accent,
  sea,
  ink,
  paper,
  seq,
} from './kit';
export function Salt() {
  const [i, set] = useState(2);
  return (
    <Frame
      title="같은 소금인데 전구가 켜질까?"
      kind="전도성 실험대"
      note={
        [
          '고체에는 이온이 있지만 결정 속 자리에 묶여 있어요.',
          '증류수에는 전하를 나를 이온이 극히 적어 이 모형의 전구가 켜지지 않아요.',
          '물에 녹은 나트륨 이온과 염화 이온이 반대 방향으로 이동하며 전하를 운반해요.',
        ][i]
      }
    >
      <Scene label="전구가 연결된 비커와 이온 확대도" h={264}>
        <path d="M56 157V49H197V157" stroke={ink} fill="none" strokeWidth="3" />
        <rect x={182} y={57} width={30} height={31} fill="#f1efe7" />
        <path
          d="M197 50V66 M189 66H205 M181 77H213 M197 77V92"
          stroke={ink}
          strokeWidth={3}
        />
        <T x={222} y={68}>
          −
        </T>
        <T x={222} y={86}>
          +
        </T>
        <rect x={47} y={112} width={18} height={79} fill="#62686e" />
        <rect x={188} y={112} width={18} height={79} fill="#62686e" />
        <path
          d="M31 98V222Q31 233 42 233H216Q226 233 226 222V98"
          fill="none"
          stroke={sea}
          strokeWidth="3"
        />
        <rect
          x={34}
          y={i ? 142 : 175}
          width={189}
          height={i ? 88 : 55}
          fill={i ? '#7ac4da88' : '#c6c6bb'}
        />
        {i === 2 && <circle cx={126} cy={49} r={45} fill="#f2bd533c" />}
        <circle
          cx={126}
          cy={49}
          r="27"
          fill={i === 2 ? '#f6bf3e' : '#e8e8de'}
          stroke={ink}
          strokeWidth={2}
        />
        <path
          d="M110 55L120 40L132 55L143 40"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        <T x={126} y={108}>
          {i === 2 ? '켜짐' : '꺼짐'}
        </T>
        <circle
          cx={355}
          cy={132}
          r={100}
          fill="#faffff"
          stroke="#92b6ba"
          strokeWidth="3"
        />
        {seq(16).map(k => {
          const sign = (k + Math.floor(k / 4)) % 2;
          const x = 295 + (k % 4) * 40 + (i ? Math.cos(k * 12) * 5 : 0),
            y = 72 + Math.floor(k / 4) * 40 + (i ? Math.sin(k * 7) * 5 : 0);
          return (
            <g key={k}>
              <circle
                cx={x}
                cy={y}
                r={i === 1 ? 12 : 15}
                fill={i === 1 ? '#d7e6ed' : sign ? accent : sea}
              />
              <T x={x} y={y + 5} c={i === 1 ? ink : 'white'} size={13}>
                {i === 1 ? '물' : sign ? 'Na⁺' : 'Cl⁻'}
              </T>
            </g>
          );
        })}
        <T x={352} y={254} size={15}>
          {['제자리에 고정', '물 분자 중심', '← 양이온　음이온 →'][i]}
        </T>
      </Scene>
      <Pick
        label="시료"
        items={['고체 소금', '증류수', '소금물']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Gallium() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="원소표의 빈자리를 열어 보세요"
      kind="1869 → 1875"
      source={[
        [
          '예측과 측정 비교',
          'https://chem.libretexts.org/%40api/deki/pages/36089/pdf/2.4%253A%2BDevelopment%2Bof%2Bthe%2BPeriodic%2BTable.pdf#page=5',
        ],
      ]}
      note="1869년 표의 빈자리와 1871년의 상세 예측을 현대 표 모양에 옮겼어요. 이후 모즐리는 원자량 대신 원자번호로 배열의 근거를 밝혔어요."
    >
      <Scene
        label="알루미늄 아래에 빈칸이 있는 주기율표 일부와 갈륨의 밀도"
        h={209}
      >
        {[
          'Mg',
          'Al',
          'Si',
          'Zn',
          i === 2 ? 'Ga' : '?',
          'Ge',
          'Cd',
          'In',
          'Sn',
        ].map((s, k) => (
          <g
            key={k}
            onClick={k === 4 ? () => set((i + 1) % 3) : undefined}
            style={k === 4 ? { cursor: 'pointer' } : undefined}
            transform={
              'translate(' +
              (20 + (k % 3) * 65) +
              ' ' +
              (16 + Math.floor(k / 3) * 60) +
              ')'
            }
          >
            <rect
              width={57}
              height={53}
              rx={4}
              fill={k === 4 ? accent : '#ded7c4'}
            />
            <T x={28} y={34} c={k === 4 ? paper : ink} size={21}>
              {s}
            </T>
          </g>
        ))}
        <T x={347} y={40}>
          {['1869년 빈칸', '에카알루미늄', '갈륨 · Ga'][i]}
        </T>
        <T x={347} y={89} size={30} c={accent}>
          {['?', '5.9', '5.91'][i]}
        </T>
        <T x={347} y={116}>
          밀도 · g/cm³
        </T>
        <T x={347} y={161} size={15}>
          {['알루미늄과 닮은 원소', '1871년 성질 예측', '녹는점 약 29.8 °C'][i]}
        </T>
        <T x={347} y={185} size={14}>
          {i === 2 ? '예측과 차이 0.01 g/cm³' : '빈칸을 눌러 열기'}
        </T>
      </Scene>
      <Pick
        label="기록"
        items={['빈칸', '예측 열기', '실측 공개']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Touch() {
  const [x, X] = useState(54);
  function point(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    X(
      Math.max(
        0,
        Math.min(
          100,
          Math.round((((e.clientX - box.left) / box.width) * 480 - 60) / 3.6)
        )
      )
    );
  }
  return (
    <Frame
      title="손가락 아래, 어느 전극이 반응할까?"
      kind="터치스크린 단면"
      note="손가락과 가까운 전극에서 정전용량 변화가 크게 나타나요. 반도체 회로는 여러 전극의 신호를 비교해 터치 좌표를 추정해요. 막대는 변화의 상대 크기예요."
    >
      <Scene
        label="좌우로 손가락을 끌어 전극별 반응 비교"
        style={{
          touchAction: 'pan-y',
          cursor: 'ew-resize',
          background: '#eae6dc',
        }}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          point(e);
        }}
        onPointerMove={e => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
        }}
      >
        <g transform={'translate(' + (60 + 3.6 * x) + ' 0)'}>
          <path
            d="M-33 0V68A33 31 0 0 0 33 68V0"
            fill="#d9a07b"
            stroke="#af724e"
          />
          <rect x="-24" y="17" width={48} height={60} rx={21} fill="#f5c6ae" />
          {[-1, 1].map(s => (
            <path
              key={s}
              d={'M0 90q' + s * 55 + ' -16 ' + s * 59 + ' 42'}
              fill="none"
              stroke={accent}
              strokeDasharray="4 3"
              strokeWidth={2}
            />
          ))}
        </g>
        <rect x={25} y={100} width={430} height={26} fill="#b3d2da" />
        <T x={240} y={119}>
          절연 유리
        </T>
        {seq(9).map(j => {
          const h = 5 + 55 * Math.exp(-(((x - j * 12.5) / 13) ** 2));
          return (
            <g key={j}>
              <rect x={41 + j * 45} y={130} width={38} height={9} fill={sea} />
              <rect
                x={44 + j * 45}
                y={210 - h}
                width={32}
                height={h}
                fill={h > 30 ? accent : '#90968b'}
              />
            </g>
          );
        })}
        <T x={240} y={235}>
          전극별 신호 변화 · 왼쪽에서 {x}% 지점
        </T>
      </Scene>
      <Range label="손가락 이동" v={x} on={X} unit="%" />
    </Frame>
  );
}
export function Kitchen() {
  const [i, set] = useState(0),
    [done, D] = useState(0);
  return (
    <Frame
      title="주방에서 만난 산과 염기"
      kind="중화 반응"
      note={
        i
          ? '김치 속 산과 탄산수소 이온이 반응하면 물과 이산화 탄소가 생겨요.'
          : '레몬의 산이 휘발성 아민과 만나면 기체로 날아가기 어려운 이온 형태가 돼요.'
      }
    >
      <Scene label="생선의 아민과 김치찌개의 산 성분 변화" h={222}>
        <ellipse cx={141} cy={107} rx={122} ry={85} fill={i ? ink : 'white'} />
        <ellipse
          cx={141}
          cy={107}
          rx={106}
          ry={69}
          fill={i ? '#b44924' : '#e0e3df'}
        />
        {i ? (
          <>
            {seq(8).map(k => (
              <rect
                key={k}
                x={57 + k * 19}
                y={79 + Math.sin(21 * k) * 28}
                width={24}
                height={31}
                rx="3"
                fill="#ffd19a"
              />
            ))}
            {!!done &&
              seq(11).map(k => (
                <circle
                  key={k}
                  cx={94 + k * 10}
                  cy={21 + ((k * 17) % 73)}
                  r={5 + (k % 4)}
                  stroke={paper}
                  fill="#ffffff44"
                />
              ))}
          </>
        ) : (
          <>
            <path
              d="M60 110Q108 43 187 100L222 76V145L187 119Q123 163 60 110"
              fill="#628992"
            />
            <circle cx={85} cy={107} r={5} />
            {!!done && (
              <path
                d="M167 36a37 37 0 0 0 64 36Z"
                fill="#f3c540"
                stroke="white"
                strokeWidth={4}
              />
            )}
          </>
        )}
        <T x={369} y={49}>
          {i ? '산 + 탄산수소 이온' : '아민 + 산'}
        </T>
        <Arrow d="M369 69V125" />
        <T x={369} y={158} c={accent}>
          {done ? (i ? 'CO₂ 기포' : '암모늄 이온 형태') : '반응 전'}
        </T>
        <T x={369} y={191}>
          {done ? (i ? '산도 감소' : '휘발성 감소') : i ? '신맛' : '비린내'}
        </T>
      </Scene>
      <Pick
        label="재료"
        items={['생선', '김치찌개']}
        i={i}
        on={v => {
          set(v);
          D(0);
        }}
      />
      <Pick
        label="변화"
        items={['처음', i ? '베이킹소다 추가' : '레몬즙 추가']}
        i={done}
        on={D}
      />
    </Frame>
  );
}
export function Balance() {
  const [n, set] = useState(0);
  return (
    <Frame
      title="금속이 무거워져도 저울이 수평인 이유"
      kind="밀폐 플라스크 · 입자 모형"
      note={
        <>
          <strong>
            산소 원자 {2 * (4 - n)} + {n * 2} = 8개
          </strong>
          　산소가 금속에 결합하면서 고체의 질량은 늘지만, 닫힌 용기 전체의
          질량은 변하지 않아요. 점과 추는 원리를 보여 주는 예시예요.
        </>
      }
    >
      <Scene
        label="닫힌 플라스크 안의 기체와 산화물, 수평인 양팔저울"
        h={287}
        bg="#e9e4d7"
      >
        <path
          d="M223 261L240 204L257 261ZM177 264H303"
          stroke={ink}
          strokeWidth={6}
          fill={ink}
        />
        <path d="M30 203H450" stroke={ink} strokeWidth={8} />
        <path
          d="M93 43V80L37 174Q30 198 58 198H174Q196 197 192 174L137 80V43Z"
          stroke="#497981"
          strokeWidth={3}
          fill="#e8f6f7"
        />
        <rect x={88} y={32} width={53} height={20} fill="#926740" />
        {seq(8).map(k => (
          <g key={k}>
            <circle cx={58 + k * 16} cy={185} r={8} fill="#616568" />
            <circle
              cx={
                k < 2 * n
                  ? 58 + k * 16
                  : 83 + (Math.floor(k / 2) % 2) * 43 + (k % 2) * 13
              }
              cy={k < 2 * n ? 169 : 112 + Math.floor(k / 4) * 33}
              r={6.5}
              fill={accent}
            />
          </g>
        ))}
        <rect x={334} y={157} width={92} height={42} fill="#626965" rx="6" />
        <rect x={356} y={141} width={48} height={18} fill="#484d4a" />
        <T x={363} y={48} c={accent}>
          기체 O₂　{4 - n}개
        </T>
        <T x={363} y={83}>
          산화물 속 O　{2 * n}개
        </T>
        <T x={363} y={116}>
          금속 원자　8개
        </T>
        <T x={111} y={236}>
          밀폐 용기 전체
        </T>
        <T x={383} y={236}>
          같은 질량의 추
        </T>
      </Scene>
      <Range
        label="가열 전 → 반응 후"
        v={n}
        max={4}
        on={set}
        read={n * 25 + '%'}
      />
    </Frame>
  );
}
