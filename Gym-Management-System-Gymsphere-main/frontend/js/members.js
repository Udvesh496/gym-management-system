document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const customerForm = document.getElementById('customerForm');
    const searchInput = document.querySelector('.search-input');
    const membersGrid = document.getElementById('membersGrid');
    const planSelect = document.getElementById('plan');
    const trainerSelect = document.getElementById('trainer');
    const dobInput = document.getElementById('dob');
    const memberFilter = document.getElementById('memberFilter');
    
    // API endpoints
    const API_URL = 'http://localhost:3002/api';

    function getUserId() {
        return sessionStorage.getItem('userId') || localStorage.getItem('userId');
    }
    function getToken() {
        return sessionStorage.getItem('token') || localStorage.getItem('token');
    }

    // Initialize the application
    function init() {
        // Clear any legacy data formats
        clearLegacyData();
        
        // Set up form defaults
        const today = new Date().toISOString().split('T')[0];
        dobInput.max = today;
        loadPlans();
        loadTrainers();
        setDefaultDates();
        
        // Load existing members
        loadMembers();
        
        // Set up event listeners
        setupEventListeners();
    }

    function clearLegacyData() {
        // Remove any old data formats that might conflict
        if (localStorage.getItem('members')) {
            localStorage.removeItem('members');
        }
        if (localStorage.getItem('gym-members')) {
            localStorage.removeItem('gym-members');
        }
    }

    async function loadPlans() {
        planSelect.innerHTML = '<option value="">Select a Plan</option>';
        try {
            const userId = getUserId();
            const token = getToken();
            const response = await fetch(`${API_URL}/plans`, {
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });
            if (!response.ok) throw new Error('Failed to fetch plans');
            const plans = await response.json();
            plans.forEach(plan => {
                const option = document.createElement('option');
                option.value = plan.id;
                option.textContent = `${plan.name} (${plan.duration_months || plan.duration || ''} Month${plan.duration_months == 1 ? '' : 's'}) - $${plan.price}`;
                planSelect.appendChild(option);
            });
        } catch (err) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Failed to load plans';
            planSelect.appendChild(option);
        }
    }

    async function loadTrainers() {
        trainerSelect.innerHTML = '<option value="">Select Trainer</option>';
        try {
            const userId = getUserId();
            const token = getToken();
            const response = await fetch(`${API_URL}/trainers`, {
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });
            if (!response.ok) throw new Error('Failed to fetch trainers');
            const trainers = await response.json();
            trainers.forEach(trainer => {
                const option = document.createElement('option');
                option.value = trainer.id;
                option.textContent = `${trainer.full_name || trainer.name} (${trainer.specialization || ''})`;
                trainerSelect.appendChild(option);
            });
        } catch (err) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Failed to load trainers';
            trainerSelect.appendChild(option);
        }
    }

    function setDefaultDates() {
        // Set plan start and end date fields to empty by default
        document.getElementById('planStartDate').value = '';
        document.getElementById('planEndDate').value = '';
    }

    function showMessage(message, isSuccess = false) {
        // Remove any existing messages
        const existingPopups = document.querySelectorAll('.message-popup');
        existingPopups.forEach(popup => {
            document.body.removeChild(popup);
        });

        // Create new popup
        const popup = document.createElement('div');
        popup.className = 'message-popup';
        
        const content = document.createElement('div');
        content.className = `popup-content ${isSuccess ? 'success' : 'error'}`;
        
        const icon = document.createElement('i');
        icon.className = `fas ${isSuccess ? 'fa-check-circle success' : 'fa-exclamation-circle error'}`;
        
        const text = document.createElement('p');
        text.textContent = message;
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'popup-close-btn';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        
        content.appendChild(icon);
        content.appendChild(text);
        content.appendChild(closeBtn);
        popup.appendChild(content);
        
        document.body.appendChild(popup);
        
        // Add event listener for close button
        closeBtn.addEventListener('click', () => {
            if (document.body.contains(popup)) {
                popup.classList.add('fade-out');
                setTimeout(() => {
                    if (document.body.contains(popup)) {
                        document.body.removeChild(popup);
                    }
                }, 300);
            }
        });
        
        // Auto close after 5 seconds
        setTimeout(() => {
            if (document.body.contains(popup)) {
                popup.classList.add('fade-out');
                setTimeout(() => {
                    if (document.body.contains(popup)) {
                        document.body.removeChild(popup);
                    }
                }, 300);
            }
        }, 5000);
    }

    function setupEventListeners() {
        // Form submission
        customerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmit();
        });

        // Filter functionality
        memberFilter.addEventListener('change', function() {
            membersGrid.style.display = '';
            loadMembers(searchInput.value.toLowerCase());
        });

        // Search functionality (always works)
        searchInput.addEventListener('input', function(e) {
            loadMembers(e.target.value.toLowerCase());
        });

        // Event delegation for member cards
        membersGrid.addEventListener('click', function(e) {
            const card = e.target.closest('.member-card');
            if (!card) return;
            
            const memberId = card.dataset.id;
            const editBtn = e.target.closest('.edit-btn');
            const deleteBtn = e.target.closest('.delete-btn');
            
            if (editBtn) {
                editMember(memberId);
            } else if (deleteBtn) {
                if (confirm('Are you sure you want to permanently delete this member?')) {
                    deleteMember(memberId);
                }
            }
        });
    }

    async function handleFormSubmit() {
        const formValues = {
            full_name: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            dob: document.getElementById('dob').value,
            health_condition: document.getElementById('healthCondition').value,
            plan_id: document.getElementById('plan').value,
            trainer_id: document.getElementById('trainer').value,
            plan_start_date: document.getElementById('planStartDate').value,
            plan_end_date: document.getElementById('planEndDate').value,
            emergency_name: document.getElementById('emergencyName').value.trim(),
            emergency_phone: document.getElementById('emergencyPhone').value.trim(),
            // Add slot booking data
            slot_time: document.getElementById('timeSlot').value
        };
        
        if (!validateForm(formValues)) return;

        try {
            const userId = getUserId();
            const token = getToken();
            const editingMemberId = customerForm.dataset.editingMemberId;
            
            // First create/update member
            const memberUrl = editingMemberId 
                ? `${API_URL}/members/${editingMemberId}`
                : `${API_URL}/members`;
                
            const memberMethod = editingMemberId ? 'PUT' : 'POST';

            const memberResponse = await fetch(memberUrl, {
                method: memberMethod,
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                },
                body: JSON.stringify(formValues)
            });

            if (!memberResponse.ok) {
                const error = await memberResponse.json();
                throw new Error(error.message || `Failed to ${editingMemberId ? 'update' : 'add'} member`);
            }

            const memberResult = await memberResponse.json();
            
            // If member creation/update successful, create slot booking
            if (formValues.slot_time) {
                const bookingData = {
                    member_id: editingMemberId || memberResult.memberId,
                    slot_time: formValues.slot_time,
                    training_slot_id: formValues.trainer_id // Using trainer_id as training_slot_id
                };

                const bookingResponse = await fetch(`${API_URL}/members/${bookingData.member_id}/slots`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                        ...(userId ? { 'userid': userId } : {})
                    },
                    body: JSON.stringify(bookingData)
                });

                if (!bookingResponse.ok) {
                    const error = await bookingResponse.json();
                    throw new Error(error.message || 'Failed to create slot booking');
                }
            }
            
            // Reset form and update UI
            customerForm.reset();
            delete customerForm.dataset.editingMemberId;
            const submitButton = customerForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.textContent = 'Add Member';
                submitButton.innerHTML = '<i class="fas fa-user-plus"></i> Add Member';
            }
            setDefaultDates();
            
            // Refresh members list
            await loadMembers();
            
            // Show success message with more details
            const action = editingMemberId ? 'updated' : 'added';
            const memberName = formValues.full_name;
            showMessage(`${memberName} has been successfully ${action} to the members list!`, true);
        } catch (error) {
            // Show detailed error message
            const errorMsg = error.message || `Failed to ${editingMemberId ? 'update' : 'add'} member`;
            showMessage(`Error: ${errorMsg}. Please try again.`);
        }
    }

    function validateForm(formValues) {
        // Personal Details
        if (!formValues.full_name || formValues.full_name.length < 2) {
            showMessage('Full name must be at least 2 characters');
            return false;
        }
        
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email)) {
            showMessage('Please enter a valid email address');
            return false;
        }
        
        if (!/^\d{10}$/.test(formValues.phone)) {
            showMessage('Phone number must be 10 digits');
            return false;
        }
        
        if (!formValues.dob) {
            showMessage('Date of birth is required');
            return false;
        }
        
        // Calculate age from DOB
        const dobDate = new Date(formValues.dob);
        const today = new Date();
        let age = today.getFullYear() - dobDate.getFullYear();
        const monthDiff = today.getMonth() - dobDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
            age--;
        }
        
        if (age < 16) {
            showMessage('Member must be at least 16 years old');
            return false;
        }
        
        // Plan Details
        if (!formValues.plan_id) {
            showMessage('Please select a plan');
            return false;
        }
        
        if (!formValues.plan_start_date || !formValues.plan_end_date) {
            showMessage('Plan dates are required');
            return false;
        }
        
        const startDate = new Date(formValues.plan_start_date);
        const endDate = new Date(formValues.plan_end_date);
        if (endDate <= startDate) {
            showMessage('End date must be after start date');
            return false;
        }
        
        // Emergency Contact
        if (!formValues.emergency_name || formValues.emergency_name.length < 2) {
            showMessage('Emergency contact name must be at least 2 characters');
            return false;
        }
        
        if (!/^\d{10}$/.test(formValues.emergency_phone)) {
            showMessage('Emergency phone must be 10 digits');
            return false;
        }
        
        // Add slot booking validation
        if (!formValues.slot_time) {
            showMessage('Please select a time slot');
            return false;
        }
        
        return true;
    }

    async function loadMembers(searchTerm = '') {
        try {
            const userId = getUserId();
            const token = getToken();
            let url = `${API_URL}/members`;
            
            // Add search parameter if provided
            if (searchTerm) {
                url += `/search?term=${encodeURIComponent(searchTerm)}`;
            }

            const response = await fetch(url, {
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch members');
            }

            const members = await response.json();

            // Apply filter
            const filterValue = memberFilter.value;
            let filteredMembers = members;
            
            if (filterValue && filterValue !== 'all') {
                const today = new Date();
                filteredMembers = members.filter(member => {
                    const endDate = new Date(member.plan_end_date);
                    if (filterValue === 'active') {
                        return endDate >= today;
                    } else if (filterValue === 'expired') {
                        return endDate < today;
                    }
                    return true;
                });
            }

            // Show/hide members grid
            membersGrid.style.display = '';
            if (filteredMembers.length === 0) {
                membersGrid.innerHTML = `
                    <div class="empty-message">
                        <i class="fas fa-users"></i>
                        <p>${searchTerm ? `No members found matching "${searchTerm}"` : 'No members found. Add your first member to get started!'}</p>
                    </div>
                `;
                return;
            }

            // Sort by most recently added first
            filteredMembers.sort((a, b) => new Date(b.created_at || b.plan_start_date) - new Date(a.created_at || a.plan_start_date));

            membersGrid.innerHTML = await Promise.all(
                filteredMembers.map(member => createMemberCard(member))
            );
        } catch (error) {
            console.error('Error loading members:', error);
            showMessage('Failed to load members');
        }
    }

    async function editMember(id) {
        try {
            const userId = getUserId();
            const token = getToken();
            
            // Fetch member data from API
            const response = await fetch(`${API_URL}/members/${id}`, {
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch member data');
            }

            const member = await response.json();
            
            if (!member) {
                showMessage('Member not found');
                return;
            }
            
            // Populate form with member data
            document.getElementById('fullName').value = member.full_name || '';
            document.getElementById('email').value = member.email || '';
            document.getElementById('phone').value = member.phone || '';
            document.getElementById('dob').value = member.dob ? member.dob.split('T')[0] : '';
            document.getElementById('healthCondition').value = member.health_condition || '';
            document.getElementById('plan').value = member.plan_id || '';
            document.getElementById('trainer').value = member.trainer_id || '';
            document.getElementById('planStartDate').value = member.plan_start_date ? member.plan_start_date.split('T')[0] : '';
            document.getElementById('planEndDate').value = member.plan_end_date ? member.plan_end_date.split('T')[0] : '';
            document.getElementById('emergencyName').value = member.emergency_name || '';
            document.getElementById('emergencyPhone').value = member.emergency_phone || '';
            
            // Store the member ID for update
            customerForm.dataset.editingMemberId = id;
            
            // Change submit button text
            const submitButton = customerForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.textContent = 'Update Member';
            }
            
            // Scroll to form
            document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
            
        } catch (error) {
            console.error('Error fetching member:', error);
            showMessage('Failed to load member data');
        }
    }

    async function deleteMember(memberId) {
        try {
            const memberName = document.querySelector(`.member-card[data-id="${memberId}"] .member-name`)?.textContent || 'Member';
            
            const userId = getUserId();
            const token = getToken();
            const response = await fetch(`${API_URL}/members/${memberId}`, {
                method: 'DELETE',
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete member');
            }

            // Refresh the members list
            await loadMembers();
            showMessage(`${memberName} has been successfully removed from the members list.`, true);
        } catch (error) {
            console.error('Error deleting member:', error);
            showMessage('Failed to delete member. Please try again.');
        }
    }

    function calculateAge(dob) {
        if (!dob) return 'N/A';
        
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    }

    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    }

    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Initialize the application
    init();

    // Export/Import functionality (optional)
    document.getElementById('exportBtn')?.addEventListener('click', exportData);
    document.getElementById('importBtn')?.addEventListener('click', importData);

    function exportData() {
        const data = localStorage.getItem('gymMembers') || '[]';
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gym-members-backup.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showMessage('Data exported successfully!', true);
    }

    function importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = e => {
            const file = e.target.files[0];
            const reader = new FileReader();
            
            reader.onload = event => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (Array.isArray(data)) {
                        localStorage.setItem('gymMembers', JSON.stringify(data));
                        loadMembers();
                        showMessage('Data imported successfully!', true);
                    } else {
                        showMessage('Invalid data format');
                    }
                } catch (error) {
                    showMessage('Error importing data: ' + error.message);
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    }

    // Update the member card display to show slot booking information
    async function loadMemberSlotBookings(memberId) {
        try {
            const userId = getUserId();
            const token = getToken();
            const response = await fetch(`${API_URL}/members/${memberId}/slots`, {
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                    ...(userId ? { 'userid': userId } : {})
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch slot bookings');
            }

            const bookings = await response.json();
            return bookings;
        } catch (error) {
            console.error('Error loading slot bookings:', error);
            return [];
        }
    }

    // Update the member card template to include slot booking information
    async function createMemberCard(member) {
        const bookings = await loadMemberSlotBookings(member.id);
        const timeSlot = bookings.length > 0 ? bookings[0].slot_time : 'Not set';

        return `
            <div class="member-card" data-id="${member.id}">
                <div class="member-actions">
                    <button class="member-action-btn edit-btn" title="Edit member">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="member-action-btn delete-btn" title="Delete member">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="member-name">${escapeHtml(member.full_name) || 'N/A'}</div>
                <div class="member-detail">
                    <span class="member-detail-label">Email:</span>
                    <span class="member-detail-value">${escapeHtml(member.email) || 'N/A'}</span>
                </div>
                <div class="member-detail">
                    <span class="member-detail-label">Phone:</span>
                    <span class="member-detail-value">${member.phone || 'N/A'}</span>
                </div>
                <div class="member-detail">
                    <span class="member-detail-label">Age:</span>
                    <span class="member-detail-value">${member.dob ? calculateAge(member.dob) : 'N/A'}</span>
                </div>
                <div class="member-plan">
                    <div class="member-detail">
                        <span class="member-detail-label">Plan:</span>
                        <span class="member-detail-value">${member.plan_id || 'N/A'}</span>
                    </div>
                    ${member.trainer_id ? `
                    <div class="member-detail">
                        <span class="member-detail-label">Trainer:</span>
                        <span class="member-detail-value">${member.trainer_id}</span>
                    </div>` : ''}
                    <div class="member-detail">
                        <span class="member-detail-label">Period:</span>
                        <span class="member-detail-value">
                            ${member.plan_start_date ? formatDate(member.plan_start_date) : 'N/A'} - 
                            ${member.plan_end_date ? formatDate(member.plan_end_date) : 'N/A'}
                        </span>
                    </div>
                    <div class="member-detail">
                        <span class="member-detail-label">Time Slot:</span>
                        <span class="member-detail-value">${timeSlot}</span>
                    </div>
                </div>
            </div>
        `;
    }
});