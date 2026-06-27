const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');

const Project = require('./models/Project');
const Skill = require('./models/Skill');
const Contact = require('./models/Contact');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Seed default data on first run
async function seedData() {
  const projectCount = await Project.countDocuments();

  if (projectCount === 0) {
    await Project.insertMany([
      {
        title: 'E-Commerce App',
        description: 'A full-stack shopping platform with cart, payments, and admin panel.',
        tech: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        image: 'https://picsum.photos/600/400?random=1',
        github: 'https://github.com/vaishnavisamirpatil2006-code/ecommerce-app',
        live: 'https://ecommerce-app-eta-amber.vercel.app/',
        featured: true,
      },
      {
        title: 'Chat Application',
        description: 'Real-time messaging app with rooms, online status, and file sharing.',
        tech: ['Socket.io', 'Express', 'MongoDB'],
        image: 'https://picsum.photos/600/400?random=2',
        github: 'https://github.com/vaishnavisamirpatil2006-code/NEXUS-CHAT',
        live: 'https://nexus-chat-h2gm.vercel.app/',
        featured: true,
      },
      {
        title: 'Task Manager',
        description: 'Kanban-style project management tool with drag-and-drop support.',
        tech: ['JavaScript', 'CSS Grid', 'LocalStorage'],
        image: 'https://picsum.photos/600/400?random=3',
        github: 'https://github.com/vaishnavisamirpatil2006-code/task-manager',
        live: 'https://task-manager-gules-psi.vercel.app/',
        featured: false,
      }
    ]);

    console.log('✅ Projects seeded');
  }

  const skillCount = await Skill.countDocuments();

  if (skillCount === 0) {
    await Skill.insertMany([
      { name: 'HTML', level: 95, category: 'frontend', icon: 'fab fa-html5' },
      { name: 'CSS', level: 90, category: 'frontend', icon: 'fab fa-css3-alt' },
      { name: 'JavaScript', level: 88, category: 'frontend', icon: 'fab fa-js' },
      { name: 'Node.js', level: 82, category: 'backend', icon: 'fab fa-node-js' },
      { name: 'Express.js', level: 80, category: 'backend', icon: 'fas fa-server' },
      { name: 'MongoDB', level: 78, category: 'database', icon: 'fas fa-database' },
    ]);

    console.log('✅ Skills seeded');
  }
}

// Projects API
app.get('/api/projects', async (req, res) => {
  try {
    const { featured } = req.query;
    const filter = featured === 'true' ? { featured: true } : {};

    const projects = await Project.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: projects,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const project = await Project.create(req.body);

    res.status(201).json({
      success: true,
      data: project,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Project deleted',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// Skills API
app.get('/api/skills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ level: -1 });

    res.json({
      success: true,
      data: skills,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// Contact API
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    await Contact.create({
      name,
      email,
      subject,
      message,
    });

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: email,
        to: process.env.EMAIL_USER,
        subject: `Portfolio Contact: ${subject}`,
        html: `
          <h3>New Contact Message</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong> ${message}</p>
        `,
      });
    }

    res.json({
      success: true,
      message: 'Message sent successfully!',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// Stats API
app.get('/api/stats', async (req, res) => {
  try {
    const projects = await Project.countDocuments();
    const messages = await Contact.countDocuments();

    res.json({
      success: true,
      data: {
        projects,
        messages,
        experience: 3,
        clients: 20,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// Frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start Server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected Successfully');

    await seedData();

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:');
    console.error(err);
  });