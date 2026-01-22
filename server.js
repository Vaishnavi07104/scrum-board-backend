const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Socket.IO
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all origins for dev, restrict in prod
        methods: ['GET', 'POST', 'PATCH']
    }
});
app.set('io', io); // Make io accessible in controllers

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });

    // Example: Join project room
    socket.on('joinProject', (projectId) => {
        socket.join(projectId);
        console.log(`User ${socket.id} joined project ${projectId}`);
    });
});

// Sync Database and Start Server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await sequelize.sync({ alter: true }); // Use alter to update tables without dropping
        console.log('Database synced successfully.');

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to sync database:', error);
    }
}

startServer();
