function ease(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Use the object's midpoint, so reversing the scroll retraces the same arc.
export function chapterPose(progress: number) {
  const arrive = ease(progress, -0.065, 0.39);
  const leave = ease(progress, 0.635, 1.06);
  const presence = arrive * (1 - leave);
  return { presence, turn: 1 - arrive - leave };
}

export function heroExit(progress: number) {
  return ease(progress, 0.025, 0.83);
}
