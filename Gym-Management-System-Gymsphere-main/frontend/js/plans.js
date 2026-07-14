// API endpoints
const API_URL = 'http://localhost:3002/api';

let currentEditingId = null;
let planToDeleteId = null;
let currentBenefits = [];

// DOM Elements
const addPlanBtn = document.getElementById('addPlanBtn');
const addPlanModal = document.getElementById('addPlanModal');
const confirmModal = document.getElementById('confirmModal');
const closeBtns = document.querySelectorAll('.close-btn');
const planForm = document.getElementById('planForm');
const searchInput = document.getElementById('searchInput');
const plansContainer = document.getElementById('plansContainer');
const emptyState = document.getElementById('emptyState');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');
const cancelBtn = document.querySelector('.cancel-btn');
const addBenefitBtn = document.querySelector('.add-benefit-btn');
const benefitInput = document.getElementById('benefitInput');
const benefitsList = document.getElementById('benefitsList');

// Error message elements
const nameError = document.getElementById('nameError');
const durationError = document.getElementById('durationError');
const priceError = document.getElementById('priceError');
const renewalError = document.getElementById('renewalError');
const statusError = document.getElementById('statusError');
const benefitError = document.getElementById('benefitError');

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

// Function to fetch all plans
async function fetchPlans() {
    try {
        if (!checkAuthentication()) return;
        
        const userId = getUserId();
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        
        const response = await fetch(`${API_URL}/plans`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'userid': userId
            }
        });

        if (response.status === 401) {
            // Token expired or invalid
            sessionStorage.clear();
            localStorage.clear();
            window.location.href = '/login.html';
            return;
        }

        const data = await response.json();
        plans = data;
        renderPlans();
    } catch (error) {
        console.error('Error fetching plans:', error);
        showToast('Error loading plans', 'error');
    }
}

// Function to create a new plan
async function createPlan(planData) {
    try {
        if (!checkAuthentication()) return;
        
        const userId = getUserId();
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        
        const response = await fetch(`${API_URL}/plans`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'userid': userId
            },
            body: JSON.stringify({
                ...planData,
                user_id: userId
            })
        });

        if (response.status === 401) {
            sessionStorage.clear();
            localStorage.clear();
            window.location.href = '/login.html';
            return;
        }

        const data = await response.json();
        if (response.ok) {
            showToast('Plan added successfully!');
            await fetchPlans();
        } else {
            throw new Error(data.message || 'Error creating plan');
        }
    } catch (error) {
        console.error('Error creating plan:', error);
        showToast(error.message || 'Error creating plan', 'error');
    }
}

