import jwt from 'jsonwebtoken';
export const sign = (u) => jwt.sign(
  { id: String(u._id), role: u.role, mrd: u.mrd, doctor: u.doctor && String(u.doctor), name: u.name },
  process.env.JWT_SECRET, { expiresIn: '8h' });

// auth() = any logged-in user; auth('doctor','admin') = role-restricted
export const auth = (...roles) => (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET); }
  catch { return res.status(401).json({ error: 'Please log in.' }); }
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: 'Not allowed.' });
  next();
};
