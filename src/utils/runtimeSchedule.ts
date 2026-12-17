export interface RuntimeSchedule {
  id: string;
  name: string;
  type: 'interval' | 'times';
  intervalSeconds: number;
  times: string[];
}

export function nextScheduleTime(schedule: RuntimeSchedule, now = Date.now()): number {
  if (schedule.type === 'interval') return now + Math.max(1, schedule.intervalSeconds) * 1000;
  const candidates = schedule.times.filter(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)).map(t => {
    const date = new Date(now);
    const [hours, minutes] = t.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
    if (date.getTime() <= now) date.setDate(date.getDate() + 1);
    return date.getTime();
  });
  if (!candidates.length) throw new Error('Hãy thêm ít nhất một giờ chạy hợp lệ.');
  return Math.min(...candidates);
}

export async function runInBatches<T>(items: T[], size: number, restMs: number, run: (batch: T[]) => Promise<void>, wait: (ms: number) => Promise<void>, stopped: () => boolean, resting: (next: number) => void) {
  for (let index = 0; index < items.length && !stopped(); index += Math.max(1, size)) {
    await run(items.slice(index, index + Math.max(1, size)));
    if (index + size < items.length && !stopped()) {
      resting(index + size);
      await wait(restMs);
    }
  }
}
