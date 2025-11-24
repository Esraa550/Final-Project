const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const Booking = require("../models/Booking");
const User = require("../models/User");
const bookingController = require("../controllers/bookingController");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Booking.deleteMany({});
  await User.deleteMany({});
});

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

function mockNext(err) {
  if (err) throw err;
}

test("updateReview should save history and update rating/comment", async () => {
  // create users
  const client = await User.create({
    name: "Client A",
    email: "c@example.com",
    password: "pass",
    role: "client",
    location: "X",
  });
  const mechanic = await User.create({
    name: "Mech A",
    email: "m@example.com",
    password: "pass",
    role: "mechanic",
    location: "Y",
  });

  // create booking with an existing review
  const booking = await Booking.create({
    customerId: client._id,
    mechanicId: mechanic._id,
    serviceType: "oil change",
    description: "desc",
    appointmentDate: new Date(),
    appointmentTime: "10:00",
    carInfo: "Toyota",
    licensePlate: "123",
    location: "loc",
    status: "completed",
    reviews: [
      {
        clientId: client._id,
        rating: 4,
        comment: "Good",
        createdAt: new Date(),
      },
    ],
  });

  const req = {
    params: { id: booking._id.toString() },
    body: { rating: 5, comment: "Excellent" },
    user: { id: client._id.toString(), role: "client" },
  };
  const res = mockRes();

  await bookingController.updateReview(req, res, mockNext);

  // Reload booking
  const updated = await Booking.findById(booking._id);
  expect(updated.reviews.length).toBe(1);
  const rev = updated.reviews[0];
  expect(rev.rating).toBe(5);
  expect(rev.comment).toBe("Excellent");
  expect(Array.isArray(rev.history)).toBe(true);
  expect(rev.history.length).toBe(1);
  expect(rev.history[0].rating).toBe(4);
  expect(rev.history[0].comment).toBe("Good");
});
