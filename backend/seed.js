const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Club = require('./models/Club');
const Event = require('./models/Event');

const upsertUser = async ({ email, name, password, role }) => {
  let user = await User.findOne({ email });

  if (!user) {
    return User.create({ email, name, password, role });
  }

  user.name = name;
  user.password = password;
  user.role = role;
  await user.save();
  return user;
};

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const admin = await upsertUser({
      name: 'Admin',
      email: 'admin@college.com',
      password: 'admin123',
      role: 'admin',
    });

    const student = await upsertUser({
      name: 'Rahul Sharma',
      email: 'rahul@student.com',
      password: 'student123',
      role: 'student',
    });

    const robotics = await Club.findOneAndUpdate(
      { name: 'Robotics Club' },
      {
        name: 'Robotics Club',
        description: 'Build robots, learn automation, and compete in campus challenges.',
        $addToSet: { members: student._id },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const coding = await Club.findOneAndUpdate(
      { name: 'Coding Club' },
      {
        name: 'Coding Club',
        description: 'Practice programming, hackathons, and peer learning sessions.',
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const workshop = await Event.findOneAndUpdate(
      { name: 'Arduino Workshop', club: robotics._id },
      {
        name: 'Arduino Workshop',
        club: robotics._id,
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        venue: 'Lab 2',
        description: 'A beginner-friendly workshop for building Arduino projects.',
        $addToSet: { participants: student._id },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    await Event.findOneAndUpdate(
      { name: 'Weekly Code Sprint', club: coding._id },
      {
        name: 'Weekly Code Sprint',
        club: coding._id,
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        venue: 'Computer Lab',
        description: 'Solve problems and review solutions with the coding club.',
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    await User.findByIdAndUpdate(student._id, {
      $addToSet: {
        clubsJoined: robotics._id,
        eventsRegistered: workshop._id,
      },
    });

    console.log('Demo data ready');
    console.log(`Admin: ${admin.email} / admin123`);
    console.log(`${student.name}: ${student.email} / student123`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
