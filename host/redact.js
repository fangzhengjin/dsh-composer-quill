/**
 * Credential shapes that must never leave the machine as model context. The transcript,
 * text attachments and the draft are masked on the way out; the user's own text is
 * never rewritten locally, because the accepted proposal is built from it.
 */
export const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[redacted private key]'],
  [/\bAKIA[0-9A-Z]{16}\b/g, '[redacted aws key]'],
  [/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, '[redacted github token]'],
  [/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, '[redacted github token]'],
  [/\bsk-(?:proj-|live-)?[A-Za-z0-9_-]{16,}\b/g, '[redacted api key]'],
  [/\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{10,}\b/g, '[redacted stripe key]'],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g, '[redacted slack token]'],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, '[redacted jwt]'],
  [/\bBearer\s+[A-Za-z0-9._-]{16,}\b/gi, 'Bearer [redacted]'],
  // Connection strings carry a password in the userinfo part; the whole DSN goes.
  [/\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@/]+@[^\s]+/gi, '[redacted dsn]'],
  // `password: hunter2`, `DB_SECRET=hunter2`, `api_key = abc…`: the value, not the name.
  [
    /\b[A-Za-z0-9_]*(?:password|passwd|pwd|secret|token|api[_-]?key|access[_-]?key|secret[_-]?key)\b\s*[:=]\s*["']?[^\s"',;]{6,}/gi,
    '[redacted secret]',
  ],
  // Header lines copied out of a proxy log or a request dump.
  [/\b(?:authorization|cookie|set-cookie|x-api-key)\s*:\s*[^\n]{6,}/gi, '[redacted header]'],
  // Long base64 blobs (a pasted key, a blob body). A run only counts when it looks
  // like encoded bytes — mixed case *and* a digit — so a long Chinese sentence, a
  // repeated filler character or a lowercase word is left alone.
  [
    /[A-Za-z0-9+/]{40,}={0,2}/g,
    (match) => (/[a-z]/.test(match) && /[A-Z]/.test(match) && /[0-9]/.test(match) ? '[redacted blob]' : match),
  ],
]

/** Replace credential shapes with a marker so they never reach the model. */
export function maskSecrets(text) {
  if (typeof text !== 'string' || text === '') return ''
  let out = text
  for (const [pattern, replacement] of SECRET_PATTERNS) out = out.replace(pattern, replacement)
  return out
}
