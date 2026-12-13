import { useId } from 'react';

function Pear({
  x,
  y,
  size,
  turn,
}: {
  x: number;
  y: number;
  size: number;
  turn: number;
}) {
  return (
    <g
      transform={
        'translate(' +
        x +
        ' ' +
        y +
        ') rotate(' +
        turn +
        ') scale(' +
        size +
        ')'
      }
    >
      <path
        d="M-5 -37 Q-6 -51 6 -65"
        stroke="#694633"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M0 -55 Q-22 -82 -54 -62 Q-30 -38 0 -55" fill="#3c8156" />
      <path d="M-3 -55 L-42 -62" stroke="#89b864" strokeWidth="2" />
      <path
        d="M0 -39 C37 -51 56 -12 40 23 C27 54 -25 54 -41 22 C-58 -15 -33 -49 0 -39"
        fill="#e49734"
      />
      <path
        d="M0 -39 C25 -48 40 -25 32 1 C24 30 -13 39 -39 24 C-59 -10 -32 -52 0 -39"
        fill="#ffcb56"
      />
      <path
        d="M-30 -9 Q-27 -21 -16 -23"
        stroke="#fff2aa"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      {Array.from({ length: 20 }, (_, i) => (
        <circle
          key={i}
          cx={(Math.sin(2.4 * i) * Math.sqrt(i) * 8).toFixed(3)}
          cy={(Math.cos(2.4 * i) * Math.sqrt(i) * 8).toFixed(3)}
          r="1.15"
          fill={i % 2 ? '#c1802d' : '#ffeb9c'}
        />
      ))}
    </g>
  );
}
function Orchard() {
  return (
    <>
      <path d="M0 170 Q110 66 193 105 T425 62 V210 H0" fill="#a6cca4" />
      <path d="M0 172 Q227 69 420 140 V210 H0" fill="#70a676" />
      <path d="M0 178 Q209 120 420 139 V210 H0" fill="#d2d978" />
      <path
        d="M224 139 L97 210 H187Z M232 139 L255 210 H364Z M236 139 L420 188 V158Z"
        fill="#aecc70"
      />
      {[0, 1, 2].map(i => (
        <g
          key={i}
          transform={
            'translate(' +
            (130 + i * 45) +
            ' ' +
            (159 - i * 8) +
            ') scale(' +
            (1 - i * 0.2) +
            ')'
          }
        >
          <path d="M0 -35 V3" stroke="#745034" strokeWidth="6" />
          <path
            d="M-21 -13Q-46 -28 -24 -47Q-15 -75 8 -58 Q37 -60 30 -38Q51 -9 12 -11Z"
            fill="#448560"
          />
          <path
            d="M-31 -33 Q-24 -74 8 -58 Q21 -60 27 -52 Q-3 -53 -4 -36Z"
            fill="#70a452"
          />
          <circle cx="-16" cy="-34" r="4.4" fill="#fdda69" />
          <circle cx="13" cy="-42" r="4.5" fill="#ffc75a" />
          <circle cx="21" cy="-23" r="4" fill="#ffdc76" />
        </g>
      ))}
      <path d="M416 182 Q244 130 72 210 H420" fill="#609748" />
      <path
        d="M442 -14 Q376 43 422 213 H353 Q389 106 359 59 Q297 16 178 15 L176 5 Q322 9 364 27 L375 -18"
        fill="#6b4535"
      />
      <path
        d="M422 0 Q350 100 278 65 M335 36Q318 69 244 68"
        stroke="#67432d"
        fill="none"
        strokeWidth="10"
      />
      <path
        d="M99 -5 Q89 16 124 17 Q142 50 190 24 Q222 39 262 15 Q320 31 343 12 Q381 41 435 23 V-10"
        fill="#31684d"
      />
      <path
        d="M144 -5 Q153 15 193 13 Q213 25 243 8 Q284 16 307 -5"
        fill="#599557"
      />
      <path
        d="M282 53 Q211 4 187 64 Q226 85 282 53 M326 64 Q384 26 387 75 Q349 91 326 64"
        fill="#418250"
      />
      <Pear x={259} y={103} size={0.85} turn={17} />
      <Pear x={331} y={129} size={1.08} turn={-11} />
      <path
        d="M420 205 Q402 142 363 170 Q311 150 290 209 M380 207 Q277 147 213 210"
        fill="#27634d"
      />
      <path
        d="M378 207 Q318 166 268 205 M349 201 Q358 156 418 152"
        fill="#4e955d"
      />
    </>
  );
}
function Harbor() {
  return (
    <>
      <path
        d="M0 151 L118 108 Q167 69 209 111 L280 130 L359 103 Q380 90 420 96 V198H0"
        fill="#86b9bd"
      />
      <path d="M0 146 Q100 111 193 133 T420 100 V210H0" fill="#57949c" />
      <rect x="0" y="140" width="420" height="70" fill="#4cabc2" />
      <path
        d="M87 174 L210 169 L393 172L415 183 L235 194 L418 201 H86"
        fill="#2e8eab"
      />
      <path
        d="M96 197 L188 192 M103 157 H162 M227 186 H338 M309 196 H355 M374 153 H420 M165 148H200"
        stroke="#b1e7ed"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M75 152 L120 131 L175 133 L198 152" fill="#326d79" />
      <path d="M127 136 L136 69 H150 L160 136Z" fill="#fff6dd" />
      <path
        d="M134 84H152L155 104H131Z M129 119H158L160 136H127Z"
        fill="#ce5140"
      />
      <path
        d="M132 70V54H154V70Z M125 54L143 40L161 54Z M128 69H158V75H128Z"
        fill="#23465c"
      />
      <path d="M138 59H148V67H138Z" fill="#f9d371" />
      <path d="M287 148 L287 25" stroke="#23445c" strokeWidth="4" />
      <path d="M282 34 Q244 75 194 122 L282 118Z" fill="#faf5df" />
      <path d="M282 34 Q276 95 194 122 L282 118Z" fill="#fffdf6" />
      <path d="M292 32 Q340 78 365 124 L292 117Z" fill="#f6a54e" />
      <path d="M292 32 Q324 65 333 112 L292 103Z" fill="#e56945" />
      <path d="M287 23 L244 29 L287 38" fill="#d85235" />
      <path d="M186 136 L379 136 L351 165 Q302 178 216 165Z" fill="#214862" />
      <path d="M190 140 L375 140 L368 148 L199 148Z" fill="#fff4da" />
      <path
        d="M183 165 Q202 158 225 164 Q262 174 286 164 Q328 156 359 163 L391 163"
        stroke="#eefaf9"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[
        [211, 43],
        [354, 51],
        [381, 32],
      ].map(([x, y]) => (
        <path
          key={x}
          d={'M' + x + ' ' + y + ' q8 -5 15 3 q6 -8 15 -6'}
          stroke="#24526d"
          strokeWidth="2.7"
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </>
  );
}
export function AttentionScene({ port }: { port: boolean }) {
  const id = useId();
  const sky = port ? '#d9f1fc' : '#fff4d8';
  return (
    <svg
      viewBox="0 0 420 200"
      preserveAspectRatio="xMaxYMid slice"
      width="420"
      height="200"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id}>
          <stop offset="0" stopColor={sky} />
          <stop offset=".31" stopColor={sky} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={sky} d="M0 0H420V200H0Z" />
      <circle
        cx={port ? 200 : 169}
        cy={port ? 81 : 64}
        r="27"
        fill={port ? '#ffcf78' : '#ffd474'}
      />
      <path
        d="M50 82 Q57 62 76 68 Q100 30 127 62 Q154 57 161 82Z"
        fill="white"
        opacity=".8"
      />
      {port ? <Harbor /> : <Orchard />}
      <rect width="420" height="200" fill={'url(#' + id + ')'} />
    </svg>
  );
}
