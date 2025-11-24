const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["client", "mechanic", "workshop", "admin"],
      required: true,
    },
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phone: { type: String },
    location: { type: String, required: true },
    // Client fields
    carBrand: { type: String },
    carModel: { type: String },
    carYear: { type: String },
    plateNumber: { type: String },
    lastMaintenance: { type: Date },
    dealership: { type: String },
    totalBookings: { type: Number, default: 0 },
    completedBookings: { type: Number, default: 0 },
    mileage: { type: Number },
    // Mechanic fields
    skills: [{ type: String }],
    experienceYears: { type: Number },
    rating: { type: Number, default: 0 },
    totalBookings: { type: Number, default: 0 },
    completedBookings: { type: Number, default: 0 },
    specialty: { type: String },
    bio: { type: String },
    certifications: [{ type: String }],
    availabilityStatus: { type: String, enum: ['available', 'unavailable'], default: 'available' },
    totalEarnings: { type: Number, default: 0 },
    responseTime: { type: Number, default: 0 }, // in minutes
    acceptanceRate: { type: Number, default: 100 }, // percentage
    // Profile update approval system
    pendingUpdates: {
      name: String,
      phone: String,
      location: String,
      skills: [{ type: String }],
      specialty: String,
      bio: String,
      experienceYears: Number,
      certifications: [{ type: String }],
      requestedAt: Date
    },
    profileImage: { type: String }, // Profile picture path
    // Workshop fields
    workshopName: { type: String },
    workshopAddress: { type: String },
    isVerified: { type: Boolean, default: false },
    description: { type: String },
    services: [{ type: String }],
    workingHours: { type: String },
    // Location fields for mechanic tracking
    latitude: { type: Number },
    longitude: { type: Number },
    lastLocationUpdate: { type: Date },
  },
  { timestamps: true }
);

// Add database indexes for performance
userSchema.index({ role: 1, createdAt: -1 }); // For filtering mechanics
userSchema.index({ role: 1, rating: -1, completedBookings: -1 }); // For sorting mechanics by rating and experience
userSchema.index({ email: 1 }); // Already exists but ensuring it's there
userSchema.index({ latitude: 1, longitude: 1 }); // For location-based queries
userSchema.index({ availabilityStatus: 1 }); // For available mechanics
userSchema.index({ location: '2dsphere' }); // For geospatial queries
userSchema.index({ name: 1 }); // For name search
userSchema.index({ phone: 1 }); // For phone lookup

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
