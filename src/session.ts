const sessionKey = 'onboardflow:session'

export const demoUser = {
  name: 'Демо-користувач',
  email: 'demo@onboardflow.local',
  password: 'demo1234',
}

export function hasSession() {
  return localStorage.getItem(sessionKey) === 'active'
}

export function signIn(email: string, password: string) {
  if (email.trim().toLowerCase() !== demoUser.email || password !== demoUser.password) return false
  localStorage.setItem(sessionKey, 'active')
  return true
}

export function signOut() {
  localStorage.removeItem(sessionKey)
}
