const express = require('express');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory data structure
let complaints = [];
let nextId = 1;

// GET /complaints - Get all complaints
app.get('/complaints', (req, res) => {
    res.json(complaints);
});

// GET /complaints/:id - Get complaint by ID
app.get('/complaints/:id', (req, res) => {
    const complaint = complaints.find(c => c.id === parseInt(req.params.id));
    if (!complaint) {
        return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json(complaint);
});

// POST /complaints - Add complaint
app.post('/complaints', (req, res) => {
    const { title, description, name, email } = req.body;
    
    if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required' });
    }

    const newComplaint = {
        id: nextId++,
        title,
        description,
        name: name || 'Anonymous',
        email: email || '',
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    complaints.push(newComplaint);
    res.status(201).json(newComplaint);
});

// PUT /complaints/:id - Update complaint status
app.put('/complaints/:id', (req, res) => {
    const { status } = req.body;
    const complaint = complaints.find(c => c.id === parseInt(req.params.id));

    if (!complaint) {
        return res.status(404).json({ error: 'Complaint not found' });
    }

    if (!['pending', 'resolved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Must be pending, resolved, or rejected' });
    }

    complaint.status = status;
    complaint.updatedAt = new Date().toISOString();
    res.json(complaint);
});

// PATCH /complaints/:id - Partial update complaint
app.patch('/complaints/:id', (req, res) => {
    const complaint = complaints.find(c => c.id === parseInt(req.params.id));

    if (!complaint) {
        return res.status(404).json({ error: 'Complaint not found' });
    }

    const { title, description, name, email, status } = req.body;

    // Update only provided fields
    if (title !== undefined) complaint.title = title;
    if (description !== undefined) complaint.description = description;
    if (name !== undefined) complaint.name = name;
    if (email !== undefined) complaint.email = email;
    if (status !== undefined) {
        if (!['pending', 'resolved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be pending, resolved, or rejected' });
        }
        complaint.status = status;
    }

    complaint.updatedAt = new Date().toISOString();
    res.json(complaint);
});

// DELETE /complaints/:id - Delete complaint
app.delete('/complaints/:id', (req, res) => {
    const index = complaints.findIndex(c => c.id === parseInt(req.params.id));
    
    if (index === -1) {
        return res.status(404).json({ error: 'Complaint not found' });
    }

    const deleted = complaints.splice(index, 1);
    res.json({ message: 'Complaint deleted successfully', complaint: deleted[0] });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
