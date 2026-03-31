const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  const userData = user.toObject();
  delete userData.password;

  res.status(statusCode).json({
    status: 'success',
    token,
    user: userData,
  });
};

exports.register = async (req, res) => {
  try {
    const { phone, password, role, fullName, specialization, nationalId, governorate } = req.body;

    if (!phone || !password || !role) {
      return res.status(400).json({ error: 'Phone, password, and role are required.' });
    }

    if (!['client', 'craftsman'].includes(role)) {
      return res.status(400).json({ error: 'Role must be "client" or "craftsman".' });
    }

    if (role === 'craftsman') {
      if (!fullName || !specialization || !nationalId || !governorate) {
        return res.status(400).json({
          error: 'Craftsman registration requires fullName, specialization, nationalId, and governorate.',
        });
      }
    }

    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(409).json({ error: 'Phone number already registered.' });
    }

    const userData = { phone, password, role };
    if (role === 'craftsman') {
      Object.assign(userData, { fullName, specialization, nationalId, governorate });
    }
    if (role === 'client' && fullName) {
      userData.fullName = fullName;
    }

    const user = await User.create(userData);
    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone and password are required.' });
    }

    const user = await User.findOne({ phone }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid phone number or password.' });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    res.json({ status: 'success', user: req.user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
