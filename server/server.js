// Local development only. On Vercel the app is served by /api/index.js
import dns from 'dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);
import app, { connectDb } from './app.js';

await connectDb();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Carewell API on http://localhost:${port}`));
