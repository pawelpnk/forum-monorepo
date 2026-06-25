export function getDemoEmailDownloadUrl(line: string) {
  return line.match(/^Download:\s+(?<url>https?:\/\/\S+)\s*$/)?.groups?.url;
}
