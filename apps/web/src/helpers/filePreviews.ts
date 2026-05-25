export function createPreviewUrl(file: File): string {
  if (typeof URL.createObjectURL === 'function') {
    return URL.createObjectURL(file);
  }

  return file.name;
}

export function revokePreviewUrl(url: string): void {
  if (typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}
