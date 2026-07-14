// API endpoints
const API_URL = 'http://localhost:3002/api';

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

    // DOM Elements
    const modal = document.getElementById('equipmentModal');
    const confirmModal = document.getElementById('confirmModal');
    const addBtn = document.getElementById('addEquipmentBtn');
    const closeBtns = document.querySelectorAll('.close');
    const form = document.getElementById('equipmentForm');
    const tableBody = document.querySelector('#equipmentTable tbody');
    const searchInput = document.getElementById('searchEquipment');
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('imagePreview');
    const previewImage = document.getElementById('previewImage');
    const fileName = document.getElementById('fileName');
    const confirmDeleteBtn = document.getElementById('confirmDelete');
    const cancelDeleteBtn = document.getElementById('cancelDelete');
    const cancelBtn = document.querySelector('.cancel-btn');
    const emptyState = document.querySelector('.empty-state');
    const equipmentTable = document.querySelector('#equipmentTable');
    
    // Variables
    let currentEquipment = null;
    let equipmentToDelete = null;
    
    // Event Listeners
    addBtn.addEventListener('click', openAddModal);
    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
    cancelBtn.addEventListener('click', closeModal);
    window.addEventListener('click', outsideClick);
    form.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', debounce(filterEquipment, 300));
    imageInput.addEventListener('change', handleImageUpload);
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    cancelDeleteBtn.addEventListener('click', () => confirmModal.style.display = 'none');
    
    // Initialize
    loadEquipment();
    
    // Functions
    function openAddModal() {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-dumbbell"></i> Add Equipment';
        form.reset();
        imagePreview.style.display = 'none';
        fileName.textContent = 'No file chosen';
        currentEquipment = null;
        modal.style.display = 'flex';
    }
    
    async function openEditModal(equipmentId) {
        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/equipment/${equipmentId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch equipment details');
            }

            const equipment = await response.json();
            document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Equipment';
            document.getElementById('equipmentId').value = equipment.id;
            document.getElementById('name').value = equipment.name;
            document.getElementById('price').value = equipment.price;
            document.getElementById('units').value = equipment.units;
            document.getElementById('type').value = equipment.type || '';
            document.getElementById('purchase_date').value = equipment.purchase_date || '';
        
            if (equipment.image_path) {
                previewImage.src = equipment.image_path;
                imagePreview.style.display = 'flex';
                fileName.textContent = 'Current image';
            } else {
                imagePreview.style.display = 'none';
                fileName.textContent = 'No file chosen';
            }
        
            currentEquipment = equipment;
            modal.style.display = 'flex';
        } catch (error) {
            console.error('Error fetching equipment details:', error);
            showNotification('Error fetching equipment details', 'error');
        }
    }
    
    function closeModal() {
        modal.style.display = 'none';
        confirmModal.style.display = 'none';
    }
    
    function outsideClick(event) {
        if (event.target === modal || event.target === confirmModal) {
            closeModal();
        }
    }
    
    async function handleFormSubmit(event) {
        event.preventDefault();
        
        try {
            const form = event.target;
            const submitBtn = form.querySelector('button[type="submit"]');
            
            // Show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            // Create FormData from the form
            const formData = new FormData();
            
            // Get form values
            const name = form.querySelector('#name').value.trim();
            const price = form.querySelector('#price').value;
            const units = form.querySelector('#units').value;
            const type = form.querySelector('#type').value.trim();
            const purchase_date = form.querySelector('#purchase_date').value;
            const equipmentId = form.querySelector('#equipmentId').value;
            const fileInput = form.querySelector('#image');

            // Validate required fields
            if (!name || !price || !units) {
                showNotification('Please fill in all required fields', 'error');
                return;
            }

            // Add form fields to FormData
            formData.append('name', name);
            formData.append('price', price);
            formData.append('units', units);
            formData.append('type', type || '');
            formData.append('purchase_date', purchase_date || '');
            if (equipmentId) {
                formData.append('equipmentId', equipmentId);
            }

            // Handle file upload
            if (fileInput.files.length > 0) {
                const file = fileInput.files[0];
                // Validate file size
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('File too large. Maximum size is 5MB.', 'error');
                    return;
                }
                // Validate file type
                const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
                if (!allowedTypes.includes(file.type)) {
                    showNotification('Invalid file type. Only JPEG, PNG and GIF are allowed.', 'error');
                    return;
                }
                formData.append('image', file);
            }

            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');

            if (!userId || !token) {
                showNotification('Authentication required', 'error');
                return;
            }

            const url = equipmentId 
                ? `${API_URL}/equipment/${equipmentId}`
                : `${API_URL}/equipment`;

            const method = equipmentId ? 'PUT' : 'POST';

            // Make the fetch request
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                },
                body: formData
            });

            // Handle response
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to save equipment');
            }

            const data = await response.json();
            showNotification(data.message || 'Equipment saved successfully', 'success');
            
            // Reset form and close modal
            form.reset();
            imagePreview.style.display = 'none';
            fileName.textContent = 'No file chosen';
            closeModal();
            
            // Refresh equipment list
            await loadEquipment();
            
        } catch (error) {
            showNotification(error.message || 'Failed to save equipment', 'error');
        } finally {
            // Reset submit button
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = form.querySelector('#equipmentId').value
                    ? 'Save Equipment'
                    : 'Add Equipment';
            }
        }
    }
    
    function showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 5000);
        }
    }

    function showSuccess(message) {
        const successDiv = document.getElementById('successMessage');
        if (successDiv) {
            successDiv.textContent = message;
            successDiv.style.display = 'block';
            setTimeout(() => {
                successDiv.style.display = 'none';
            }, 5000);
        }
    }
    
    async function loadEquipment() {
        try {
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            const response = await fetch(`${API_URL}/equipment`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                }
            });

            if (response.status === 401) {
                sessionStorage.clear();
                localStorage.clear();
                window.location.href = '/login.html';
                return;
            }

            const equipment = await response.json();
            renderEquipmentList(equipment);
        } catch (error) {
            console.error('Error loading equipment:', error);
            showNotification('Error loading equipment', 'error');
        }
    }
    
    function renderEquipmentList(equipment) {
        if (!equipment || equipment.length === 0) {
            emptyState.style.display = 'flex';
            equipmentTable.style.display = 'none';
            return;
        }
        
        emptyState.style.display = 'none';
        equipmentTable.style.display = 'table';
        
        tableBody.innerHTML = equipment.map(item => `
            <tr data-id="${item.id}">
                <td class="equip-name">${item.name}</td>
                <td class="equip-image-cell">
                    ${item.image_path ? 
                        `<img class="equip-image" src="${item.image_path}" alt="${item.name}" 
                             onerror="this.onerror=null; this.src='/images/default-equipment.png';">` : 
                        `<div class="no-image">No Image</div>`}
                </td>
                <td class="equip-price">₹${parseFloat(item.price).toLocaleString('en-IN')}</td>
                <td class="equip-units">${item.units}</td>
                <td class="equip-type">${item.type || 'N/A'}</td>
                <td class="equip-actions">
                    <div class="action-buttons">
                        <button class="btn-edit" data-id="${item.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" data-id="${item.id}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        // Add event listeners to edit buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function() {
                openEditModal(this.getAttribute('data-id'));
            });
        });
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                equipmentToDelete = this.getAttribute('data-id');
                confirmModal.style.display = 'flex';
            });
        });
    }
    
    async function confirmDelete() {
        if (equipmentToDelete) {
            try {
                const userId = getUserId();
                const token = sessionStorage.getItem('token') || localStorage.getItem('token');
                
                const response = await fetch(`${API_URL}/equipment/${equipmentToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'userid': userId
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to delete equipment');
                }

                showNotification('Equipment deleted successfully', 'success');
            closeModal();
                loadEquipment();
            } catch (error) {
                console.error('Error deleting equipment:', error);
                showNotification('Error deleting equipment', 'error');
            }
        }
    }
    
    // Add debounce function
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Update filterEquipment function
    async function filterEquipment() {
        try {
            const searchTerm = searchInput.value.trim();
            const userId = getUserId();
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            
            if (!userId || !token) {
                showNotification('Authentication required', 'error');
                return;
            }

            // Show loading state
            const tableBody = document.querySelector('#equipmentTable tbody');
            tableBody.innerHTML = '<tr><td colspan="6" class="loading-message">Searching...</td></tr>';

            const response = await fetch(`${API_URL}/equipment/search?term=${encodeURIComponent(searchTerm)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'userid': userId
                }
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to search equipment');
            }

            const equipment = await response.json();
            renderEquipmentList(equipment);
        } catch (error) {
            console.error('Error searching equipment:', error);
            showNotification(error.message, 'error');
            // Show empty state on error
            const tableBody = document.querySelector('#equipmentTable tbody');
            tableBody.innerHTML = '<tr><td colspan="6" class="error-message">Error searching equipment</td></tr>';
        }
    }

    // Function to show notifications
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    // Function to handle file input change
    function handleImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            // Validate file size
            if (file.size > 5 * 1024 * 1024) {
                showNotification('Image size should not exceed 5MB', 'error');
                event.target.value = '';
                fileName.textContent = 'No file chosen';
                imagePreview.style.display = 'none';
                return;
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                showNotification('Invalid file type. Only JPEG, PNG and GIF are allowed.', 'error');
                event.target.value = '';
                fileName.textContent = 'No file chosen';
                imagePreview.style.display = 'none';
                return;
            }
            
            fileName.textContent = file.name;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImage.src = e.target.result;
                imagePreview.style.display = 'flex';
            };
            reader.readAsDataURL(file);
        } else {
            fileName.textContent = 'No file chosen';
            imagePreview.style.display = 'none';
        }
    }
});

function displayEquipment(equipment) {
    const tableBody = document.querySelector('tbody') || document.createElement('tbody');
    tableBody.innerHTML = '';

    equipment.forEach(item => {
        const row = document.createElement('tr');
        
        // Create image element with error handling
        const imageCell = document.createElement('td');
        if (item.image_path) {
            const img = document.createElement('img');
            img.src = item.image_path;
            img.alt = item.name;
            img.style.width = '50px';
            img.style.height = '50px';
            img.style.objectFit = 'cover';
            // Add error handler for broken images
            img.onerror = function() {
                this.src = '/images/default-equipment.png';
                console.error('Failed to load image:', item.image_path);
            };
            imageCell.appendChild(img);
        } else {
            imageCell.textContent = 'No image';
        }

        row.innerHTML = `
            <td>${item.name}</td>
            <td>${imageCell.outerHTML}</td>
            <td>₹${item.price.toFixed(2)}</td>
            <td>${item.units}</td>
            <td>${item.type || 'N/A'}</td>
            <td>
                <button class="edit-btn" onclick="editEquipment(${item.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" onclick="deleteEquipment(${item.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });

    const table = document.querySelector('table');
    if (table && !table.contains(tableBody)) {
        table.appendChild(tableBody);
    }
}

// Update the createEquipment function to handle file uploads
async function createEquipment(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        
        // Log the FormData contents for debugging
        for (let pair of formData.entries()) {
            console.log(pair[0] + ': ' + pair[1]);
        }

        const response = await fetch(`${API_URL}/equipment`, {
            method: 'POST',
            headers: {
                'userid': getUserId()
                // Don't set Content-Type - browser will set it automatically with boundary
            },
            body: formData // Send the FormData directly
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create equipment');
        }

        const result = await response.json();
        console.log('Equipment created:', result);
        
        closeModal();
        showNotification('Equipment added successfully!', 'success');
        loadEquipment(); // Refresh the equipment list
    } catch (error) {
        console.error('Error creating equipment:', error);
        showNotification(error.message, 'error');
    }
}

// Update the editEquipment function to handle file uploads
async function updateEquipment(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const equipmentId = formData.get('id');

        // Log the FormData contents for debugging
        for (let pair of formData.entries()) {
            console.log(pair[0] + ': ' + pair[1]);
        }

        const response = await fetch(`${API_URL}/equipment/${equipmentId}`, {
            method: 'PUT',
            headers: {
                'userid': getUserId()
                // Don't set Content-Type - browser will set it automatically with boundary
            },
            body: formData // Send the FormData directly
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update equipment');
        }

        const result = await response.json();
        console.log('Equipment updated:', result);
        
        closeModal();
        showNotification('Equipment updated successfully!', 'success');
        loadEquipment(); // Refresh the equipment list
    } catch (error) {
        console.error('Error updating equipment:', error);
        showNotification(error.message, 'error');
    }
}