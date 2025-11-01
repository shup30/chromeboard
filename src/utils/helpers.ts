export function extractHostname(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch (e) {
    return url.replace(/https?:\/\//, '').split('/')[0];
  }
}

export function normalizeUrl(u: string): string {
  if (!u) return '';
  const hasProto = u.startsWith('http://') || u.startsWith('https://');
  return hasProto ? u : `https://${u}`;
}

export function getRandomColor(): string {
  const colors = [
    'from-purple-500 to-pink-500',
    'from-blue-500 to-cyan-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
    'from-pink-500 to-rose-500',
    'from-teal-500 to-green-500',
    'from-yellow-500 to-orange-500',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}