// Load and display all complaints
async function loadComplaints() {
    const complaintsListDiv = document.getElementById('complaints-list');
    
    try {
        const response = await fetch('/complaints');
        const complaints = await response.json();

        if (complaints.length === 0) {
            complaintsListDiv.innerHTML = '<div class="empty-state"><p>No complaints found.</p></div>';
            return;
        }

        complaintsListDiv.innerHTML = complaints.map(complaint => `
            <div class="complaint-item">
                <h3>#${complaint.id} - ${complaint.title}</h3>
                <div class="complaint-meta">
                    <strong>Submitted by:</strong> ${complaint.name} 
                    ${complaint.email ? `(${complaint.email})` : ''}
                    | <strong>Date:</strong> ${new Date(complaint.createdAt).toLocaleString()}
                </div>
                <div class="complaint-description">
                    <strong>Description:</strong><br>
                    ${complaint.description}
                </div>
                <div>
                    <strong>Status:</strong> <span class="status ${complaint.status}">${complaint.status.toUpperCase()}</span>
                </div>
                <div class="complaint-actions">
                    <button onclick="updateStatus(${complaint.id}, 'pending')" class="btn btn-warning btn-small">Set Pending</button>
                    <button onclick="updateStatus(${complaint.id}, 'resolved')" class="btn btn-success btn-small">Set Resolved</button>
                    <button onclick="updateStatus(${complaint.id}, 'rejected')" class="btn btn-warning btn-small">Set Rejected</button>
                    <button onclick="deleteComplaint(${complaint.id})" class="btn btn-danger btn-small">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        complaintsListDiv.innerHTML = '<div class="message error">Error loading complaints. Please try again.</div>';
    }
}

// Update complaint status
async function updateStatus(id, status) {
    try {
        const response = await fetch(`/complaints/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            loadComplaints();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to update status');
        }
    } catch (error) {
        alert('Error updating complaint status');
    }
}

// Delete complaint
async function deleteComplaint(id) {
    if (!confirm('Are you sure you want to delete this complaint?')) {
        return;
    }

    try {
        const response = await fetch(`/complaints/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadComplaints();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to delete complaint');
        }
    } catch (error) {
        alert('Error deleting complaint');
    }
}

// Load complaints when page loads
if (document.getElementById('complaints-list')) {
    loadComplaints();
}
