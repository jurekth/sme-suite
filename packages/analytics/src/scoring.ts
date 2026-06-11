function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function getExperienceScore({
  bounceRate,
  avgDuration,
}: {
  bounceRate: number;
  avgDuration: number;
}) {
  const bouncePenalty = clamp((bounceRate - 0.45) / 0.35, 0, 1) * 35;
  const durationPenalty = clamp((120 - avgDuration) / 120, 0, 1) * 34;

  return Math.round(clamp(100 - bouncePenalty - durationPenalty, 0, 100));
}
