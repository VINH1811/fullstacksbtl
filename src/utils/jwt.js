export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(decodeURIComponent(atob(payload).split('').map(c => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`).join('')))
  } catch { return {} }
}
export function claim(payload, names) {
  for (const name of names) if (payload?.[name] != null) return payload[name]
  return null
}
