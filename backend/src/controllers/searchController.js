const Job = require('../models/Job');
const User = require('../models/User');
const Product = require('../models/Product');

exports.search = async (req, res) => {
  try {
    const { q, type = 'all' } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query "q" is required.' });
    }

    const regex = new RegExp(q.trim(), 'i');
    const results = {};

    if (type === 'all' || type === 'jobs') {
      results.jobs = await Job.find({
        status: 'open',
        $or: [
          { title: regex },
          { description: regex },
          { specialization: regex },
        ],
      })
        .populate('postedBy', 'fullName phone rating')
        .sort({ createdAt: -1 })
        .limit(20);
    }

    if (type === 'all' || type === 'craftsmen') {
      results.craftsmen = await User.find({
        role: 'craftsman',
        $or: [
          { fullName: regex },
          { specialization: regex },
          { governorate: regex },
        ],
      })
        .select('-password')
        .sort({ rating: -1 })
        .limit(20);
    }

    if (type === 'all' || type === 'products') {
      results.products = await Product.find({
        inStock: true,
        $or: [{ name: regex }, { description: regex }, { category: regex }],
      })
        .populate('seller', 'fullName phone')
        .sort({ createdAt: -1 })
        .limit(20);
    }

    res.json({ status: 'success', query: q, data: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
