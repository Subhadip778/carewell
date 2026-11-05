import app, { connectDb } from '../server/app.js';

export default async function handler(req, res) {
  try {
    await connectDb();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server misconfigured or database unavailable' });
  }
  return app(req, res);
}
