export function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}
