export function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 250));
}

export function readingTime(body: string): string {
  return `${readingMinutes(body)} min read`;
}
