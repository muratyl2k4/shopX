const API = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api/'
const GRAPHQL = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:8000/graphql/'

export function setToken(token) { localStorage.setItem('access', token) }
export function getToken() { return localStorage.getItem('access') }

export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  
  // Only add token if it's not empty and looks valid (not just random text)
  if (token && token.length > 10) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  const url = API + path
  console.log('Fetching:', url, 'Headers:', headers)
  
  try {
    const res = await fetch(url, { ...options, headers })
    console.log('Response status:', res.status)
    
    if (!res.ok) {
      const errorText = await res.text()
      console.error('Error response:', errorText)
      throw new Error(`HTTP ${res.status}: ${errorText.substring(0, 100)}`)
    }
    return res.json()
  } catch (error) {
    console.error('API error:', error)
    throw error
  }
}

export async function graphql(query, variables = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(GRAPHQL, { method: 'POST', headers, body: JSON.stringify({ query, variables }) })
  const data = await res.json()
  if (data.errors) throw new Error(data.errors.map(e => e.message).join('; '))
  return data.data
}
