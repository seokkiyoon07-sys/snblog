import { useState } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  Pin,
  Arrow,
  Range,
  Toggle,
  accent,
  sea,
  ink,
  paper,
  css,
  seq,
} from './kit';
import park from './park.json';
import soho from './soho.json';
import { access } from './models';
export function Walk() {
  const [h, H] = useState(0),
    [bridge, B] = useState(false),
    [time, V] = useState(1);
  const mins = [10, 15, 20][time],
    home = [26, 9, 30][h],
    { cost, points, edges } = access(home, bridge);
  const places: [number, string][] = [
    [2, '도서관'],
    [12, '약국'],
    [24, '학교'],
    [28, '병원'],
    [37, '공원'],
    [22, '시장'],
  ];
  const reachable = places.filter(([n]) => cost[n] <= mins);
  return (
    <Frame
      kind="보행망 · 가상 도시"
      title="바로 건너편 병원까지 몇 분 걸릴까?"
      note={
        <>
          <strong>
            도보 {mins}분 안에 {reachable.length}곳
          </strong>
          　
          {reachable
            .map(([n, name]) => name + ' ' + cost[n] + '분')
            .join(' · ') || '없음'}
          <br />
          병원까지 직선 환산 {Math.round(points[28].d)}분, 길을 따라가면{' '}
          {cost[28]}분이에요. 한 블록은 3분이고 북쪽 다리는 항상 열려 있어요.
        </>
      }
    >
      <Scene
        label="직선 도달권과 실제 보행로를 겹친 도시 지도"
        h={270}
        bg="#ede9de"
      >
        {seq(28).map(n => (
          <rect
            key={n}
            x={65 + 52 * (n % 7)}
            y={35 + 46 * Math.floor(n / 7)}
            width={40}
            height={34}
            fill={n % 5 === 0 ? '#c3d5b3' : '#d2cdbc'}
            rx="5"
          />
        ))}
        <path
          d="M248 0Q224 60 244 130T236 250"
          stroke="#91c5d8"
          strokeWidth="26"
          fill="none"
        />
        <circle
          cx={points[home].x}
          cy={points[home].y}
          r={mins / 3}
          transform={
            'translate(' +
            points[home].x +
            ' ' +
            points[home].y +
            ') scale(52 46) translate(' +
            -points[home].x +
            ' ' +
            -points[home].y +
            ')'
          }
          stroke={accent}
          strokeDasharray=".1 .09"
          strokeWidth={0.04}
          fill="#c7603010"
        />
        {edges.map(([a, b]) => (
          <line
            key={a + '-' + b}
            x1={points[a].x}
            y1={points[a].y}
            x2={points[b].x}
            y2={points[b].y}
            stroke={Math.max(cost[a], cost[b]) <= mins ? sea : '#fff'}
            strokeWidth={6}
            strokeLinecap="round"
          />
        ))}
        {points.map(({ x, y }, n) => (
          <circle
            key={n}
            cx={x}
            cy={y}
            r={4}
            fill={cost[n] <= mins ? sea : '#c4bfb1'}
          />
        ))}
        {!bridge && (
          <T x={241} y={173} size={22} c={accent}>
            ×
          </T>
        )}
        {places.map(([n, name]) => (
          <Pin
            key={n}
            x={points[n].x}
            y={points[n].y}
            label={name}
            active={cost[n] <= mins}
          />
        ))}
        <Pin x={points[home].x} y={points[home].y} label="우리 집" dy={24} />
        <rect y={231} width={480} height={40} fill={paper} />
        <T x={240} y={256} size={15}>
          점선 타원 · 직선 범위　　 청록 길 · 걸어서 도달
        </T>
      </Scene>
      <Pick label="집 위치" items={['서쪽', '북서쪽', '동쪽']} i={h} on={H} />
      <div className={css.row}>
        <Toggle label="남쪽 다리 개방" value={bridge} on={B} />
      </div>
      <Pick
        label="걷는 시간"
        items={['10분', '15분', '20분']}
        i={time}
        on={V}
      />
    </Frame>
  );
}
export function Soho() {
  const [layers, set] = useState([true, true, true, false]);
  return (
    <Frame
      kind="1854 소호 · GIS"
      title="거리를 한 층씩 포개면 무엇이 보일까?"
      source={[
        [
          'HistData · Snow',
          'https://vincentarelbundock.github.io/Rdatasets/doc/HistData/Snow.pumps.html',
        ],
      ]}
      note="거리·사망 기록·펌프는 스노 지도에서 복원한 좌표예요. 이동 경로는 거리 모양을 따라 그린 예시예요. 톰린슨이 발전시킨 GIS도 위치를 기준으로 서로 다른 정보를 겹쳐 봐요."
    >
      <Scene label="소호 사망 지점과 브로드가 펌프 주변 지도" h={270}>
        {layers[0] && (
          <>
            <path
              fill="none"
              d={soho.streets}
              stroke="#bfb9a7"
              strokeWidth={9}
            />
            <path fill="none" d={soho.streets} stroke="white" strokeWidth={6} />
          </>
        )}
        {layers[1] &&
          soho.deaths.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="1.55"
              fill={accent}
              opacity={0.78}
            />
          ))}
        {layers[2] &&
          soho.pumps.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={6}
              stroke="white"
              strokeWidth={2}
              fill={ink}
            />
          ))}
        {layers[3] && <Arrow d="M322 162L295 108L244 134" color={sea} />}
        {layers[2] && (
          <>
            <path d="M240 135L340 56H451" fill="none" stroke={ink} />
            <T
              x={396}
              y={49}
              stroke={paper}
              strokeWidth={4}
              paintOrder="stroke"
            >
              브로드가 펌프
            </T>
          </>
        )}
      </Scene>
      <div className={css.row}>
        {['도로', '사망 지점', '펌프', '예시 경로'].map((name, i) => (
          <Toggle
            key={name}
            label={name}
            value={layers[i]}
            on={b => set(layers.map((l, j) => (i === j ? b : l)))}
          />
        ))}
      </div>
    </Frame>
  );
}
export function Park() {
  const [i, set] = useState(0);
  return (
    <Frame
      kind="옐로스톤 · 미국"
      title="공원 경계선 양쪽에서 보는 늑대"
      source={[
        [
          'NPS · 경계',
          'https://services1.arcgis.com/fBc8EJBxQRMcHlei/arcgis/rest/services/NPS_Land_Resources_Division_Boundary_and_Tract_Data_Service/FeatureServer/2',
        ],
        [
          'NPS · 늑대 관리',
          'https://www.nps.gov/yell/learn/management/wolf.htm',
        ],
      ]}
      note={
        <>
          {
            [
              '관리자는 포식자 복원과 야생동물 이동을 함께 관찰해요.',
              '공원 밖 목축업자는 가축 피해 예방에 드는 비용도 고려해요.',
              '마을은 관광 수입과 교통·안전 관리 부담을 함께 따져요.',
            ][i]
          }{' '}
          경계는 미국 국립공원청 자료이고, 주변의 목축·이동 범위는 설명용이에요.
        </>
      }
    >
      <Scene
        label="옐로스톤 국립공원 경계와 주변 마을·목축지"
        h={262}
        bg="#ede2c7"
      >
        {seq(12).map(k => (
          <path
            key={k}
            d={'M-20 ' + k * 24 + 'q100 -80 190 0t190 0t180 0'}
            fill="none"
            stroke="#ccbfa3"
          />
        ))}
        <path d={park} fill="#9bb791" stroke="#355744" strokeWidth={2} />
        <path
          d="M274 198 Q310 165 240 132 T213 54L175 26L202 0"
          fill="none"
          stroke="#508f9c"
          strokeWidth="5"
        />
        <path d="M248 155l13 -18l32 17l-11 20l-19 -9l-21 7Z" fill="#508f9c" />
        <ellipse
          cx={[231, 352, 128][i]}
          cy={[111, 46, 118][i]}
          rx="58"
          ry="33"
          fill="#c3582526"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <Arrow d="M243 103Q290 12 370 47" dash />
        <T x={230} y={115}>
          국립공원
        </T>
        <T x={392} y={70}>
          목축지 예시
        </T>
        <Pin x={138} y={120} label="서쪽 마을" dy={24} />
        <T x={67} y={48}>
          몬태나
        </T>
        <T x={391} y={196}>
          와이오밍
        </T>
        <T x={47} y={227}>
          북 ↑
        </T>
      </Scene>
      <Pick
        label="관점"
        items={['관리자', '목축업자', '지역사회']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Delivery() {
  const [t, set] = useState(5),
    [i, pick] = useState(0);
  const n = t < 3 ? 0 : t < 5 ? 1 : t < 7 ? 2 : 3;
  const events = [
    [0, 381, 192],
    [2, 381, 192],
    [3, 281, 164],
    [5, 208, 112],
    [7, 154, 76],
    [9, 154, 76],
    [11, 208, 112],
    [13, 281, 164],
    [15, 381, 192],
    [24, 381, 192],
  ];
  const end = Math.max(
    1,
    events.findIndex(([time]) => time >= t)
  );
  const [startTime, sx, sy] = events[end - 1],
    [endTime, ex, ey] = events[end];
  const f = (t - startTime) / (endTime - startTime);
  const x = sx + (ex - sx) * f,
    y = sy + (ey - sy) * f;
  return (
    <Frame
      kind="수도권 · 24시간 예시"
      title="밤 11시의 주문이 아침 6시에 오기까지"
      note={
        <>
          <strong>{['시간', '공간', '사회', '윤리'][i]} 관점</strong>　
          {
            [
              '새벽배송 이전과 이후, 가게 문을 여는 시간에 맞춰야 했던 소비 습관은 어떻게 바뀌었나요?',
              '물류센터가 간선도로 가까이에 모이면 어느 지역이 더 빨리 서비스를 받을까요?',
              '배차 규칙과 휴게시간은 누가 정하나요?',
              '아침의 편리함과 야간 노동·포장 폐기물의 부담을 누가 나눠야 할까요?',
            ][i]
          }{' '}
          수도권의 위치와 차량 복귀를 단순화한 가상 운행표예요.
        </>
      }
    >
      <Scene
        label="이천에서 서울로 향하는 새벽배송 동선"
        bg={t <= 7 || t >= 20 ? '#182e3f' : '#486966'}
      >
        {seq(20).map(k => (
          <path
            key={k}
            d={'M' + k * 29 + ' 0l-70 254 M0 ' + k * 19 + 'l480 -60'}
            stroke="#ffffff16"
            fill="none"
          />
        ))}
        <path
          d="M-20 25C60 26 92 122 168 93S205 50 269 74 S385 54 459 -12"
          stroke="#599abb"
          strokeWidth="17"
          fill="none"
        />
        <path
          d="M381 192L281 164L208 112L154 76"
          stroke="#c5d3d5"
          strokeDasharray="6 6"
          strokeWidth="3"
          fill="none"
        />
        <polyline
          points={['381,192', '281,164', '208,112', '154,76']
            .slice(0, n + 1)
            .join(' ')}
          stroke="#ffbc5b"
          strokeWidth="5"
          fill="none"
        />
        <Pin x={381} y={192} label="이천 물류센터" dy={26} />
        <Pin x={281} y={164} label="경기 광주" dy={25} />
        <Pin x={208} y={112} label="서울 배송 거점" dy={26} />
        <Pin x={154} y={76} label="집" dy={-21} />
        <g transform={'translate(' + x + ' ' + y + ')'}>
          <rect x="-17" y="-12" width="34" height="19" rx="4" fill="#ffc054" />
          <circle cx="-9" cy="8" r="5" />
          <circle cx="10" cy="8" r="5" />
        </g>
        <T x={18} y={218} anchor="start" c="#ffcd81" size={19}>
          {t === 0
            ? '주문 접수'
            : t === 24
              ? '다음 날 주문'
              : t >= 15
                ? '다음 주문 준비'
                : t >= 10
                  ? '빈 차량 복귀'
                  : ['분류·포장', '간선 운송', '지역 배송', '배송 완료'][n]}
        </T>
        <T x={390} y={27} c="white">
          한강 유역
        </T>
      </Scene>
      <Range
        label="주문 후"
        max={24}
        v={t}
        read={t + '시간 · ' + ((23 + t) % 24) + '시'}
        on={set}
      />
      <Pick
        label="렌즈"
        items={['시간', '공간', '사회', '윤리']}
        i={i}
        on={pick}
      />
    </Frame>
  );
}
