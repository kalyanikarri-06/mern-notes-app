const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title:    { type: String, required: true, trim: true },
  content:  { type: String, required: true },
  category: {
    type: String,
    enum: ['Personal', 'Work', 'Study', 'Ideas', 'Tasks', 'Other'],
    default: 'Other',
  },
  isPinned: { type: Boolean, default: false },
  color:    { type: String, default: '#ffffff' },
}, { timestamps: true });

module.exports = mongoose.model('Note', NoteSchema);