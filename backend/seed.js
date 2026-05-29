const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Club = require('./models/Club');
const Event = require('./models/Event');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Club.deleteMany({});
    await Event.deleteMany({});
    console.log('Cleared existing data');

    // Super Admin
    await User.create({ name: 'Super Admin', email: 'admin@college.com', password: 'admin123', role: 'admin' });
    console.log('✅ Super Admin: admin@college.com / admin123');

    // Clubs first
    const clubs = await Club.insertMany([
      { name: 'Coding Club',      description: 'A community for programming enthusiasts to build and collaborate.' },
      { name: 'Music Club',       description: 'Express your musical talent across all genres.' },
      { name: 'Debate Club',      description: 'Sharpen public speaking through structured debates.' },
      { name: 'Photography Club', description: 'Capture moments and tell stories through the lens.' },
    ]);
    console.log('✅ 4 Clubs created');

    // Convenors
    const conv1 = await User.create({ name: 'Amit Kumar',  email: 'amit@college.com',  password: 'conv123', role: 'convenor', managingClub: clubs[0]._id });
    const conv2 = await User.create({ name: 'Sneha Rao',   email: 'sneha@college.com', password: 'conv123', role: 'convenor', managingClub: clubs[1]._id });
    const conv3 = await User.create({ name: 'Rohan Mehta', email: 'rohan@college.com', password: 'conv123', role: 'convenor', managingClub: clubs[2]._id });

    // Assign convenors to clubs
    clubs[0].convenor = conv1._id;
    clubs[1].convenor = conv2._id;
    clubs[2].convenor = conv3._id;
    await clubs[0].save();
    await clubs[1].save();
    await clubs[2].save();
    console.log('✅ 3 Convenors created (password: conv123)');

    // Students
    const hash = await bcrypt.hash('student123', 10);
    await User.insertMany([
      { name: 'Rahul Sharma', email: 'rahul@student.com', password: hash, role: 'student' },
      { name: 'Priya Patel',  email: 'priya@student.com', password: hash, role: 'student' },
      { name: 'Arjun Das',    email: 'arjun@student.com', password: hash, role: 'student' },
    ]);
    console.log('✅ 3 Students created (password: student123)');

    // Events
    const future = (d) => { const dt = new Date(); dt.setDate(dt.getDate() + d); return dt; };
    await Event.insertMany([
      { name: 'Hackathon 2025',       club: clubs[0]._id, date: future(10), venue: 'CS Lab Block A',    description: '24-hour coding challenge with prizes.' },
      { name: 'Annual Music Concert', club: clubs[1]._id, date: future(15), venue: 'College Auditorium', description: 'Showcase your talent in front of the college.' },
      { name: 'Inter-College Debate', club: clubs[2]._id, date: future(7),  venue: 'Seminar Hall B',     description: 'Compete against students from 10+ colleges.' },
      { name: 'Campus Photo Walk',    club: clubs[3]._id, date: future(3),  venue: 'College Campus',     description: 'Explore campus through your lens. Best shots win!' },
    ]);
    console.log('✅ 4 Events created');

    console.log('\n🎉 Seeding complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Super Admin : admin@college.com   / admin123');
    console.log('Convenors   : amit@college.com    / conv123   → Coding Club');
    console.log('            : sneha@college.com   / conv123   → Music Club');
    console.log('            : rohan@college.com   / conv123   → Debate Club');
    console.log('Students    : rahul@student.com   / student123');
    console.log('            : priya@student.com   / student123');
    console.log('            : arjun@student.com   / student123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();