import { useState } from 'react';
import {
  Frame,
  Scene,
  Pick,
  T,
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
import { buffet } from './models';
import {
  Search,
  Newspaper,
  LockKeyhole,
  Scale,
  Vote,
  Hand,
  GraduationCap,
  Users,
  BookOpen,
} from 'lucide-react';
export function SearchResult() {
  const [hide, set] = useState(false);
  return (
    <Frame
      kind="가상 검색 화면"
      title="이름 검색에서 빠진 기사, 원문은?"
      note="이름을 통한 연결을 제한해도 언론사의 기사는 남을 수 있어요. 정보 주체의 사생활과 공익·알 권리를 사안별로 따져야 해요."
    >
      <div className={css.browser}>
        <div>
          <Search />
          김하늘　학생 시절
        </div>
        <small>이름 검색 결과 · {hide ? 1 : 2}건</small>
        {hide ? (
          <p>
            <LockKeyhole />
            이름으로 찾을 수 없는 결과 1건
          </p>
        ) : (
          <p>
            <b>지역신문　·　학교 축제에 참여한 김하늘</b>
            <br />
            오래전 학교 행사 기록에서 이름이 검색돼요.
          </p>
        )}
        <p>
          <b>동명이인　·　작가 김하늘의 신간</b>
        </p>
      </div>
      <div className={css.row}>
        <Toggle label="이름 검색 노출 제한" value={hide} on={set} />
      </div>
      <div className={css.article}>
        <Newspaper />
        신문사 원문 보관함　·　학교 축제에 참여한 김하늘
      </div>
    </Frame>
  );
}
export function Draft() {
  const [i, set] = useState(0);
  const rows = [
      [32, 54, 86],
      [36, 55, 80],
      [43, 50, 78],
    ],
    scores = rows[i];
  return (
    <Frame
      title="1순위 지명권이 최하위 성적도 높일까?"
      kind="가상 리그"
      note={
        <>
          <strong>최저 성과 {Math.min(...scores)}점</strong>　
          {
            [
              '지난 시즌 상위 팀에 우선권을 줬어요.',
              '최하위 팀이 먼저 지명하지만 훈련 여건은 그대로예요.',
              '최하위 팀 지명권과 훈련 지원을 묶었어요.',
            ][i]
          }{' '}
          다른 기본 조건이 같다고 가정하면, 차등의 원칙은 가능한 제도 중 최소
          수혜자의 몫이 가장 큰 쪽을 봐요.
        </>
      }
    >
      <Scene
        label="세 팀의 지난해 순위와 드래프트 이후 가상 성과"
        h={218}
        bg="#213e38"
      >
        <circle cx="240" cy="110" r="62" fill="none" stroke="#ffffff24" />
        <path d="M240 0V220" stroke="#ffffff24" />
        <T x={24} y={29} c="white" anchor="start">
          지난 시즌
        </T>
        <T x={454} y={29} c="white" anchor="end">
          예상 성과 · 점
        </T>
        {scores.map((s, j) => (
          <g key={j} transform={'translate(0 ' + (58 + j * 57) + ')'}>
            <T x={58} y={5} c="white">
              {['하위', '중위', '상위'][j]}
            </T>
            <rect
              x="105"
              y="-12"
              width={s * 3.4}
              height="24"
              rx="3"
              fill={j ? '#93bcb0' : '#ffc776'}
            />
            <T x={124 + s * 3.4} y={6} c="white">
              {s}
            </T>
            {j === (i ? 0 : 2) && (
              <T x={111} y={6} anchor="start" size={14}>
                ★ 1순위
              </T>
            )}
          </g>
        ))}
      </Scene>
      <Pick
        label="규칙"
        items={['A 상위 우선', 'B 하위 우선', 'C 하위 + 훈련']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Buffet() {
  const [price, P] = useState(1),
    [full, F] = useState(1),
    [extra, E] = useState(1000);
  const net = buffet(full, extra);
  return (
    <Frame
      kind="뷔페 계산대 · 가정"
      title="한 접시 더 담을까?"
      note={
        <>
          <strong>
            {net > 0
              ? '한 접시 더'
              : net < 0
                ? '여기서 멈추기'
                : '두 선택의 순편익이 같아요'}
          </strong>
          　다음 접시의 순편익은 {net.toLocaleString('ko-KR')}원이에요. 이미
          지불한 입장료만 바꿔 보세요.
        </>
      }
    >
      <Scene label="접시에 담긴 음식과 입장료 영수증" bg="#dcc6a1" h={222}>
        <circle cx={125} cy={111} r={95} fill="#ac936c" />
        <circle cx={123} cy={106} r={95} fill="#fffef8" />
        <circle cx={123} cy={106} r={74} stroke="#ccc2ad" fill="#f6f1e4" />
        {seq(10 - full * 4).map(j => (
          <ellipse
            key={j}
            transform={'rotate(' + j * 137 + ' 123 106)'}
            cx={123}
            cy={64 + j * 3}
            rx="25"
            ry="15"
            fill={['#51805a', '#be5325', '#e2af3a'][j % 3]}
            stroke="#ffffff66"
          />
        ))}
        <path d="M245 14H460V206H245Z" fill={paper} />
        <T x={352} y={42}>
          식사 영수증
        </T>
        <T x={352} y={73}>
          결제 완료　{price * 2 + 2}만 원
        </T>
        <path d="M264 67H441" stroke={accent} strokeWidth={2} />
        <T x={352} y={109}>
          다음 접시　{buffet(full, 0)}원
        </T>
        <T x={352} y={137}>
          추가 비용　{extra}원
        </T>
        <path d="M265 151H440" stroke={ink} strokeDasharray="3 4" />
        <T x={352} y={184} c={accent} size={20}>
          차이　{net}원
        </T>
      </Scene>
      <Pick
        label="입장료"
        items={['2만 원', '4만 원', '6만 원']}
        i={price}
        on={P}
      />
      <Pick
        label="포만감"
        items={['허기짐', '적당함', '배부름']}
        i={full}
        on={F}
      />
      <Range
        label="추가요금"
        v={extra}
        max={8000}
        step={500}
        unit="원"
        on={E}
      />
    </Frame>
  );
}
export function Justice() {
  const [i, set] = useState(0);
  return (
    <Frame
      kind="같은 장학금, 다른 판단"
      title="세금으로 마련한 장학금을 누구에게?"
      note={
        [
          '롤스는 교육 기회와 가장 불리한 학생의 처지가 실제로 개선되는지 물어요.',
          '노직은 재산을 얻고 이전하는 과정과 세금을 걷는 과정이 정당했는지 물어요.',
          '샌델은 공동체가 장학금으로 어떤 가치를 기리고 싶은지 먼저 토론하자고 물어요.',
        ][i]
      }
    >
      <Scene
        h={175}
        label="세금 징수에서 공동체 논의를 거쳐 장학생에게 전달되는 과정"
      >
        {[Scale, Users, GraduationCap].map((Icon, k) => (
          <g key={k} transform={'translate(' + (77 + k * 163) + ' 64)'}>
            <circle r={44} fill={i === [1, 2, 0][k] ? accent : '#d4cebd'} />
            <Icon
              x={-23}
              y={-23}
              width={46}
              height={46}
              stroke={i === [1, 2, 0][k] ? paper : ink}
              strokeWidth={1.4}
            />
            <T x={0} y={78}>
              {['세금 징수', '배분 목적', '수혜 학생'][k]}
            </T>
          </g>
        ))}
        <Arrow d="M127 64H188" />
        <Arrow d="M290 64H351" />
      </Scene>
      <Pick label="시점" items={['롤스', '노직', '샌델']} i={i} on={set} />
    </Frame>
  );
}
export function Ice() {
  const [i, set] = useState(0);
  return (
    <Frame
      kind="평화의 빙산"
      title="총성이 멎은 뒤에도 무엇이 남을까?"
      note={
        [
          '갈퉁의 소극적 평화는 직접적 폭력이 멈춘 상태예요. 물 아래의 차별과 빈곤은 남을 수 있어요.',
          '적극적 평화는 제도 속 차별과 기본적 필요를 가로막는 구조도 바꾸려는 노력이에요.',
          '칸트는 공화적 정치 체제, 자유로운 국가들의 연맹, 세계 시민의 권리에서 지속 가능한 평화의 조건을 찾았어요.',
        ][i]
      }
    >
      <Scene label="수면 위의 직접 폭력과 아래의 구조적 폭력" bg="#e0e9ea">
        <rect y={91} width={480} height={170} fill="#164559" />
        <path d="M109 91L210 15L241 45L288 32L366 91Z" fill="white" />
        <path
          d="M109 93L179 195L266 237L366 93Z"
          fill={i === 1 ? '#a4ddc7' : '#95bcca'}
        />
        <path
          d="M210 15L242 90L110 90ZM179 195L235 98L266 237"
          fill="#6ea1ac"
          opacity=".35"
        />
        <T x={239} y={76} c={i === 0 ? accent : ink}>
          직접 폭력 중단
        </T>
        <T x={236} y={133}>
          구조적 폭력
        </T>
        <T x={240} y={164} c={i === 1 ? sea : ink}>
          {i === 1 ? '차별 해소' : '빈곤 · 차별'}
        </T>
        <T x={59} y={116} c="white">
          수면 아래
        </T>
        {i === 2 && (
          <T x={372} y={216} c="white">
            국가 간 협력
          </T>
        )}
      </Scene>
      <Pick
        label="초점"
        items={['소극적 평화', '적극적 평화', '칸트의 제도']}
        i={i}
        on={set}
      />
    </Frame>
  );
}

export function Knowledge() {
  const [i, set] = useState(2);
  return (
    <Frame
      title="한 질문을 나누고 다시 연결하기"
      kind="지식의 역사"
      note={
        [
          '아리스토텔레스는 자연과 윤리, 정치에 걸친 질문을 함께 탐구했어요.',
          '연구 분야가 세분되면서 분야별 설명과 방법이 정교해졌어요.',
          '윌슨의 통섭은 서로 다른 분야의 설명을 연결해 복잡한 현상을 이해하려는 시도예요.',
        ][i]
      }
    >
      <Scene
        label="하나의 책에서 여러 전문 분야로 갈라지고 다시 이어지는 연결망"
        h={205}
      >
        <BookOpen
          x={18}
          y={79}
          width={52}
          height={52}
          stroke={i === 0 ? accent : ink}
        />
        {['자연', '사회', '윤리'].map((a, k) => (
          <g key={a}>
            <path
              d={'M69 104 Q130 ' + (40 + k * 65) + ' 170 ' + (40 + k * 65)}
              fill="none"
              stroke={i === 1 ? accent : ink}
              strokeWidth="2"
            />
            <T x={201} y={46 + k * 65}>
              {a}
            </T>
            {i === 2 && (
              <path
                d={
                  'M230 ' + (40 + k * 65) + 'Q303 ' + (40 + k * 65) + ' 351 104'
                }
                fill="none"
                stroke={accent}
                strokeWidth="3"
              />
            )}
          </g>
        ))}
        <circle cx={394} cy={102} r={49} fill={i === 2 ? accent : '#cac5b5'} />
        <T x={394} y={108} c="white">
          통섭
        </T>
      </Scene>
      <Pick label="시대" items={['고대', '전문화', '재연결']} i={i} on={set} />
    </Frame>
  );
}
export function Harvard() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="오랜 관계와 건강을 함께 추적하면"
      kind="종단 연구"
      note="여러 시점에 같은 사람을 관찰해요. 관계 만족도와 건강 사이의 연관성을 발견해도 생활 습관, 소득, 기존 건강 상태 같은 다른 설명을 함께 검토해야 해요."
    >
      <Scene
        h={212}
        label="중년의 관계 만족도와 노년 건강에 동시에 영향을 미칠 수 있는 요인"
      >
        <path d="M44 134H439" stroke="#b7ae98" strokeWidth={3} />
        {[
          ['연구 시작', '1938년'],
          ['관계 만족도', '중년'],
          ['건강 상태', '노년'],
        ].map(([n, a], k) => (
          <g key={n}>
            <circle cx={71 + k * 163} cy={134} r={8} fill={k ? accent : ink} />
            <T x={71 + k * 163} y={166}>
              {n}
            </T>
            <T x={71 + k * 163} y={190} size={14}>
              {a}
            </T>
          </g>
        ))}
        <Arrow d="M246 121Q315 71 385 121" />
        <Arrow d="M280 42L236 101" dash color={sea} />
        <Arrow d="M336 42L398 101" dash color={sea} />
        <T x={306} y={30} c={sea}>
          {['생활 습관', '소득', '기존 건강 상태'][i]}
        </T>
      </Scene>
      <Pick label="다른 요인" items={['습관', '소득', '건강']} i={i} on={set} />
    </Frame>
  );
}
export function Carson() {
  const [i, set] = useState(2);
  return (
    <Frame
      title="해충에서 새의 둥지까지"
      kind="환경사"
      note={
        [
          'DDT는 해충을 줄이는 데 쓰였어요.',
          '먹이사슬을 따라 일부 잔류 물질이 농축되고 새의 번식에도 영향을 줄 수 있어요.',
          '카슨은 생태 피해와 공적 규제 논의를 이끌었어요. 레오폴드의 대지 윤리로 보면 흙·물·동식물도 윤리적 고려 대상이에요.',
        ][i]
      }
    >
      <Scene
        h={211}
        label="토양, 곤충, 새와 알에 이어지는 잔류 물질"
        bg="#e3ebdc"
      >
        <path d="M0 147Q120 99 220 149T480 132V211H0" fill="#b2c49a" />
        <path d="M38 139Q39 39 102 50Q113 103 38 139" fill={sea} />
        <path
          d="M181 88l-26 -18m26 37l-29 18m61 -37l26 -18m-26 37l29 18"
          stroke={ink}
          strokeWidth="4"
        />
        <ellipse cx="197" cy="99" rx="20" ry="32" fill="#61553d" />
        <path
          d="M316 101q53 10 61 -39a21 21 0 1 1 40 17q-3 89 -101 22"
          fill="#495a5f"
        />
        <path d="M416 65l24 8l-24 6Z" fill={accent} />
        <circle cx={405} cy={65} r={3} fill="white" />
        {i > 0 &&
          seq(10).map(k => (
            <circle
              key={k}
              cx={359 + (k % 5) * 9}
              cy={100 + Math.floor(k / 5) * 10}
              fill="#ffba69"
              r={3}
            />
          ))}
        <circle cx={74} cy={83} r={4} fill="#ffba69" />
        <circle cx={195} cy={90} r={4} fill="#ffba69" />
        <circle cx={199} cy={103} r={4} fill="#ffba69" />
        <Arrow d="M113 96H145" />
        <Arrow d="M253 96H305" />
        <T x={240} y={188}>
          주황 점 · 잔류 물질 농도 예시
        </T>
      </Scene>
      <Pick
        label="시선"
        items={['방제', '생태 피해', '대지 윤리']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Rights() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="부당한 법 앞에서 시민은?"
      kind="시민과 국가"
      note={
        [
          '로크에게 정부는 시민의 동의로 자연권을 보호해요. 권리를 지속적으로 침해한다면 저항할 근거가 생겨요.',
          '루소에게 정당한 법은 공동선을 지향하는 일반의지에서 나와요. 시민은 법의 주인이자 구성원이에요.',
          '소로는 양심에 반하는 부정의에 협력하지 않을 책임을 강조했어요.',
        ][i]
      }
    >
      <Scene label="권력의 정당성과 시민의 대응을 세 관점에서 비교" h={186}>
        {[Scale, Vote, Hand].map((Icon, j) => (
          <g key={j} opacity={i === j ? 1 : 0.56}>
            <Icon
              x={52 + j * 160}
              y={16}
              width={56}
              height={56}
              strokeWidth={1.35}
              stroke={i === j ? accent : ink}
            />
            <T x={80 + j * 160} y={99}>
              {['로크', '루소', '소로'][j]}
            </T>
            <T x={80 + j * 160} y={132}>
              {['자연권', '일반의지', '양심'][j]}
            </T>
            <T x={80 + j * 160} y={161} c={accent}>
              {['저항권', '입법 참여', '불복종'][j]}
            </T>
          </g>
        ))}
      </Scene>
      <Pick label="관점" items={['로크', '루소', '소로']} i={i} on={set} />
    </Frame>
  );
}
export function Economy() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="시장이 움직이는 세 가지 크기"
      kind="경제사"
      note={
        [
          '스미스는 분업과 교환이 생산성을 높이고 가격이 선택을 조정하는 과정을 설명했어요.',
          '리카도의 비교우위는 더 적은 기회비용으로 만들 수 있는 품목에 주목해요.',
          '케인스는 경제 전체의 수요 부족이 생산과 고용을 동시에 위축시킬 수 있다고 봤어요.',
        ][i]
      }
    >
      <Scene label="개인 간 거래, 국가별 특화, 거시경제 순환" h={184}>
        {[
          [80, 88],
          [400, 88],
        ].map(([x, y], j) => (
          <g key={x}>
            <circle cx={x} cy={y} r={52} fill={j ? sea : ink} />
            <T x={x} y={y + 6} c={paper}>
              {
                [
                  ['생산자', '소비자'],
                  ['A국', 'B국'],
                  ['가계', '기업'],
                ][i][j]
              }
            </T>
          </g>
        ))}
        <Arrow d="M139 72Q240 9 341 72" />
        <Arrow d="M341 104Q240 168 139 104" color={sea} />
        <T x={240} y={30}>
          {['상품', '직물', '소비 지출'][i]}
        </T>
        <T x={240} y={163}>
          {['대금', '포도주', '임금과 고용'][i]}
        </T>
      </Scene>
      <Pick
        label="설명 단위"
        items={['스미스 · 개인', '리카도 · 국가', '케인스 · 경제 전체']}
        i={i}
        on={set}
      />
    </Frame>
  );
}
export function Future() {
  const [i, set] = useState(0);
  return (
    <Frame
      title="성장 속도와 다음 세대의 몫"
      kind="사상 실험"
      note={
        i
          ? '브룬틀란 보고서의 질문은 오늘의 필요를 채우면서 미래 세대가 자신의 필요를 채울 능력을 남길 수 있느냐는 거예요.'
          : '맬서스가 가정한 등비 인구 증가와 등차 식량 증가를 그렸어요. 실제 인구 통계나 미래 예측은 아니에요.'
      }
    >
      <Scene label="세대에 따른 인구·식량 곡선과 지속가능성" h={206}>
        <path d="M55 18V164H450" stroke={ink} fill="none" />
        {i === 0 ? (
          <>
            <path
              d="M55 154L150 145L245 126L340 88L435 12"
              stroke={accent}
              strokeWidth="4"
              fill="none"
            />
            <path d="M55 154L435 114" stroke={sea} strokeWidth="4" />
            <T x={366} y={35} c={accent}>
              인구
            </T>
            <T x={399} y={141} c={sea}>
              식량
            </T>
          </>
        ) : (
          seq(5).map(k => (
            <g key={k}>
              <rect x={74 + k * 78} y={47} width={49} height={117} fill={sea} />
              <rect
                x={74 + k * 78}
                y={47}
                width={49}
                height={39}
                fill="#cb9d68"
              />
            </g>
          ))
        )}
        <T x={70} y={192}>
          현재
        </T>
        <T x={391} y={192}>
          미래 세대
        </T>
        {!!i && (
          <T x={238} y={28}>
            사용분과 남겨 둘 기반 · 예시
          </T>
        )}
      </Scene>
      <Pick label="질문" items={['맬서스', '브룬틀란']} i={i} on={set} />
    </Frame>
  );
}
