export function getItem<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getTrafficTime(distance: number, mode: string): number {
  const speeds: Record<string, number> = {
    '步行': 5,
    '骑行': 15,
    '公交': 20,
    '地铁': 30,
    '驾车': 40,
    '打车': 35,
  };
  const speed = speeds[mode] || 20;
  return Math.round((distance / speed) * 60);
}

export function getTrafficCost(distance: number, mode: string): number {
  const costs: Record<string, number> = {
    '步行': 0,
    '骑行': 1,
    '公交': 2,
    '地铁': 3,
    '驾车': distance * 0.8,
    '打车': 2 + distance * 2.5,
  };
  return Math.round((costs[mode] || 0) * 10) / 10;
}

export function getPriceLabel(range: string): string {
  const labels: Record<string, string> = {
    budget: '￥30以下',
    moderate: '￥30-80',
    expensive: '￥80-150',
    luxury: '￥150+',
  };
  return labels[range] || range;
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getRandomColor(index: number): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2',
  ];
  return colors[index % colors.length];
}