// Function to update a plan
async function updatePlan(id, planData) {
    try {
        if (!checkAuthentication()) return;
        
        const userId = getUserId();
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        
        const response = await fetch(`${API_URL}/plans/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'userid': userId
            },
            body: JSON.stringify({
                ...planData,
                user_id: userId
            })
        });

        if (response.status === 401) {
            sessionStorage.clear();
            localStorage.clear();
            window.location.href = '/login.html';
            return;
        }

        const data = await response.json();
        if (response.ok) {
            showToast('Plan updated successfully!');
            await fetchPlans();
        } else {
            throw new Error(data.message || 'Error updating plan');
        }
    } catch (error) {
        console.error('Error updating plan:', error);
        showToast(error.message || 'Error updating plan', 'error');
    }
}

// Function to delete a plan
async function deletePlan(id) {
    try {
        if (!checkAuthentication()) return;
        
        const userId = getUserId();
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        
        const response = await fetch(`${API_URL}/plans/${id}`, {
            method: 'DELETE',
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

        if (response.ok) {
            showToast('Plan deleted successfully!');
            await fetchPlans();
        } else {
            const data = await response.json();
            throw new Error(data.message || 'Error deleting plan');
        }
    } catch (error) {
        console.error('Error deleting plan:', error);
        showToast(error.message || 'Error deleting plan', 'error');
    }
    planToDeleteId = null;
}

// Initialize the application
function initApp() {
    if (!checkAuthentication()) return;
    setupEventListeners();
    fetchPlans();
}

// Set up all event listeners
function setupEventListeners() {
  // Add Plan Button
  if (addPlanBtn) {
    addPlanBtn.addEventListener('click', openAddModal);
  }

  // Close Buttons
  closeBtns.forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  // Form Submission
  if (planForm) {
    planForm.addEventListener('submit', handleFormSubmit);
  }

  // Search Input
  if (searchInput) {
    searchInput.addEventListener('input', searchPlans);
  }

  // Close modal when clicking outside
  window.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal')) {
      closeModal();
    }
  });

  // Confirmation modal buttons
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', () => {
      deletePlan(planToDeleteId);
      closeModal();
    });
  }

  if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener('click', closeModal);
  }

  // Cancel button in form
  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }

  // Add benefit button
  if (addBenefitBtn) {
    addBenefitBtn.addEventListener('click', addBenefit);
  }

  // Benefit input enter key
  if (benefitInput) {
    benefitInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addBenefit();
      }
    });
  }

  // Input validation
  document.getElementById('planName').addEventListener('blur', validateName);
  document.getElementById('planDuration').addEventListener('blur', validateDuration);
  document.getElementById('planPrice').addEventListener('blur', validatePrice);
  document.getElementById('renewalType').addEventListener('change', validateRenewalType);
  document.getElementById('planStatus').addEventListener('change', validateStatus);
}

// Open modal in add mode
function openAddModal() {
  resetForm();
  document.querySelector('#addPlanModal h2').textContent = 'Add New Plan';
  currentEditingId = null;
  currentBenefits = [];
  renderBenefitsList();
  addPlanModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

// Open modal in edit mode
function openEditModal(id) {
  const plan = plans.find((plan) => plan.id === id);
  
  if (!plan) {
    console.error('Plan not found with ID:', id);
    return;
  }

  // Set form values
  currentEditingId = plan.id;
  currentBenefits = Array.isArray(plan.benefits) ? [...plan.benefits] : [];
  document.querySelector('#addPlanModal h2').textContent = 'Edit Plan';
  document.getElementById('planName').value = plan.name;
  document.getElementById('planDuration').value = plan.duration;
  document.getElementById('planPrice').value = plan.price;
  document.getElementById('renewalType').value = plan.renewalType;
  document.getElementById('planStatus').value = plan.status;
  
  renderBenefitsList();
  addPlanModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

// Show confirmation modal for delete
function showConfirmModal(id) {
  planToDeleteId = id;
  confirmModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

// Reset the form
function resetForm() {
  if (planForm) {
    planForm.reset();
    document.getElementById('renewalType').value = '';
    document.getElementById('planStatus').value = '';
  }
  currentBenefits = [];
  clearErrors();
  renderBenefitsList();
}

// Clear all error messages
function clearErrors() {
  const errorMessages = document.querySelectorAll('.error-message');
  const inputs = document.querySelectorAll('input, select');
  
  errorMessages.forEach(msg => msg.style.display = 'none');
  inputs.forEach(input => input.classList.remove('error'));
}

// Function to show toast notifications
function showToast(message, duration = 3000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, duration);
}

// Function to render the plans as container cards
function renderPlans(filteredPlans = plans) {
  if (plansContainer) {
    plansContainer.innerHTML = ''; // Clear existing cards

    if (filteredPlans.length === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      filteredPlans.forEach((plan) => {
        // Parse benefits from JSON string if needed
        const planBenefits = plan.benefits ? JSON.parse(plan.benefits) : [];
        
        // Convert price to integer (remove decimals)
        const roundedPrice = Math.round(parseFloat(plan.price));
        
        const planCard = document.createElement('div');
        planCard.className = `plan-card ${plan.status.toLowerCase()}`;
        
        planCard.innerHTML = `
          <h3>${plan.name}</h3>
          <div class="plan-duration">${plan.duration_months} Month${plan.duration_months > 1 ? 's' : ''}</div>
          <div class="plan-price">₹${roundedPrice}</div>
          <div class="plan-price-period">per ${plan.duration_months} month${plan.duration_months > 1 ? 's' : ''}</div>
          
          <div class="benefits-title">Benefits:</div>
          <ul class="benefits-list">
            ${planBenefits.map(benefit => `<li>${benefit}</li>`).join('')}
          </ul>
          
          <div class="plan-actions">
            <button class="edit" data-id="${plan.id}">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button class="delete" data-id="${plan.id}">
              <i class="fas fa-trash"></i> Delete
            </button>
          </div>
        `;

        plansContainer.appendChild(planCard);
      });

      // Add event listeners to the new buttons
      document.querySelectorAll('.edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = parseInt(e.currentTarget.dataset.id);
          openEditModal(id);
        });
      });

      document.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = parseInt(e.currentTarget.dataset.id);
          showConfirmModal(id);
        });
      });
    }
  }
}

// Add benefit to the list
function addBenefit() {
  const benefitText = benefitInput.value.trim();
  if (benefitText) {
    currentBenefits.push(benefitText);
    renderBenefitsList();
    benefitInput.value = '';
    benefitInput.focus();
    validateBenefits();
  }
}

// Render benefits list in modal
function renderBenefitsList() {
  benefitsList.innerHTML = currentBenefits.map(benefit => `
    <div class="benefit-item">
      <span>${benefit}</span>
      <button type="button" class="remove-benefit" data-benefit="${benefit}">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');

  // Add event listeners to remove buttons
  document.querySelectorAll('.remove-benefit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const benefitToRemove = e.currentTarget.dataset.benefit;
      currentBenefits = currentBenefits.filter(b => b !== benefitToRemove);
      renderBenefitsList();
      validateBenefits();
    });
  });
}

