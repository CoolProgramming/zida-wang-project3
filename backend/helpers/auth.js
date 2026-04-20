import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'token';

export function signUserCookie(res, username) {
  const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearUserCookie(res) {
  res.clearCookie(COOKIE_NAME);
}

export function getUserFromRequest(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

export function requireUser(req, res, next) {
  const user = getUserFromRequest(req);
  if (!user?.username) {
    return res.status(401).json({ error: 'You must be logged in.' });
  }
  req.user = user;
  next();
}
