const API_URL = 'http://localhost:3000/api/auth'

export async function inregistrare(email, parola) {
  const response = await fetch(`${API_URL}/inregistrare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })
  const date = await response.json()
  if (!response.ok) {
    throw new Error(date.eroare || `Serverul a răspuns cu ${response.status}`)
  }
  return date
}

export async function autentificare(email, parola) {
  const response = await fetch(`${API_URL}/autentificare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })
  const date = await response.json()
  if (!response.ok) {
    throw new Error(date.eroare || `Serverul a răspuns cu ${response.status}`)
  }
  return date
}
