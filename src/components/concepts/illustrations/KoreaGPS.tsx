'use client';
import { useEffect, useRef, useState } from 'react';
import { LocateFixed, Orbit, Smartphone, ZoomIn, ZoomOut } from 'lucide-react';
import type { createGlobe } from './gpsScene';
import styles from './KoreaGPS.module.css';

const cities = [
  { name: '서울', latitude: 37.5665, longitude: 126.978 },
  { name: '부산', latitude: 35.1796, longitude: 129.0756 },
  { name: '제주', latitude: 33.4996, longitude: 126.5312 },
];
type Globe = Awaited<ReturnType<typeof createGlobe>>;

export function KoreaGPS() {
  const [count, setCount] = useState(2);
  const [city, setCity] = useState(cities[0]);
  const [north, setNorth] = useState(false);
  const [close, setClose] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    'loading'
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const globe = useRef<Globe | null>(null);
  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import('./gpsScene')
          .then(({ createGlobe }) =>
            createGlobe(
              element,
              Array.from(group.current?.children ?? []) as HTMLElement[]
            )
          )
          .then(model => {
            if (cancelled) {
              model.dispose();
              return;
            }
            globe.current = model;
            setStatus('ready');
          })
          .catch(() => {
            if (!cancelled) setStatus('fallback');
          });
      },
      { rootMargin: '600px' }
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      globe.current?.dispose();
      globe.current = null;
    };
  }, []);
  useEffect(() => {
    globe.current?.update({ ...city, count, close, north });
  }, [city, count, close, north, status]);
  const description = [
    '하늘색 원 어디에 있어도 위성 A까지의 거리는 같아요. 지구 표면에 그린 이 원을 따라가 보세요.',
    north
      ? '화면에선 선이 짧아 보여도 실제 모형에서 위성 A까지의 거리도, B까지의 거리도 변하지 않아요. 위성 3대를 선택하면 보라색 원이 어느 후보를 지나는지 알 수 있어요.'
      : close || status !== 'ready'
        ? '두 원은 한국과 북쪽에서 두 번 만나요. 위성 3대를 선택해 어느 곳이 남는지 보세요.'
        : '하늘색 원과 노란 원이 두 곳에서 만나요. ‘다른 후보’를 눌러 두 위성까지의 거리를 비교해 보세요.',
    '보라색 원은 북쪽 교점을 지나지 않아요. 세 위성까지의 거리가 모두 맞는 곳은 ' +
      city.name +
      ' 한 곳이에요.',
  ][count - 1];
  return (
    <figure
      id="gps"
      data-unit-activity="위성으로 위치 찾기"
      className={styles.gps}
      data-experiment="gps"
      aria-label="한반도에서 찾는 GPS 원의 교점"
    >
      <div className={styles.space} data-close={close} data-count={count}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={
            '지구 위 위성 ' + count + '대와 ' + city.name + '을 지나는 거리 원'
          }
        />
        {status === 'fallback' && (
          <div
            className={styles.poster}
            style={{
              backgroundImage: 'url(/images/problems/gps-' + count + '.webp)',
            }}
          />
        )}
        <div className={styles.labels} ref={group} hidden={status !== 'ready'}>
          {['A', 'B', 'C'].map((name, i) => (
            <span
              hidden={close || i >= count}
              className={styles.sat}
              key={name}
            >
              위성 {name}
            </span>
          ))}
          <span
            className={styles.pin}
            data-fix={count === 3}
            data-muted={north}
          >
            <i />
            <b>
              <Smartphone size={15} />
              대한민국 · {city.name}
            </b>
          </span>
          <span hidden={count !== 2 || close} className={styles.north}>
            <i />
            <button
              type="button"
              aria-pressed={north}
              onClick={() => setNorth(!north)}
            >
              {north ? '한국과 비교' : '다른 후보'}
            </button>
          </span>
        </div>
        <div className={styles.tools}>
          <span>
            <Orbit size={17} />
            GPS
          </span>
          {status === 'ready' && (
            <button
              type="button"
              onClick={() => {
                setNorth(false);
                setClose(v => !v);
              }}
            >
              {close ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
              {close ? '지구 전체' : '한반도 확대'}
            </button>
          )}
        </div>
        {status === 'loading' && (
          <span className={styles.wait}>지구를 불러오는 중…</span>
        )}
        <small>NASA Blue Marble</small>
        {status === 'ready' && (
          <div className={styles.cities} aria-label="스마트폰 위치">
            {cities.map(place => (
              <button
                type="button"
                key={place.name}
                aria-pressed={city === place}
                onClick={() => {
                  setNorth(false);
                  setCity(place);
                  setClose(true);
                }}
              >
                {place.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <figcaption>
        <div className={styles.steps} aria-label="위성 수">
          {['위성 1대', '위성 2대', '위성 3대'].map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={count === i + 1}
              onClick={() => {
                setNorth(false);
                setCount(i + 1);
                setClose(false);
              }}
            >
              <i />
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <strong>
            <LocateFixed size={18} />
            {
              [
                '후보는 원 위의 모든 점',
                north
                  ? '공간에서 두 거리 모두 같아요'
                  : '아직 두 곳이 가능해요',
                '세 원의 교점은 ' + city.name,
              ][count - 1]
            }
          </strong>
          <p>{description}</p>
        </div>
        <small>
          지구를 구로 보고 지표면 높이와 시각을 안다고 가정한 모형입니다. 위성
          크기와 고도는 보기 쉽게 조정했습니다.
        </small>
      </figcaption>
    </figure>
  );
}
