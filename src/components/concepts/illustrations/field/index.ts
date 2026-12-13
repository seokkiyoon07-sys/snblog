import dynamic from 'next/dynamic';
import type { Pair } from './kit';
export const fieldPlates: Record<string, Pair> = {
  'soc1-01-perspective': {
    spark: dynamic(() => import('./Local').then(m => m.Delivery)),
    history: dynamic(() => import('./Society').then(m => m.Knowledge)),
  },
  'soc1-02-happiness': {
    spark: dynamic(() => import('./Society').then(m => m.Harvard)),
    history: dynamic(() => import('./Maps').then(m => m.Happiness)),
  },
  'soc1-03-nature': {
    spark: dynamic(() => import('./Local').then(m => m.Park)),
    history: dynamic(() => import('./Society').then(m => m.Carson)),
  },
  'soc1-04-culture': {
    spark: dynamic(() => import('./Maps').then(m => m.Fusion)),
    history: dynamic(() => import('./Maps').then(m => m.Regions)),
  },
  'soc1-05-space': {
    spark: dynamic(() => import('./Local').then(m => m.Walk)),
    history: dynamic(() => import('./Local').then(m => m.Soho)),
  },
  'soc2-01-human-rights': {
    spark: dynamic(() => import('./Society').then(m => m.SearchResult)),
    history: dynamic(() => import('./Society').then(m => m.Rights)),
  },
  'soc2-02-justice': {
    spark: dynamic(() => import('./Society').then(m => m.Draft)),
    history: dynamic(() => import('./Society').then(m => m.Justice)),
  },
  'soc2-03-market': {
    spark: dynamic(() => import('./Society').then(m => m.Buffet)),
    history: dynamic(() => import('./Society').then(m => m.Economy)),
  },
  'soc2-04-globalization': {
    spark: dynamic(() => import('./Maps').then(m => m.Exchange)),
    history: dynamic(() => import('./Society').then(m => m.Ice)),
  },
  'soc2-05-future': {
    spark: dynamic(() => import('./Maps').then(m => m.EarthDay)),
    history: dynamic(() => import('./Society').then(m => m.Future)),
  },
  'sci1-01-basics': {
    spark: dynamic(() => import('./Measure').then(m => m.Kilo)),
    history: dynamic(() => import('./Measure').then(m => m.Units)),
  },
  'sci1-02-universe': {
    spark: dynamic(() => import('./Measure').then(m => m.Horn)),
    history: dynamic(() => import('./Measure').then(m => m.Expansion)),
  },
  'sci1-03-bonding': {
    spark: dynamic(() => import('./Matter').then(m => m.Salt)),
    history: dynamic(() => import('./Matter').then(m => m.Gallium)),
  },
  'sci1-04-materials': {
    spark: dynamic(() => import('./Matter').then(m => m.Touch)),
    history: dynamic(() => import('./Archive').then(m => m.DNA)),
  },
  'sci1-05-earth-sys': {
    spark: dynamic(() => import('./Earth').then(m => m.Mountain)),
    history: dynamic(() => import('./Earth').then(m => m.Drift)),
  },
  'sci1-06-mechanics': {
    spark: dynamic(() => import('./Archive').then(m => m.Apollo)),
    history: dynamic(() => import('./Earth').then(m => m.Orbit)),
  },
  'sci1-07-life-sys': {
    spark: dynamic(() => import('./Life').then(m => m.Message)),
    history: dynamic(() => import('./Life').then(m => m.Code)),
  },
  'sci2-01-evolution': {
    spark: dynamic(() => import('./Life').then(m => m.Selection)),
    history: dynamic(() => import('./Archive').then(m => m.Finches)),
  },
  'sci2-02-chem-change': {
    spark: dynamic(() => import('./Matter').then(m => m.Kitchen)),
    history: dynamic(() => import('./Matter').then(m => m.Balance)),
  },
  'sci2-03-ecosystem': {
    spark: dynamic(() => import('./Earth').then(m => m.Elk)),
    history: dynamic(() => import('./Archive').then(m => m.Carbon)),
  },
  'sci2-04-energy': {
    spark: dynamic(() => import('./Power').then(m => m.Charge)),
    history: dynamic(() => import('./Power').then(m => m.Ring)),
  },
  'sci2-05-future-sci': {
    spark: dynamic(() => import('./Archive').then(m => m.Snow)),
    history: dynamic(() => import('./Life').then(m => m.Vaccine)),
  },
};
