const TOKEN_KEY = 'wv_admin_token'
const USER_KEY  = 'wv_admin_user'

/** Store JWT token and user profile in localStorage */
export function storeAuth(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token)
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}

/** Read stored JWT token */
export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

/** Read stored user profile */
export function getUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Clear all auth data (logout) */
export function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

/** Check if user is logged in (token exists) */
export function isAuthenticated() {
  return !!getToken()
}

/**
 * Verify the stored token with the backend.
 * Returns user info object on success, null on failure.
 */
export async function verifyToken() {
  const token = getToken()
  if (!token) return null
  try {
    const res = await fetch(`http://localhost:8000/auth/me?token=${encodeURIComponent(token)}`)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Authenticated fetch — automatically adds Authorization header.
 * Throws if response is 401 (token expired).
 */
export async function authFetch(url, options = {}) {
  const token = getToken()
  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    },
  })
  if (res.status === 401) {
    clearAuth()
    window.location.reload()
    throw new Error('Session expired')
  }
  return res
}

/** Start Google OAuth flow — redirects away from the page */
export function startGoogleLogin() {
  window.location.href = 'http://localhost:8000/auth/login'
}
