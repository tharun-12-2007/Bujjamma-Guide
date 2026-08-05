export function photoUrl(
  photoName?: string,
  maxWidth = 800
): string | undefined {
  if (!photoName) return undefined;

  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
    photoName
  )}?width=${maxWidth}`;
}