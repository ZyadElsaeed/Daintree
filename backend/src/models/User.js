const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['client', 'craftsman'],
      required: true,
    },

    // Craftsman-only fields
    fullName: { type: String, trim: true },
    specialization: { type: String, trim: true },
    nationalId: { type: String, trim: true },
    governorate: { type: String, trim: true },
    profileImage: { type: String, default: null },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    jobsCompleted: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.index({ specialization: 'text', fullName: 'text', governorate: 'text' });

module.exports = mongoose.model('User', userSchema);
