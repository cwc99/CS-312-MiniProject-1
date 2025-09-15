const express = require('express');
const path = require('path');
const crypto = require('crypto');
const expressLayouts = require('express-ejs-layouts');

const app = express();

// --- In-memory posts store ---
const posts = []; // { id, author, title, content, createdAt, updatedAt? }

// --- Middleware ---
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(express.static(path.join(__dirname, 'public'))); // /styles.css, etc.

// --- View engine + layouts ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout'); // uses views/layout.ejs

// --- Helpers ---
function formatDateTime(ms) {
  return new Date(ms).toLocaleString();
}

// --- Routes ---

// Home: list posts + create form
app.get('/', (req, res) => {
  const sorted = posts.slice().sort((a, b) => b.createdAt - a.createdAt);
  res.render('index', { posts: sorted, formatDateTime });
});

// Create post
app.post('/posts', (req, res) => {
  const author = (req.body.author || '').trim();
  const title = (req.body.title || '').trim();
  const content = (req.body.content || '').trim();
  if (!author || !title || !content) return res.status(400).send('Author, title, and content are required.');

  posts.push({
    id: crypto.randomUUID(),
    author,
    title,
    content,
    createdAt: Date.now()
  });

  res.redirect('/');
});

// Edit form
app.get('/posts/:id/edit', (req, res) => {
  const post = posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).send('Post not found.');
  res.render('edit', { post });
});

// Save edits
app.post('/posts/:id/update', (req, res) => {
  const idx = posts.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).send('Post not found.');

  const author = (req.body.author || '').trim();
  const title = (req.body.title || '').trim();
  const content = (req.body.content || '').trim();
  if (!author || !title || !content) return res.status(400).send('Author, title, and content are required.');

  posts[idx] = { ...posts[idx], author, title, content, updatedAt: Date.now() };
  res.redirect('/');
});

// Delete post
app.post('/posts/:id/delete', (req, res) => {
  const idx = posts.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).send('Post not found.');
  posts.splice(idx, 1);
  res.redirect('/');
});

// --- Start server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Blog app running at http://localhost:${PORT}`);
});
