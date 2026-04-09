const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  userId: { type: Number },
  id: { type: Number, unique: true },
  title: { type: String },
  body: { type: String }
});

// Since id from JSONPlaceholder is unique, we index on it
module.exports = mongoose.model('Post', postSchema);
