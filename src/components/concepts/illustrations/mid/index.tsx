import type { ComponentType } from 'react';
import { Sight, Slope, TriangleLab } from './Labs';
import { Bridge, Earth, Loop, ScaleLaw, Sheets } from './Applications';
import {
  Cone,
  Coordinates,
  Euclid,
  Euler,
  Irrational,
  Pyramid,
  Semicircle,
  Tablet,
} from './History';
export const middlePlates: Record<
  string,
  { spark: ComponentType; history: ComponentType }
> = {
  'mid-01-angle-parallel': { spark: Earth, history: Euclid },
  'mid-02-triangle-centers': { spark: TriangleLab, history: Euler },
  'mid-03-similarity': { spark: ScaleLaw, history: Pyramid },
  'mid-04-pythagoras-trig': { spark: Loop, history: Tablet },
  'mid-05-circle': { spark: Sight, history: Semicircle },
  'mid-06-roots-factor': { spark: Sheets, history: Irrational },
  'mid-07-linear-func': { spark: Slope, history: Coordinates },
  'mid-08-quad-func': { spark: Bridge, history: Cone },
};
