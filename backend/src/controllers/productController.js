const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    const filter = { inStock: true };
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .populate('seller', 'fullName phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Product.countDocuments(filter);

    res.json({
      status: 'success',
      results: products.length,
      total,
      page: Number(page),
      data: products,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'seller',
      'fullName phone governorate'
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json({ status: 'success', data: product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create({
      ...req.body,
      seller: req.user._id,
    });

    res.status(201).json({ status: 'success', data: product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, seller: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found or unauthorized.' });
    }

    res.json({ status: 'success', data: product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      seller: req.user._id,
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found or unauthorized.' });
    }

    res.json({ status: 'success', message: 'Product deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
