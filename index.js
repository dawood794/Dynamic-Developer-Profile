const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer'); // Import multer for file handling

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'profileData.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Create 'uploads' folder automatically if it doesn't exist
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}

// Middleware
app.use(express.json());
app.use(express.static(__dirname)); // Serve frontend files
app.use('/uploads', express.static(UPLOADS_DIR)); // Serve uploaded images openly to the browser

// Configure Multer Storage settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Save the file with a unique timestamp so images don't overwrite each other
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, 'avatar-' + uniqueSuffix);
    }
});
const upload = multer({ storage: storage });

// Helper: Load profile data
function loadProfileData() {
    if (!fs.existsSync(DATA_FILE)) {
        return { name: "Developer", status: "Coding...", skills: [], projects: [], bio: "", avatar: "" };
    }
    const raw = fs.readFileSync(DATA_FILE);
    return JSON.parse(raw);
}

// GET Route: Fetch profile data
app.get('/api/profile', (req, res) => {
    res.json(loadProfileData());
});

// POST Route: Handle Avatar Upload
app.post('/api/profile/avatar', upload.single('avatar'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    let profile = loadProfileData();
    // Save the web-accessible URL path to the profile data file
    profile.avatar = `/uploads/${req.file.filename}`;
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, avatarUrl: profile.avatar });
});

// POST Route: Update profile short biography
app.post('/api/profile/bio', (req, res) => {
    const { bio } = req.body;
    let profile = loadProfileData();
    profile.bio = bio.trim() || "Passionate software developer.";
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedBio: profile.bio });
});

// POST Route: Update Status
app.post('/api/profile/status', (req, res) => {
    const { status } = req.body;
    let profile = loadProfileData();
    profile.status = status.trim() || "Available";
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedStatus: profile.status });
});

// POST Route: Add a new skill
app.post('/api/skills', (req, res) => {
    const { skill } = req.body;
    let profile = loadProfileData();
    if (!profile.skills) profile.skills = [];
    if (!profile.skills.includes(skill)) {
        profile.skills.push(skill);
        fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    }
    res.json({ success: true, updatedSkills: profile.skills });
});

// DELETE Route: Remove a skill
app.delete('/api/skills', (req, res) => {
    const { skill } = req.body;
    let profile = loadProfileData();
    profile.skills = (profile.skills || []).filter(s => s !== skill);
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedSkills: profile.skills });
});

// POST Route: Clear all skills
app.post('/api/skills/clear', (req, res) => {
    let profile = loadProfileData();
    profile.skills = [];
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedSkills: profile.skills });
});

// POST Route: Add a new project
app.post('/api/projects', (req, res) => {
    const { name, url, description, tech } = req.body;
    if (!name) return res.status(400).json({ success: false, error: "Name required" });
    
    let profile = loadProfileData();
    if (!profile.projects) profile.projects = [];
    
    profile.projects.push({ 
        name: name, 
        url: url.trim() || "#",
        description: description.trim() || "No description provided.",
        tech: tech.trim() ? tech.split(',').map(t => t.trim()) : []
    });
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedProjects: profile.projects });
});

// DELETE Route: Delete a project
app.delete('/api/projects', (req, res) => {
    const { name } = req.body;
    let profile = loadProfileData();
    profile.projects = (profile.projects || []).filter(p => typeof p === 'object' ? p.name !== name : p !== name);
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedProjects: profile.projects });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});