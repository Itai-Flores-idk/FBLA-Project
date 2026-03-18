
// Changed for readability
let items = [
    {
        id: 101,
        name: "Silver Apple MacBook Air",
        category: "Electronics",
        description: "Found in the library, 2nd floor. Has a sticker of a space shuttle on the lid.",
        location: "Library",
        dateFound: "2023-10-24",
        finderName: "Sarah McIntyre",
        finderEmail: "smcintyre@school.edu",
        status: "approved",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 102,
        name: "Hydro Flask - Alpine White",
        category: "Water Bottles",
        description: "32oz bottle with a small dent near the base. No stickers.",
        location: "Main Gym",
        dateFound: "2023-10-25",
        finderName: "John Smith",
        finderEmail: "jsmith@school.edu",
        status: "approved",
        image: "https://images.pexels.com/photos/4000090/pexels-photo-4000090.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
        id: 103,
        name: "Black Leather Wallet",
        category: "Other",
        description: "Found near the cafeteria entrance. Contains a student ID and some cash.",
        location: "Cafeteria",
        dateFound: "2023-10-26",
        finderName: "Thomas J.",
        finderEmail: "thomasj@school.edu",
        status: "pending",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=400"
    }
];
let claims = [];
let isAdminAuthenticated = false;
const ADMIN_PASSWORD = 'admin123';

// Core stats
const updateStats = () => {
    document.getElementById('totalItems').textContent = items.length;
    document.getElementById('availableItems').textContent = items.filter(i => i.status === 'approved').length;
    document.getElementById('claimedItems').textContent = items.filter(i => i.status === 'claimed').length;
};

// View Routing
function navigateTo(pageId) {
    // Admin security check
    if (pageId === 'admin' && !isAdminAuthenticated) {
        document.getElementById('passwordModal').classList.add('show');
        return;
    }

    // Hide all pages
    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
        p.style.opacity = "0";
    });

    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

    // Activate target page
    const targetPage = document.getElementById(pageId);
    targetPage.classList.add("active");
    document.querySelector(`[data-page="${pageId}"]`).classList.add("active");

    // Trigger fade-in (small delay ensures active class is applied first)
    setTimeout(() => {
        targetPage.style.opacity = "1";
    }, 10);

    // Context-specific rendering
    if (pageId === "browse") {
        renderItems();
        // Automatically put the cursor in the search box
        const searchInput = document.getElementById("searchInput");
        if (searchInput) searchInput.focus();
    }

    if (pageId === "admin") renderAdminItems();
    if (pageId === "home") updateStats();
}

