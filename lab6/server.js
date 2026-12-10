const restify = require('restify');
const path = require('node:path');
const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');

const HOST = '0.0.0.0';
const PORT = 3000;

const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.jsonl');

const server = restify.createServer({
  name: 'lab6-restify-server'
});

server.use(restify.plugins.bodyParser({
  maxBodySize: 10240,
  mapParams: false
}));

server.post('/api/contact', async (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.send(400, { ok: false, error: 'Request body must be a JSON object.' });
    return;
  }

  const { name, email, subject, message, phone } = body;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof subject !== 'string' ||
    typeof message !== 'string'
  ) {
    res.send(400, { ok: false, error: 'Name, email, subject, and message must be strings.' });
    return;
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanSubject = subject.trim();
  const cleanMessage = message.trim();

  if (!cleanName || cleanName.length > 100) {
    res.send(400, { ok: false, error: 'Name is required (max 100 characters).' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!cleanEmail || cleanEmail.length > 150 || !emailRegex.test(cleanEmail)) {
    res.send(400, { ok: false, error: 'A valid email address is required.' });
    return;
  }

  if (!cleanSubject || cleanSubject.length > 150) {
    res.send(400, { ok: false, error: 'Subject is required (max 150 characters).' });
    return;
  }

  if (!cleanMessage || cleanMessage.length > 2000) {
    res.send(400, { ok: false, error: 'Message is required (max 2000 characters).' });
    return;
  }

  let cleanPhone = '';
  if (phone !== undefined && phone !== null) {
    if (typeof phone !== 'string') {
      res.send(400, { ok: false, error: 'Phone must be a string.' });
      return;
    }
    cleanPhone = phone.trim();
    if (cleanPhone.length > 0) {
      const phoneRegex = /^[+\d\s()-]+$/;
      if (cleanPhone.length > 30 || !phoneRegex.test(cleanPhone)) {
        res.send(400, {
          ok: false,
          error: 'Phone can only contain digits, spaces, +, (, ), and - (max 30 chars).'
        });
        return;
      }
    }
  }

  const record = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    name: cleanName,
    email: cleanEmail,
    subject: cleanSubject,
    message: cleanMessage,
    phone: cleanPhone || null
  };

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(FEEDBACK_FILE, JSON.stringify(record) + '\n', 'utf8');

    res.send(201, {
      ok: true,
      message: 'Feedback saved locally.',
      id: record.id
    });
  } catch (err) {
    console.error('Failed to save feedback:', err);
    res.send(500, {
      ok: false,
      error: 'Internal server error while saving feedback.'
    });
  }
});

server.get('/*', restify.plugins.serveStatic({
  directory: PUBLIC_DIR,
  default: 'index.html'
}));

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});