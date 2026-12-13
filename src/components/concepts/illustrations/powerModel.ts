export const sources = {
  thermal: {
    name: '화력',
    drive: '연료 연소 → 물 끓이기',
    control: '연료 공급량',
    rotor: '증기 터빈',
    detail:
      '검은 석탄이 화로에서 타면서 보일러의 물을 끓입니다. 위쪽 관을 따라 흐르는 증기가 터빈 날개를 밀어냅니다.',
  },
  nuclear: {
    name: '원자력',
    drive: '핵분열 → 열 전달',
    control: '원자로 열출력',
    rotor: '증기 터빈',
    detail:
      '원자로에서 우라늄 원자핵이 쪼개질 때 열이 납니다. 주황색 관을 따라 도는 냉각수가 옆 탱크의 물에 열을 전달해 증기를 만듭니다.',
  },
  hydro: {
    name: '수력',
    drive: '댐의 물 → 낙차',
    control: '수문 열림',
    rotor: '수차',
    detail:
      '수문을 열면 높은 곳에 저장된 물이 관을 따라 내려옵니다. 물줄기가 수차 날개를 밀고 아래쪽으로 빠져나갑니다.',
  },
  wind: {
    name: '풍력',
    drive: '바람',
    control: '바람 세기',
    rotor: '풍력 터빈',
    detail:
      '바람이 강해질수록 줄무늬 바람자루가 수평으로 펴집니다. 바람이 날개를 돌리면 회전축에 연결된 코일도 함께 돕니다.',
  },
  solar: {
    name: '태양광',
    drive: '햇빛',
    rotor: null,
    detail:
      '태양 전지가 빛을 흡수하면 전하가 분리됩니다. 외부 회로를 연결하면 한 방향으로 전류가 흐릅니다.',
  },
  fuel: {
    name: '수소 연료전지',
    drive: '수소와 산소',
    rotor: null,
    detail:
      '수소가 내놓은 전자는 외부 회로로, 수소 이온은 막을 통해 이동합니다. 산소 쪽에서 다시 만나 물이 생깁니다.',
  },
} as const;
export type Source = keyof typeof sources;
export const modes = Object.keys(sources) as Source[];
export const tau = Math.PI * 2;

// The coil normal is parallel to the field at angle zero.
// Fixed turns, area and field. Voltage is normalized to the 90 rpm peak.
export const maxRpm = 90;
export function voltage(angle: number, rpm: number) {
  return (rpm / maxRpm) * Math.sin(angle);
}
export type Frame = {
  mode: Source;
  angle: number;
  rpm: number;
  input: boolean;
  time: number;
  flow: number;
  view: 'all' | 'input' | 'generator';
  yaw: number;
  pitch: number;
};
