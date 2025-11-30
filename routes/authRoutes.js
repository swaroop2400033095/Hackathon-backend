const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    console.log('Registration attempt:', { username, role }); // Debug log
    
    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Create new user (password will be hashed automatically by pre-save hook)
    const user = new User({ username, password, role });
    await user.save();
    
    console.log('User registered successfully:', username); // Debug log
    
    res.status(201).json({ 
      message: 'Registration successful! Your password is securely encrypted.', 
      user: { username: user.username, role: user.role } 
    });
  } catch (error) {
    console.error('❌ REGISTRATION ERROR:', error); // Detailed error log
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    console.log('Login attempt:', username); // Debug log
    
    // Find user
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    
    // Compare password using bcrypt
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    
    console.log('Login successful:', username); // Debug log
    
    res.json({ 
      message: 'Login successful!', 
      user: { username: user.username, role: user.role, id: user._id } 
    });
  } catch (error) {
    console.error('❌ LOGIN ERROR:', error); // Detailed error log
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all users (for admin)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('❌ GET USERS ERROR:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete user (for admin)
router.delete('/users/:username', async (req, res) => {
  try {
    await User.findOneAndDelete({ username: req.params.username });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('❌ DELETE USER ERROR:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;