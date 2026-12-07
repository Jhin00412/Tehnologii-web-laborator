import jwt from 'jsonwebtoken'

export function cereToken(req, res, next) {
  const antet = req.headers.authorization ?? ''

  if (!antet.startsWith('Bearer ')) {
    return res.status(401).json({ eroare: 'Lipsește tokenul.' })
  }

  try {
    const token = antet.slice(7)
    req.utilizator = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
  }
}
