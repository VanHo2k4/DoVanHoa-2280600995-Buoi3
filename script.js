// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State Management
const state = {
    allProducts: [],
    filteredProducts: [],
    currentPage: 1,
    itemsPerPage: 5,
    sortConfig: {
        field: null,
        direction: 'asc'
    },
    searchTerm: ''
};

// Get all products from API
async function getAll() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        state.allProducts = data;
        state.filteredProducts = [...data];
        renderTable();
        return data;
    } catch (error) {
        console.error('Error fetching products:', error);
        showErrorMessage('Lỗi khi tải dữ liệu từ API');
    }
}

// Filter products by search term
function filterProducts(searchTerm) {
    state.searchTerm = searchTerm.toLowerCase();
    state.currentPage = 1;
    
    if (state.searchTerm === '') {
        state.filteredProducts = [...state.allProducts];
    } else {
        state.filteredProducts = state.allProducts.filter(product => 
            product.title.toLowerCase().includes(state.searchTerm)
        );
    }
    
    applySorting();
    renderTable();
}

// Apply sorting to filtered products
function applySorting() {
    if (state.sortConfig.field) {
        state.filteredProducts.sort((a, b) => {
            let aValue = a[state.sortConfig.field];
            let bValue = b[state.sortConfig.field];

            // Handle null/undefined
            if (aValue == null && bValue == null) return 0;
            if (aValue == null) return 1;
            if (bValue == null) return -1;

            // Convert to lowercase for string comparison
            if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            // Compare values
            if (aValue < bValue) {
                return state.sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return state.sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }
}

// Sort products by field
function sortBy(field) {
    if (state.sortConfig.field === field) {
        // Toggle sort direction if same field is clicked
        state.sortConfig.direction = state.sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } else {
        // Change field and reset to ascending
        state.sortConfig.field = field;
        state.sortConfig.direction = 'asc';
    }
    
    state.currentPage = 1;
    applySorting();
    updateSortButtons();
    renderTable();
}

// Update sort button appearance
function updateSortButtons() {
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.classList.remove('active');
        const field = btn.dataset.sort;
        if (field === state.sortConfig.field) {
            btn.classList.add('active');
            btn.textContent = state.sortConfig.direction === 'asc' ? '⬆' : '⬇';
        } else {
            btn.textContent = '⬍';
        }
    });
}

// Get paginated products
function getPaginatedProducts() {
    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = startIndex + state.itemsPerPage;
    return state.filteredProducts.slice(startIndex, endIndex);
}

// Get total pages
function getTotalPages() {
    return Math.ceil(state.filteredProducts.length / state.itemsPerPage);
}

// Render table
function renderTable() {
    const tbody = document.getElementById('productsBody');
    const paginatedProducts = getPaginatedProducts();
    
    if (paginatedProducts.length === 0) {
        tbody.innerHTML = '<tr class="loading"><td colspan="6">Không tìm thấy sản phẩm</td></tr>';
        updatePaginationButtons();
        return;
    }

    tbody.innerHTML = paginatedProducts.map((product, index) => `
        <tr class="product-row" data-product-id="${product.id}">
            <td>${product.id}</td>
            <td>
                <img src="${product.images ? product.images[0] : ''}" 
                     alt="${product.title}" 
                     class="product-img"
                     onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23ddd%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E'">
            </td>
            <td>${escapeHtml(product.title)}</td>
            <td class="price">$${product.price.toFixed(2)}</td>
            <td>${product.category ? escapeHtml(product.category.name) : 'N/A'}</td>
            <td>
                <button class="view-description-btn" data-description="${escapeHtml(product.description)}" data-title="${escapeHtml(product.title)}">
                    Xem mô tả
                </button>
            </td>
        </tr>
    `).join('');

    // Add event listeners for description buttons
    document.querySelectorAll('.view-description-btn').forEach(btn => {
        btn.addEventListener('click', showDescription);
    });

    updatePaginationInfo();
    updatePaginationButtons();
}

// Update pagination info
function updatePaginationInfo() {
    const totalPages = getTotalPages();
    const pageInfo = document.getElementById('pageInfo');
    const totalItems = state.filteredProducts.length;
    pageInfo.textContent = `Trang ${state.currentPage}/${totalPages} (${totalItems} sản phẩm)`;
}

// Update pagination buttons
function updatePaginationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const totalPages = getTotalPages();

    prevBtn.disabled = state.currentPage === 1;
    nextBtn.disabled = state.currentPage >= totalPages;
}

// Go to previous page
function previousPage() {
    if (state.currentPage > 1) {
        state.currentPage--;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Go to next page
function nextPage() {
    const totalPages = getTotalPages();
    if (state.currentPage < totalPages) {
        state.currentPage++;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Change items per page
function changeItemsPerPage(value) {
    state.itemsPerPage = parseInt(value);
    state.currentPage = 1;
    renderTable();
}

// Escape HTML special characters
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show description in modal
function showDescription(e) {
    const btn = e.target;
    const description = btn.dataset.description;
    const title = btn.dataset.title;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'description-modal';
    modal.innerHTML = `
        <div class="description-overlay">
            <div class="description-popup">
                <h3>${title}</h3>
                <p>${description}</p>
                <button class="close-description-btn">Đóng</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    const closeBtn = modal.querySelector('.close-description-btn');
    closeBtn.addEventListener('click', () => {
        modal.remove();
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal.querySelector('.description-overlay')) {
            modal.remove();
        }
    });
}

// Show error message
function showErrorMessage(message) {
    const tbody = document.getElementById('productsBody');
    tbody.innerHTML = `<tr class="loading"><td colspan="6">${message}</td></tr>`;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Load initial data
    getAll();

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('change', (e) => {
        filterProducts(e.target.value);
    });

    // Items per page selector
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    itemsPerPageSelect.addEventListener('change', (e) => {
        changeItemsPerPage(e.target.value);
    });

    // Sort buttons
    const sortButtons = document.querySelectorAll('.sort-btn');
    sortButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            sortBy(btn.dataset.sort);
        });
    });

    // Pagination buttons
    document.getElementById('prevBtn').addEventListener('click', previousPage);
    document.getElementById('nextBtn').addEventListener('click', nextPage);
});
