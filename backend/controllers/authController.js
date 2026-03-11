const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

exports.register = async (req, res) => {
  console.log('=== REGISTER HIT ===');
  console.log('Body:', req.body);
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    console.log('Existing user:', existing);
    if (existing)
      return res.status(400).json({ message: 'Email already in use' });
    const user = await User.create({ name, email, password });
    console.log('User created:', user._id);
    const token = generateToken(user._id);
    console.log('Token generated:', token);
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (err) {
    console.log('=== REGISTER ERROR ===');
    console.log(err.message);
    console.log(err.stack);
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  console.log('=== LOGIN HIT ===');
  console.log('Body:', req.body);
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    console.log('User found:', user ? user.email : 'NOT FOUND');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    const token = generateToken(user._id);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (err) {
    console.log('=== LOGIN ERROR ===');
    console.log(err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json(req.user);
};
