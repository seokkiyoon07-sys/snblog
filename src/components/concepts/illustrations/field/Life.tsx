import { useState } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
  accent,
  sea,
  paper,
  ink,
  seq,
  useTime,
} from './kit';
import { ShieldCheck } from 'lucide-react';
export function Message() {
  const { p, seek, controls } = useTime(7000, 0.12);
  const i = Math.min(2, Math.floor(p * 3)),
    x = 83 + Math.min(1, p * 1.6) * 231;
  return (
    <Frame
      kind="세포 안의 과정"
      title="잠깐 쓰고 사라지는 설계도"
      note={
        [
          '리보솜이 세포질에 있는 mRNA의 정보를 읽어요.',
          '아미노산이 순서대로 이어져 항원 단백질을 만들어요.',
          '면역계가 항원의 특징을 인식해 기억을 남길 수 있어요. mRNA 자체는 시간이 지나며 분해돼요.',
        ][i]
      }
    >
      <Scene label="mRNA를 읽는 리보솜과 이어지는 단백질" bg="#dfeee9">
        <path
          d="M0 15Q200 -15 339 19T465 248"
          stroke="#7cb9ae"
          strokeWidth="11"
          fill="none"
        />
        <path
          d="M20 171h355"
          stroke={sea}
          strokeWidth="5"
          opacity={1 - Math.max(0, p - 0.7) * 3}
        />
        {seq(33).map(k => (
          <rect
            key={k}
            x={22 + k * 10.6}
            y={155}
            width={8}
            height={15}
            fill={['#c86f48', '#57887b', '#d9ae52'][k % 3]}
            opacity={1 - Math.max(0, p - 0.7) * 3}
          />
        ))}
        <g transform={'translate(' + x + ' 154)'}>
          <ellipse cy={30} rx={51} ry={26} fill="#8796ae" />
          <ellipse cy={-12} rx={48} ry={38} fill="#596d88" />
          <T x={0} y={-5} c={paper} size={14}>
            리보솜
          </T>
        </g>
        {seq(Math.min(14, Math.floor(p * 23))).map(k => (
          <circle
            key={k}
            cx={x + Math.sin(k * 0.83) * 14 + Math.max(0, p - 0.64) * 110}
            cy={109 - k * 5.5}
            r={7}
            fill={k % 2 ? accent : '#e49958'}
            stroke={paper}
          />
        ))}
        <T x={66} y={222}>
          mRNA
        </T>
        <T x={i ? 192 : 210} y={61}>
          항원 단백질
        </T>
        {i === 2 && (
          <>
            <ShieldCheck x={398} y={65} width={62} height={62} stroke={sea} />
            <T x={428} y={150} c={sea}>
              인식
            </T>
          </>
        )}
      </Scene>
      {controls}
      <Pick
        label="단계"
        i={i}
        on={k => seek((k + 0.5) / 3)}
        items={['정보 읽기', '단백질 합성', '면역 인식']}
      />
    </Frame>
  );
}
export function Code() {
  const [i, set] = useState(0);
  const names = ['페닐알라닌', '프롤린', '라이신'];
  return (
    <Frame
      title="같은 글자가 반복된 첫 암호"
      kind="니런버그와 마테이 · 1961"
      note="U만 이어진 RNA에서 페닐알라닌이 반복되는 결과가 나왔어요. 나머지 두 버튼은 유전 암호표의 다른 예시예요."
    >
      <Scene h={200} label="세 글자 묶음과 아미노산의 대응">
        {seq(3).map(k => (
          <g key={k} transform={'translate(' + (89 + k * 151) + ' 0)'}>
            <rect x={-51} y={24} width={102} height={48} rx={12} fill={sea} />
            <T x={0} y={56} size={24} c="white">
              {['U U U', 'C C C', 'A A A'][i]}
            </T>
            <path d="M0 78V118" stroke={ink} strokeDasharray="4 4" />
            <ellipse cy={144} rx={65} ry={30} fill={accent} />
            <T x={0} y={150} c={paper}>
              {names[i]}
            </T>
          </g>
        ))}
      </Scene>
      <Pick label="코돈" i={i} on={set} items={['UUU', 'CCC', 'AAA']} />
    </Frame>
  );
}
export function Selection() {
  const { p, controls, seek } = useTime(6200);
  const [i, set] = useState(1);
  const vulnerable = Math.round(
    p < 0.5 ? 72 - 134 * p : i ? 5 + 20 * (p - 0.5) : 5 - 8 * (p - 0.5)
  );
  const resistant = Math.round(
    p < 0.5 ? 8 - 4 * p : i ? 6 + 76 * (p - 0.5) : 6 - 4 * (p - 0.5)
  );
  const stage = p < 0.22 ? 0 : p < 0.56 ? 1 : 2;
  return (
    <Frame
      title="같은 접시에서 달라지는 구성비"
      kind="자연 선택 · 가상 개체군"
      note={
        <>
          처음부터 두 종류가 섞여 있었어요.{' '}
          <strong>
            내성 비율 {Math.round((100 * resistant) / (resistant + vulnerable))}
            %
          </strong>
          　민감한 개체가 줄기만 해도 내성 비율이 커져요. 예시 점의 수는 임상
          자료나 치료 결과를 뜻하지 않아요.
        </>
      }
    >
      <Scene
        label="같은 크기의 페트리 접시에서 두 집단의 비율 변화"
        h={258}
        bg="#193b3b"
      >
        <defs>
          <radialGradient id="agar">
            <stop stopColor="#f5e3ae" />
            <stop offset=".95" stopColor="#d2b575" />
            <stop offset="1" stopColor="#9cb9ab" />
          </radialGradient>
        </defs>
        <ellipse cx={143} cy={136} rx={119} ry={116} fill="#0a1a1d" />
        <circle
          cx={140}
          cy={127}
          r={117}
          fill="url(#agar)"
          stroke="#ebfff5"
          strokeWidth="4"
        />
        <circle
          cx={140}
          cy={127}
          r={108}
          fill="none"
          stroke="#f9ebbf"
          strokeWidth="3"
        />
        {seq(124).map(k => {
          const a = k * 2.39996;
          const r = 99 * Math.sqrt((k + 0.5) / 124);
          const order = (k * 71) % 124;
          const red = order >= 80;
          if (red ? order - 80 >= resistant : order >= vulnerable) return null;
          return (
            <circle
              key={k}
              cx={(140 + Math.sin(a) * r).toFixed(2)}
              cy={(127 + Math.cos(a) * r).toFixed(2)}
              r={red ? 6.7 : 5.5}
              fill={red ? accent : sea}
              stroke={red ? '#ffdeb1' : '#e1e8c9'}
              strokeWidth={red ? 2 : 1}
            />
          );
        })}
        <T x={367} y={57} c={paper} size={20}>
          {['노출 전', '구성 변화', '이후의 집단'][stage]}
        </T>
        <T x={368} y={112} c="#a0e7d0">
          민감　{vulnerable}
        </T>
        <T x={368} y={146} c="#ffbc92">
          내성　{resistant}
        </T>
        <rect x="288" y="174" width={159} height={18} fill="#a0e7d0" />
        <rect
          x="288"
          y="174"
          width={(159 * resistant) / (resistant + vulnerable)}
          height={18}
          fill="#ed9160"
        />
        <T x={367} y={222} c={paper} size={14}>
          개체 수 비율
        </T>
      </Scene>
      {controls}
      <Pick
        label="비교"
        items={['감소 지속', '조기 중단 뒤 재증가 예시']}
        i={i}
        on={v => {
          set(v);
          seek(0.5);
        }}
      />
    </Frame>
  );
}
export function Vaccine() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="면역의 기억을 이용한 두 이정표"
      kind="의학사"
      note={
        i
          ? '파스퇴르 연구진은 1885년 광견병 노출 이후의 예방 사례를 남겼어요.'
          : '제너는 1796년 우두를 겪은 사람이 천연두에 덜 걸린다는 관찰에 주목했어요.'
      }
    >
      <Scene h={194} label="제너와 파스퇴르의 예방 접근 비교">
        <path d="M85 62H395" stroke="#ada48e" strokeWidth={3} />
        {[1796, 1885].map((year, j) => (
          <g key={year}>
            <circle
              cx={85 + j * 310}
              cy={62}
              r="13"
              fill={i === j ? accent : ink}
            />
            <T x={85 + j * 310} y={34}>
              {year}
            </T>
            <T x={85 + j * 310} y={101}>
              {['제너', '파스퇴르'][j]}
            </T>
            <T x={85 + j * 310} y={132}>
              {['우두와 천연두', '광견병'][j]}
            </T>
          </g>
        ))}
        <ShieldCheck
          x={206}
          y={58}
          width={68}
          height={68}
          stroke={sea}
          fill={paper}
        />
        <T x={240} y={171}>
          공통점 · 면역 반응의 기억
        </T>
      </Scene>
      <Pick label="사례" items={['제너', '파스퇴르']} i={i} on={set} />
    </Frame>
  );
}
