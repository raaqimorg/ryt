export const REQUIRED_TOOLS = ['yt-dlp', 'ffmpeg'] as const;

export function findMissingTools(isInstalled: (name: string) => boolean): string[] {
  return REQUIRED_TOOLS.filter((name) => !isInstalled(name));
}

export function missingToolsMessage(missing: readonly string[]): string {
  const pronoun = missing.length === 1 ? 'it' : 'them';
  return `ryt needs ${missing.join(' and ')}. Install ${pronoun} with: brew install ${missing.join(' ')}`;
}
