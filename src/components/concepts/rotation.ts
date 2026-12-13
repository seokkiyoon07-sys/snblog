export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function rotatePoint(p: Vec3, yawDeg: number, pitchDeg: number): Vec3 {
  const ry = degToRad(yawDeg);
  const rx = degToRad(pitchDeg);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);

  // Rotate around Y axis (yaw)
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  // Rotate around X axis (pitch)
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}
