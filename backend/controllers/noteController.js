const Note = require('../models/Note');

// GET all notes for logged-in user (with optional search/filter)
exports.getNotes = async (req, res) => {
  const { category, search } = req.query;
  const filter = { user: req.user._id };
  if (category) filter.category = category;
  if (search)   filter.$or = [
    { title:   { $regex: search, $options: 'i' } },
    { content: { $regex: search, $options: 'i' } },
  ];
  const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
  res.json(notes);
};

// POST create note
exports.createNote = async (req, res) => {
  const { title, content, category, color } = req.body;
  try {
    const note = await Note.create({ user: req.user._id, title, content, category, color });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT update note
exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    Object.assign(note, req.body);
    await note.save();
    res.json(note);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE note
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH toggle pin
exports.togglePin = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    note.isPinned = !note.isPinned;
    await note.save();
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};