const Job = require('../models/Job');

exports.getJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'open' } = req.query;

    const jobs = await Job.find({ status })
      .populate('postedBy', 'fullName phone rating profileImage')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Job.countDocuments({ status });

    res.json({
      status: 'success',
      results: jobs.length,
      total,
      page: Number(page),
      data: jobs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'postedBy',
      'fullName phone rating profileImage governorate'
    );

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    res.json({ status: 'success', data: job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      postedBy: req.user._id,
    });

    res.status(201).json({ status: 'success', data: job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, postedBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ error: 'Job not found or unauthorized.' });
    }

    res.json({ status: 'success', data: job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      postedBy: req.user._id,
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found or unauthorized.' });
    }

    res.json({ status: 'success', message: 'Job deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
