// API endpoints
const API_URL = 'http://localhost:3002/api';

// Function to handle API errors
async function handleApiResponse(response) {
    if (response.status === 401) {
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = '/login.html';
        return null;
    }
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API request failed');
    }
    return response.json();
}

// Function to check if user is authenticated
function checkAuthentication() {
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
    
    if (!token || !userId) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

// Function to get user ID from session storage
function getUserId() {
    return sessionStorage.getItem('userId') || localStorage.getItem('userId');
}

document.addEventListener('DOMContentLoaded', function() {
    if (!checkAuthentication()) return;

    // DOM elements
    const addModal = document.getElementById('addTrainerModal');
    const editModal = document.getElementById('editTrainerModal');
    const modalOverlay = document.querySelector('.modal-overlay');
    const closeBtns = document.querySelectorAll('.close-btn');
    const addForm = document.getElementById('addTrainerForm');
    const editForm = document.getElementById('editTrainerForm');
    const openAddModalBtn = document.getElementById('openAddTrainerModal');
    const cancelAddBtn = document.getElementById('cancelAddTrainer');
    const cancelEditBtn = document.getElementById('cancelEditTrainer');

    // Open add trainer modal
    openAddModalBtn.addEventListener('click', function() {
        addModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });

    // Close modal
    function closeModal() {
        addModal.style.display = 'none';
        editModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Close modal when clicking on overlay
    modalOverlay.addEventListener('click', closeModal);

    // Close modal when clicking on close button
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeModal();
        });
    });

    // Cancel button handlers
    cancelAddBtn.addEventListener('click', closeModal);
    cancelEditBtn.addEventListener('click', closeModal);

    // Load and display trainers data
    async function loadTrainers() {
        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/trainers`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                }
            });

            const trainers = await handleApiResponse(response);
            if (!trainers) return;

            const trainersGrid = document.getElementById('trainersGrid');
            
            if (!trainers || trainers.length === 0) {
                trainersGrid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-user-tie"></i>
                        <p>No trainers found. Add your first trainer to get started!</p>
                    </div>
                `;
                return;
            }

            renderTrainers(trainers);
        } catch (error) {
            console.error('Error loading trainers:', error);
            showNotification(error.message || 'Error loading trainers', 'error');
        }
    }

    // Open edit modal with trainer data
    async function openEditModal(trainerId) {
        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/trainers/${trainerId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                }
            });

            const trainer = await handleApiResponse(response);
            if (!trainer) return;

            // Make sure all form elements exist before setting values
            const formElements = {
                'editTrainerId': trainer.id,
                'editName': trainer.full_name,
                'editEmail': trainer.email,
                'editPhone': trainer.phone,
                'editSpecialization': trainer.specialization,
                'editExperience': trainer.experience,
                'editSalary': trainer.salary,
                'editTimeSlot': trainer.time_slot,
                'editMaxClients': trainer.max_clients
            };

            for (const [elementId, value] of Object.entries(formElements)) {
                const element = document.getElementById(elementId);
                if (element) {
                    element.value = value || '';
                }
            }

            editModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        } catch (error) {
            console.error('Error fetching trainer details:', error);
            showNotification(error.message || 'Error fetching trainer details', 'error');
        }
    }

    // Delete trainer
    async function deleteTrainer(trainerId) {
        if (confirm('Are you sure you want to delete this trainer?')) {
            try {
                const userId = getUserId();
                const token = sessionStorage.getItem('token') || localStorage.getItem('token');
                
                const response = await fetch(`${API_URL}/trainers/${trainerId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'userid': userId
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to delete trainer');
                }

                showNotification('Trainer deleted successfully', 'success');
                await loadTrainers();
            } catch (error) {
                console.error('Error deleting trainer:', error);
                showNotification('Error deleting trainer', 'error');
            }
        }
    }

    // Add new trainer
    addForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validate phone number
        const phone = document.getElementById('addPhone').value.trim();
        if (!/^\d{10}$/.test(phone)) {
            showNotification('Please enter a valid 10-digit phone number', 'error');
            return;
        }
        
        const trainerData = {
            full_name: document.getElementById('addName').value.trim(),
            email: document.getElementById('addEmail').value.trim(),
            phone: phone,
            specialization: document.getElementById('addSpecialization').value.trim(),
            experience: parseInt(document.getElementById('addExperience').value) || 0,
            salary: parseInt(document.getElementById('addSalary').value) || 0,
            time_slot: document.getElementById('addTimeSlot').value,
            max_clients: parseInt(document.getElementById('addMaxClients').value) || 1
        };

        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/trainers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                },
                body: JSON.stringify(trainerData)
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to add trainer');
            }

            showNotification('Trainer added successfully', 'success');
        closeModal();
        addForm.reset();
            await loadTrainers();
        } catch (error) {
            console.error('Error adding trainer:', error);
            showNotification(error.message || 'Error adding trainer', 'error');
        }
    });

    // Edit existing trainer
    editForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const trainerId = document.getElementById('editTrainerId').value;
        
        // Validate phone number
        const phone = document.getElementById('editPhone').value.trim();
        if (!/^\d{10}$/.test(phone)) {
            showNotification('Please enter a valid 10-digit phone number', 'error');
            return;
        }
        
        const trainerData = {
            full_name: document.getElementById('editName').value.trim(),
            email: document.getElementById('editEmail').value.trim(),
            phone: phone,
            specialization: document.getElementById('editSpecialization').value.trim(),
            experience: parseInt(document.getElementById('editExperience').value) || 0,
            salary: parseInt(document.getElementById('editSalary').value) || 0,
            time_slot: document.getElementById('editTimeSlot').value,
            max_clients: parseInt(document.getElementById('editMaxClients').value) || 1
        };

        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/trainers/${trainerId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                },
                body: JSON.stringify(trainerData)
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update trainer');
            }
        
        showNotification('Trainer updated successfully', 'success');
            closeModal();
            await loadTrainers();
        } catch (error) {
            console.error('Error updating trainer:', error);
            showNotification(error.message || 'Error updating trainer', 'error');
        }
    });

    // Show notification
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    // Search functionality for trainers
    let searchTimeout;
    document.querySelector('.search-input').addEventListener('input', function(e) {
        const searchTerm = e.target.value.trim();
        
        // Clear the previous timeout
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        // Add debounce to avoid too many API calls
        searchTimeout = setTimeout(async () => {
            try {
                const userId = getUserId();
                const token = sessionStorage.getItem('token') || localStorage.getItem('token');
                
                // If search term is empty, load all trainers
                if (!searchTerm) {
                    await loadTrainers();
                    return;
                }

                // Encode the search term to handle special characters
                const encodedSearchTerm = encodeURIComponent(searchTerm);
                
                const response = await fetch(`${API_URL}/trainers/search?term=${encodedSearchTerm}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'userid': userId,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to search trainers');
                }

                const trainers = await response.json();
                
                // Handle empty results
                if (!trainers || trainers.length === 0) {
                    const trainersGrid = document.getElementById('trainersGrid');
                    trainersGrid.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-search"></i>
                            <p>No trainers found matching "${searchTerm}"</p>
                        </div>
                    `;
                    return;
                }

                renderTrainers(trainers);
            } catch (error) {
                console.error('Error searching trainers:', error);
                showNotification(error.message || 'Error searching trainers', 'error');
                
                // Show empty state if search fails
                const trainersGrid = document.getElementById('trainersGrid');
                trainersGrid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>An error occurred while searching. Please try again.</p>
                    </div>
                `;
            }
        }, 300); // 300ms delay before making the API call
    });

    // Function to render trainers
    function renderTrainers(trainers) {
        const trainersGrid = document.getElementById('trainersGrid');
        
        if (!trainers || trainers.length === 0) {
            trainersGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-tie"></i>
                    <p>No trainers found. Add your first trainer to get started!</p>
                </div>
            `;
            return;
        }
        
        trainersGrid.innerHTML = trainers.map(trainer => `
            <div class="trainer-card">
                <div class="trainer-header">
                    <div class="trainer-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="trainer-info">
                        <h3 class="trainer-name">${trainer.full_name || 'N/A'}</h3>
                        <p class="trainer-specialization">${trainer.specialization || 'N/A'}</p>
                    </div>
                </div>
                
                <div class="trainer-details">
                    <div class="detail-item">
                        <i class="fas fa-star"></i>
                        <span>Experience: ${trainer.experience || '0'} years</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-rupee-sign"></i>
                        <span>Salary: ₹${trainer.salary ? trainer.salary.toLocaleString('en-IN') : '0'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-phone"></i>
                        <span>Mobile: ${trainer.phone || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>Time Slot: ${trainer.time_slot || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-users"></i>
                        <span>Max Clients: ${trainer.max_clients || '0'}</span>
                    </div>
                </div>
                
                <div class="trainer-actions">
                    <button class="action-btn edit-btn" data-id="${trainer.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="action-btn delete-btn" data-id="${trainer.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');

        // Reattach event listeners
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                openEditModal(this.getAttribute('data-id'));
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                deleteTrainer(this.getAttribute('data-id'));
            });
        });
    }

    // Prevent alphabets in phone number fields
    document.getElementById('addPhone').addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
    });
    document.getElementById('editPhone').addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    // Initial load
    loadTrainers();
});