export function safeNext(value: unknown): string {
  const path = String(value ?? '/')
  return path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') ? path : '/'
}
