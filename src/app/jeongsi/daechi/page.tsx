import type { Metadata } from 'next';
import JeongsiNotice2027 from '@/components/JeongsiNotice2027';

export const metadata: Metadata = {
  title:
    '2027학년도 수능 성적표 제출 및 정시 상담·장학 안내 | SN고요의숲 대치점',
  description:
    'SN고요의숲 대치점 2027학년도 수능 성적표 제출, 업로드 여부 확인, 정시 배치상담 예약 및 장학 안내입니다.',
  robots: { index: false, follow: false },
};

export default function JeongsiDaechiPage() {
  return <JeongsiNotice2027 campus="daechi" />;
}