// Function to search plans
function searchPlans() {
  const searchTerm = searchInput.value.toLowerCase();
  const filteredPlans = plans.filter((plan) =>
    plan.name.toLowerCase().includes(searchTerm) ||
    (Array.isArray(plan.benefits) && plan.benefits.some(benefit => benefit.toLowerCase().includes(searchTerm)))
  );
  renderPlans(filteredPlans);
}

// Validation functions
function validateName() {
  const nameInput = document.getElementById('planName');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.classList.add('error');
    nameError.style.display = 'block';
    return false;
  } else {
    nameInput.classList.remove('error');
    nameError.style.display = 'none';
    return true;
  }
}

function validateDuration() {
  const durationInput = document.getElementById('planDuration');
  const duration = durationInput.value.trim();
  if (!duration || isNaN(duration)) {
    durationInput.classList.add('error');
    durationError.style.display = 'block';
    return false;
  } else {
    durationInput.classList.remove('error');
    durationError.style.display = 'none';
    return true;
  }
}

function validatePrice() {
  const priceInput = document.getElementById('planPrice');
  const price = parseFloat(priceInput.value.trim());
  if (isNaN(price)) {
    priceInput.classList.add('error');
    priceError.textContent = 'Please enter a valid price';
    priceError.style.display = 'block';
    return false;
  } else if (price < 0) {
    priceInput.classList.add('error');
    priceError.textContent = 'Price cannot be negative';
    priceError.style.display = 'block';
    return false;
  } else {
    priceInput.classList.remove('error');
    priceError.style.display = 'none';
    return true;
  }
}

function validateRenewalType() {
  const renewalSelect = document.getElementById('renewalType');
  const renewalType = renewalSelect.value;
  if (!renewalType) {
    renewalSelect.classList.add('error');
    renewalError.style.display = 'block';
    return false;
  } else {
    renewalSelect.classList.remove('error');
    renewalError.style.display = 'none';
    return true;
  }
}

function validateStatus() {
  const statusSelect = document.getElementById('planStatus');
  const status = statusSelect.value;
  if (!status) {
    statusSelect.classList.add('error');
    statusError.style.display = 'block';
    return false;
  } else {
    statusSelect.classList.remove('error');
    statusError.style.display = 'none';
    return true;
  }
}

function validateBenefits() {
  if (currentBenefits.length === 0) {
    benefitInput.classList.add('error');
    benefitError.style.display = 'block';
    return false;
  } else {
    benefitInput.classList.remove('error');
    benefitError.style.display = 'none';
    return true;
  }
}

// Function to handle form submission (add/edit plan)
async function handleFormSubmit(event) {
  event.preventDefault();

  // Validate all fields
  const isNameValid = validateName();
  const isDurationValid = validateDuration();
  const isPriceValid = validatePrice();
  const isRenewalValid = validateRenewalType();
  const isStatusValid = validateStatus();
  const isBenefitsValid = validateBenefits();

  if (!isNameValid || !isDurationValid || !isPriceValid || 
      !isRenewalValid || !isStatusValid || !isBenefitsValid) {
    showToast('Please fill in all fields correctly');
    return;
  }

  const planData = {
    name: document.getElementById('planName').value.trim(),
    duration_months: parseInt(document.getElementById('planDuration').value.trim()),
    price: parseFloat(document.getElementById('planPrice').value.trim()),
    renewal_type: document.getElementById('renewalType').value,
    status: document.getElementById('planStatus').value,
    benefits: JSON.stringify(currentBenefits)
  };

  try {
    if (currentEditingId) {
      await updatePlan(currentEditingId, planData);
    } else {
      await createPlan(planData);
    }
    closeModal();
    resetForm();
  } catch (error) {
    console.error('Error saving plan:', error);
    showToast(error.message || 'Error saving plan', 'error');
  }
}

// Function to close modal
function closeModal() {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    modal.style.display = 'none';
  });
  document.body.style.overflow = 'auto';
  resetForm();
  currentEditingId = null;
  planToDeleteId = null;
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);