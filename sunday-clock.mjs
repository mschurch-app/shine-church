const OFFSET_MS = 8 * 3600000;
const DAY_MS = 86400000;
const START_MS = 10.5 * 3600000;
const END_MS = 12 * 3600000;

export function sundayState(nowMs = Date.now()) {
  if (typeof nowMs !== 'number' || !Number.isFinite(nowMs) || Number.isNaN(new Date(nowMs).getTime())) {
    throw new RangeError('nowMs must be a finite timestamp in milliseconds');
  }
  const local = nowMs + OFFSET_MS;
  const dayIndex = Math.floor(local / DAY_MS);
  const msOfDay = local - dayIndex * DAY_MS;
  // 1970-01-01 was Thursday (4); 0 = Sunday
  const weekday = (((dayIndex + 4) % 7) + 7) % 7;
  const inService = weekday === 0 && msOfDay >= START_MS && msOfDay < END_MS;
  let startDay = dayIndex + ((7 - weekday) % 7);
  if (weekday === 0 && msOfDay >= END_MS) startDay += 7;
  const startMs = startDay * DAY_MS + START_MS - OFFSET_MS;
  const remainingSeconds = inService ? 0 : Math.ceil((startMs - nowMs) / 1000);
  return { inService, startMs, remainingSeconds };
}
