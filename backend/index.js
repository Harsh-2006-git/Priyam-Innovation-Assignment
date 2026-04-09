require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');

const Post = require('./models/Post');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/fullstack_app', {})
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error:", err));

// REST APIs
// 1. Fetch posts from API and store in DB
app.get('/api/fetch-posts', async (req, res) => {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts');
    const posts = await response.json();

    // Save to MongoDB, update if exists
    for (const post of posts) {
      await Post.findOneAndUpdate(
        { id: post.id },
        { userId: post.userId, title: post.title, body: post.body },
        { upsert: true, new: true }
      );
    }

    res.json({ message: `Successfully fetched and stored ${posts.length} posts.` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch and store posts' });
  }
});

// 2. Get all posts
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find().sort({ id: 1 }).limit(100);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve posts' });
  }
});

// 3. Get single post
app.get('/api/posts/:id', async (req, res) => {
  try {
    const post = await Post.findOne({ id: req.params.id });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve post' });
  }
});

// 4. Delete post
app.delete('/api/posts/:id', async (req, res) => {
  try {
    const result = await Post.findOneAndDelete({ id: req.params.id });
    if (!result) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// 5. Update post
app.put('/api/posts/:id', async (req, res) => {
  try {
    const { title, body } = req.body;
    const post = await Post.findOneAndUpdate(
      { id: req.params.id },
      { title, body },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// 6. Create post
app.post('/api/posts', async (req, res) => {
  try {
    const { title, body } = req.body;
    // get max id to simulate auto-increment
    const maxPost = await Post.findOne().sort('-id');
    const newId = maxPost ? maxPost.id + 1 : 1;

    const post = new Post({ id: newId, userId: 1, title, body });
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
});

app.get('/', (req, res) => res.send('API is running...'));

// WebSocket Server for search
wss.on('connection', (ws) => {
  console.log('Client connected to WebSocket');

  ws.on('message', async (data) => {
    try {
      const message = data.toString();
      const { type, query } = JSON.parse(message);

      if (type === 'search') {
        const regex = new RegExp(query, 'i');
        const results = await Post.find({
          $or: [{ title: { $regex: regex } }, { body: { $regex: regex } }]
        }).limit(20);

        ws.send(JSON.stringify({ type: 'searchResults', data: results }));
      }
    } catch (error) {
      console.error('WebSocket message handling error:', error);
    }
  });

  ws.on('close', () => console.log('Client disconnected'));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
