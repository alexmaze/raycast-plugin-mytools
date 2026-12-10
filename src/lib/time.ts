export interface TimeItem {
  title: string;
  value: string;
}

const LOCAL_SLASH = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
const LOCAL_DASH = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function localDate(match: RegExpMatchArray): Date | null {
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const date = new Date(year, month - 1, day, hour, minute, second);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute ||
    date.getSeconds() !== second
  ) {
    return null;
  }
  return date;
}

export function parseTimeInput(input: string): Date | null {
  const query = input.trim();
  if (!query) {
    return null;
  }

  const local = query.match(LOCAL_SLASH) ?? query.match(LOCAL_DASH);
  if (local) {
    return localDate(local);
  }

  if (/^\d+$/.test(query)) {
    const value = Number(query);
    const milliseconds = query.length === 10 ? value * 1000 : value;
    const date = new Date(milliseconds);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = Date.parse(query);
  if (Number.isNaN(parsed)) {
    return null;
  }
  return new Date(parsed);
}

export function formatTime(time: Date): TimeItem[] {
  const unixMilliseconds = time.getTime();
  const unixSeconds = Math.floor(unixMilliseconds / 1000);
  const year = time.getFullYear();
  const month = pad(time.getMonth() + 1);
  const day = pad(time.getDate());
  const hour = pad(time.getHours());
  const minute = pad(time.getMinutes());
  const second = pad(time.getSeconds());
  const clock = `${hour}:${minute}:${second}`;

  return [
    { title: "Unix 毫秒", value: String(unixMilliseconds) },
    { title: "Unix 秒", value: String(unixSeconds) },
    { title: "ISO 时间", value: time.toISOString() },
    { title: "本地时间", value: `${year}/${month}/${day} ${clock}` },
    { title: "本地时间", value: `${year}-${month}-${day} ${clock}` },
  ];
}
