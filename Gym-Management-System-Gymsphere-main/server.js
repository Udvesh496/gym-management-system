const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const fileUpload = require('express-fileupload');

// Import routes
const userRoutes = require('./backend/routes/userRoutes');
const memberRoutes = require('./backend/routes/memberRoutes');
const trainerRoutes = require('./backend/routes/trainerRoutes');
const planRoutes = require('./backend/routes/planRoutes');
const equipmentRoutes = require('./backend/routes/equipmentRoutes');
const slotBookingRoutes = require('./backend/routes/slotBookingRoutes');

// Import database connection
const db = require('./backend/config/db');

const app = express();
const port = 3002;

// Create uploads directory if it doesn't exist
const publicDir = path.join(__dirname, 'public');
const uploadsDir = path.join(publicDir, 'uploads');
const equipmentUploadsDir = path.join(uploadsDir, 'equipment');
const tempDir = path.join(__dirname, 'tmp');

// Ensure directories exist
[publicDir, uploadsDir, equipmentUploadsDir, tempDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Enable CORS
app.use(cors());

// Configure file upload middleware BEFORE routes
app.use(fileUpload({
    createParentPath: true,
    limits: { 
        fileSize: 5 * 1024 * 1024 // 5MB max file size
    },
    useTempFiles: true,
    tempFileDir: tempDir,
    safeFileNames: true,
    preserveExtension: true,
    parseNested: true,
    abortOnLimit: true,
    responseOnLimit: 'File size limit has been reached'
}));

// Basic middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use('/css', express.static(path.join(__dirname, 'frontend/css')));
app.use('/js', express.static(path.join(__dirname, 'frontend/js')));
app.use('/images', express.static(path.join(__dirname, 'frontend/images')));
app.use('/html', express.static(path.join(__dirname, 'frontend/html')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/trainers', trainerRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/slots', slotBookingRoutes);

// Frontend Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/homepage.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/signuppage.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/dashboard.html'));
});

app.get('/members', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/members.html'));
});

app.get('/trainers', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/trainers.html'));
});

app.get('/plans', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/plans.html'));
});

app.get('/equipment', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/html/equipment.html'));
});

// Handle all other .html file requests
app.get('/*.html', (req, res) => {
    const filePath = path.join(__dirname, 'frontend/html', req.path);
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            res.status(404).send('File not found');
        } else {
            res.sendFile(filePath);
        }
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
            error: 'File size limit exceeded. Maximum size is 5MB.'
        });
    }
    res.status(500).json({
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// Handle 404 errors
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
async function startServer() {
    try {
        await db.testConnection();
        
        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();