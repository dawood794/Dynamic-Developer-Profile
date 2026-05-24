const express = require('express');
const fs = require('fs'); // 👈 This built-in tool lets us read and write files!
const app = express();
const PORT = 3000;

app.use(express.json());

// Path to our local data storage file
const DATA_FILE = './profileData.json';


// Helper function: Loads data from the file, or falls back to defaults if file doesn't exist
function loadProfileData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const rawData = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(rawData);
        }
    } catch (error) {
        console.log("Error reading file, using default data instead.");
    }
    
    // Default starting data if no file exists yet
    return {
        name: "Developer",
        age: 13,
        class: 8,
        status: "Learning Full-Stack JavaScript",
        skills: ["HTML", "CSS", "JS", "Python", "SQL", "C#", "C++", "WordPress", "Node.js", "Express.js"]
    };
}

// Serve Frontend Homepage
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// GET Route: Reads directly from our stored file data
app.get('/api/profile', (req, res) => {
    const currentProfile = loadProfileData();
    res.json(currentProfile);
});
// POST Route: Updates the profile status permanently
app.post('/api/profile/status', (req, res) => {
    const newStatus = req.body.status;
    
    if (newStatus) {
        let currentProfile = loadProfileData(); // 1. Grab current data
        currentProfile.status = newStatus;      // 2. Change the status string
        
        // 3. Save it permanently to profileData.json
        fs.writeFileSync(DATA_FILE, JSON.stringify(currentProfile, null, 2));
        
        res.json({ success: true, updatedStatus: currentProfile.status });
    } else {
        res.status(400).json({ success: false, error: "Status cannot be empty" });
    }
});
// POST Route: Adds new skill and permanently saves it to the disk file
app.post('/api/skills', (req, res) => {
    const newSkill = req.body.skill;
    
    if (newSkill) {
        let currentProfile = loadProfileData(); // 1. Grab current data
        currentProfile.skills.push(newSkill);   // 2. Add new skill
        
        // 3. Save the updated layout permanently back into the file
        fs.writeFileSync(DATA_FILE, JSON.stringify(currentProfile, null, 2));
        
        res.json({ success: true, updatedSkills: currentProfile.skills });
    } else {
        res.status(400).json({ success: false, error: "Skill field cannot be empty" });
    }
});

// POST Route: Clears all skills from the profile permanently
app.post('/api/skills/clear', (req, res) => {
    let currentProfile = loadProfileData(); // 1. Grab current data
    currentProfile.skills = [];             // 2. Empty the skills array completely
    
    // 3. Save the empty list back to your profileData.json file
    fs.writeFileSync(DATA_FILE, JSON.stringify(currentProfile, null, 2));
    
    // 4. Send back success and the empty array to the frontend
    res.json({ success: true, updatedSkills: currentProfile.skills });
});
// 1. POST Route: Add a new project with a link
// POST Route: Add a new project with rich metadata
app.post('/api/projects', (req, res) => {
    const { name, url, description, tech } = req.body;
    if (!name) {
        return res.status(400).json({ success: false, error: "Project name is required" });
    }

    let profile = loadProfileData();
    
    if (!profile.projects) {
        profile.projects = [];
    }

    // Check if the project already exists by name
    const exists = profile.projects.some(p => typeof p === 'object' ? p.name === name : p === name);

    if (!exists) {
        profile.projects.push({ 
            name: name, 
            url: url.trim() || "#",
            description: description.trim() || "No description provided.",
            tech: tech.trim() ? tech.split(',').map(t => t.trim()) : [] // Splits comma-separated strings into tags
        });
        fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    }

    res.json({ success: true, updatedProjects: profile.projects });
});

// POST Route: Update profile short biography
app.post('/api/profile/bio', (req, res) => {
    const { bio } = req.body;
    if (bio === undefined) {
        return res.status(400).json({ success: false, error: "Bio content is required" });
    }

    let profile = loadProfileData();
    profile.bio = bio.trim() || "Passionate software developer creating digital experiences.";
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ success: true, updatedBio: profile.bio });
});

// 2. DELETE Route: Remove a project by name
app.delete('/api/projects', (req, res) => {
    const projectNameToDelete = req.body.name;
    let profile = loadProfileData();

    if (profile.projects) {
        // Filters out the project matching the name
        profile.projects = profile.projects.filter(p => {
            if (typeof p === 'object') {
                return p.name !== projectNameToDelete;
            }
            return p !== projectNameToDelete; // Handles any old text data gracefully
        });
        fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    }

    res.json({ success: true, updatedProjects: profile.projects || [] });
});

app.listen(PORT, () => {
    console.log(`\n=============================================`);
    console.log(`💾 SERVER IS RUNNING WITH PERMANENT STORAGE!`);
    console.log(`🌐 Open your browser to: http://localhost:${PORT}`);
    console.log(`=============================================\n`);
});