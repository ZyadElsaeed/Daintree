const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ['hiring', 'temporary'],
      default: 'hiring',
    },
    specialization: { type: String, required: true, trim: true },
    salary: { type: Number, required: true },
    workersNeeded: { type: Number, default: 1 },
    governorate: { type: String, required: true, trim: true },
    requirements: [{ type: String }],

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', specialization: 'text' });

module.exports = mongoose.model('Job', jobSchema);