// Browse Grid
function renderItems() {
    const grid = document.getElementById("itemsGrid");
    const searchBar = document.getElementById("searchInput");
    const catFilter = document.getElementById("categoryFilter");

    // Safety check: if the grid doesn't exist yet, stop here
    if (!grid) return;

    // Grab values safety
    const query = searchBar ? searchBar.value.toLowerCase() : "";
    const selectedCat = catFilter ? catFilter.value : "";

    const filtered = items.filter(item => {
        // 1. Only show items that are approved
        const isApproved = item.status === "approved";
        // 2. Check if name or description matches search
        const matchesQuery = item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query);
        // 3. Check if category matches
        const matchesCat = !selectedCat || item.category === selectedCat;
        return isApproved && matchesQuery && matchesCat;
    });

    // If nothing matches, show the Empty State
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem; background: #fff; border-radius: 12px; border: 2px dashed #eee;">
                <p style="font-size: 4rem; margin-bottom: 1rem;">🔎</p>
                <h3 style="color: var(--primary); margin-bottom: 0.5rem;">No Wolverines gear found?</h3>
                <p style="color: var(--text-muted);">Try a broader search or check back later!</p>
                <button class="btn" style="margin-top: 1.5rem; background: none; color: var(--primary); border: 1px solid var(--primary);" onclick="resetSearch()">Clear Filters</button>
            </div>`;
        return;
    }

    // Build the grid
    grid.innerHTML = filtered.map(item => `
        <div class="item-card">
            ${item.image ? `<img src="${item.image}" class="item-image" alt="${item.name}">` :
            `<div class="item-image" style="display:flex; align-items:center; justify-content:center; background:#f0f0f0; color:#999;">No Photo</div>`}
            <div style="padding: 15px;">
                <span class="status-badge status-approved">${item.category}</span>
                <h3 style="color: var(--primary); margin: 10px 0;">${item.name}</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 15px;">${item.description}</p>
                <button class="btn" style="width: 100%; background: var(--primary); color: white;" onclick="openClaimModal(${item.id})">Claim Item</button>
            </div>
        </div>
    `).join("");
}

// Claims
function openClaimModal(id) {
    const item = items.find(i => i.id === id);
    document.getElementById('claimItemId').value = id;
    document.getElementById('claimItemName').value = item.name;
    document.getElementById('claimItemModal').classList.add('show');
}

function closeClaimItemModal() { document.getElementById('claimItemModal').classList.remove('show'); }

// Admin Functions
function renderAdminItems() {
    const grid = document.getElementById('adminGrid');
    const filterValue = document.getElementById('adminFilter').value; // Get current dropdown value

    const filtered = items.filter(i => {
        if (filterValue === 'all') return true;
        return i.status === filterValue;
    });

    grid.innerHTML = filtered.map(i => `
        <div class="item-card">
            <span class="status-badge status-${i.status}">${i.status.toUpperCase()}</span>
            <h3 style="margin-top:10px;">${i.name}</h3>
            <p style="font-size:0.9rem; color:var(--text-muted);">${i.description}</p>
            
            ${i.dateClaimed ? `
                <p style="font-size: 0.75rem; color: #059669; font-weight: 600; margin-top: 8px;">
                    ✅ Claimed on: ${i.dateClaimed}
                </p>
            ` : ""}

            <div class="admin-actions" style="margin-top: 15px; display: flex; gap: 5px;">
                ${i.status === 'pending' ?
            `<button class="btn-approve" onclick="approveItem(${i.id})">Approve</button>` : ''}
        
                ${i.status === 'approved' ?
            `<button class="btn-claimed" onclick="markClaimed(${i.id})">Mark Claimed</button>` : ''}
        
                ${i.status === 'claimed' ?
            `<button class="btn-dismiss" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;" onclick="unmarkClaimed(${i.id})">↩️ Unmark</button>` : ''}
        
                <button class="btn-delete" onclick="deleteItem(${i.id})">Delete</button>
            </div>
        </div>
    `).join('') || '<p style="text-align:center; padding:20px;">No items found in this category.</p>';
}

function approveItem(id) {
    items.find(i => i.id === id).status = 'approved';
    syncState();
}

function markClaimed(id) {
    // Find the item in the array by its ID
    const foundItem = items.find(i => i.id === id);

    if (foundItem) {
        foundItem.status = "claimed";
        // Record the current date and time
        foundItem.dateClaimed = new Date().toLocaleString();
        syncState("Item marked as claimed.");
    } else {
        console.error("Item not found with ID:", id);
    }
}

function unmarkClaimed(id) {
    const foundItem = items.find(i => i.id === id);
    if (foundItem) {
        foundItem.status = "approved";
        // Clear the timestamp since it's back in the catalog
        delete foundItem.dateClaimed;
        syncState("Item restored to catalog.");
    }
}

let itemToDelete = null; // Temporary storage for the ID
function deleteItem(id) {
    const item = items.find(i => i.id === id);
    if (!item) return;

    // Set the ID and update the text in the modal
    itemToDelete = id;
    document.getElementById("deleteItemName").textContent = item.name;
    document.getElementById("deleteModal").classList.add("show");
}

function closeDeleteModal() {
    document.getElementById("deleteModal").classList.remove("show");
    itemToDelete = null;
}
// Deletion logic
function executeDelete() {
    if (itemToDelete !== null) {
        // Remove the item from the array
        items = items.filter(i => i.id !== itemToDelete);
        // Save and refresh the UI
        syncState("Item deleted successfully.");
        // Hide the modal
        closeDeleteModal();
    }
}

function updateClaimBadge() {
    const badge = document.getElementById('claimBadge');
    badge.style.display = claims.length ? 'inline' : 'none';
    badge.textContent = claims.length;
    document.getElementById('claimCountBtn').textContent = claims.length;
}

function showClaimsModal() {
    const container = document.getElementById('claimsContent');
    container.innerHTML = claims.map(c => `
        <div style="padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 1rem; background: #f8fafc;">
            <div style="margin-bottom: 0.5rem;">
                <strong style="color: var(--primary);">${c.itemName}</strong> 
                <span style="color: var(--text-muted);">by ${c.name}</span>
            </div>
            <p style="font-size: 0.85rem; background: white; padding: 8px; border-radius: 6px; border: 1px solid #eee;">
                ${c.description}
            </p>
            <div style="margin-top: 1rem;">
                <button class="btn-dismiss" onclick="dismissClaim(${c.id})">Dismiss Request</button>
            </div>
        </div>
    `).join('') || '<p style="text-align:center; color: var(--text-muted);">No active claim requests.</p>';

    document.getElementById('claimsModal').classList.add('show');
}

function closeClaimsModal() { document.getElementById('claimsModal').classList.remove('show'); }
function dismissClaim(id) { claims = claims.filter(c => c.id !== id); updateClaimBadge(); showClaimsModal(); }

// Global Modal Click-away
window.onclick = (e) => { if (e.target.classList.contains('modal')) e.target.classList.remove('show'); };

// Initial Load
document.getElementById('dateFound').valueAsDate = new Date();

// Save data to browser memory
function saveToLocal() {
    localStorage.setItem('lostAndFoundItems', JSON.stringify(items));
    localStorage.setItem('lostAndFoundClaims', JSON.stringify(claims));
}

// Load data from browser memory
function loadFromLocal() {
    const savedItems = localStorage.getItem('lostAndFoundItems');
    const savedClaims = localStorage.getItem('lostAndFoundClaims');

    if (savedItems) {
        items = JSON.parse(savedItems);
    }
    if (savedClaims) {
        claims = JSON.parse(savedClaims);
    }

    updateStats();
}

function resetSearch() {
    document.getElementById("searchInput").value = "";
    document.getElementById("categoryFilter").value = "";
    renderItems()
}

// Total sync
function syncState(message = "Changes saved!") {
    updateStats();
    saveToLocal()
    renderAdminItems();
    updateClaimBadge();

    // Automatically trigger toast
    showToast(message);
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return; // Safety check

    toast.textContent = message;
    toast.classList.remove("toast-hidden");

    // Use a unique timeout ID to prevent flickering if clicked fast
    clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => {
        toast.classList.add("toast-hidden");
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    // Initial data load
    loadFromLocal();
    renderItems();
    renderAdminItems();
    updateStats();

    // Search & filters
    const searchInput = document.getElementById("searchInput");
    if (searchInput) searchInput.addEventListener("input", renderItems);

    const catFilter = document.getElementById("categoryFilter");
    if (catFilter) catFilter.addEventListener("change", renderItems);

    const adminFilter = document.getElementById("adminFilter");
    if (adminFilter) adminFilter.addEventListener("change", renderAdminItems);

    // Authentication listener
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (document.getElementById('adminPassword').value === ADMIN_PASSWORD) {
                isAdminAuthenticated = true;
                document.getElementById('passwordModal').classList.remove('show');
                navigateTo('admin');
            } else {
                showToast('Access Denied');
            }
        });
    }

    // Report form submission
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const photoFile = document.getElementById('itemPhoto').files[0];

            const saveItem = (imgSrc) => {
                const newItem = {
                    id: Date.now(),
                    name: document.getElementById('itemName').value,
                    category: document.getElementById('category').value,
                    description: document.getElementById('description').value,
                    location: document.getElementById('location').value,
                    dateFound: document.getElementById('dateFound').value,
                    finderName: document.getElementById('finderName').value,
                    finderEmail: document.getElementById('finderEmail').value,
                    status: 'pending',
                    image: imgSrc
                };
                items.push(newItem);
                syncState();
                showToast('Item reported for review.');
                this.reset();
                navigateTo('home');
            };

            if (photoFile) {
                const reader = new FileReader();
                reader.onload = (ev) => saveItem(ev.target.result);
                reader.readAsDataURL(photoFile);
            } else {
                saveItem(null);
            }
        });
    }

    // Claim form submission
    const claimForm = document.getElementById('claimForm');
    if (claimForm) {
        claimForm.addEventListener('submit', function (e) {
            e.preventDefault();
            claims.push({
                id: Date.now(),
                itemId: document.getElementById('claimItemId').value,
                itemName: document.getElementById('claimItemName').value,
                description: document.getElementById('claimDescription').value,
                name: document.getElementById('claimName').value,
                email: document.getElementById('claimEmail').value,
                date: new Date().toISOString()
            });
            updateClaimBadge();
            syncState("Claim request sent.");
            closeClaimItemModal();
        });
    }

    // Navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => navigateTo(btn.dataset.page));
    });
});