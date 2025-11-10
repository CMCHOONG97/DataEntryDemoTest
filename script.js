// --------------- Global Variables ---------------
let dataEntries = [];
let currentSortOrder = 'asc';
let currentGrouping = null;

// --------------- Initialization ---------------
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromLocalStorage();
    document.getElementById('dataForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('filterName').addEventListener('input', applyFilters);
    document.getElementById('filterEmail').addEventListener('input', applyFilters);
    document.getElementById('filterPhone').addEventListener('input', applyFilters);
    renderTable();
});

// --------------- Form Submission ---------------
function handleFormSubmit(e) {
    e.preventDefault();

    const form = document.getElementById('dataForm');
    const formData = {
        id: Date.now(),
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        state: document.getElementById('state').value,
        city: document.getElementById('city').value.trim(),
        address: document.getElementById('address').value.trim(),
        timestamp: new Date().toLocaleString()
    };

    dataEntries.push(formData);
    saveDataToLocalStorage();
    renderTable();
    form.reset();
    showToast('✓ Entry added successfully!');
}

// --------------- Render Table ---------------
function renderTable(data = dataEntries) {
    const container = document.getElementById('tableContainer');
    updateStatistics(data);
    if (data.length === 0) {
        container.innerHTML = `<div class="empty-state"><h4>No data entries yet</h4></div>`;
        return;
    }
    if (currentGrouping) renderGroupedTable(data);
    else renderNormalTable(data);
}

function renderNormalTable(data) {
    const c = document.getElementById('tableContainer');
    let html = `<table><thead><tr>
        <th onclick="sortByName()">Name</th><th>Email</th><th>Phone</th>
        <th>State</th><th>City</th><th>Address</th><th>Actions</th>
        </tr></thead><tbody>`;
    data.forEach(entry => {
        html += `<tr><td>${entry.name}</td><td>${entry.email}</td><td>${entry.phone}</td>
                 <td>${entry.state}</td><td>${entry.city}</td><td>${entry.address}</td>
                 <td><button class="btn btn-danger" onclick="deleteEntry(${entry.id})">Delete</button></td></tr>`;
    });
    c.innerHTML = html + '</tbody></table>';
}

function renderGroupedTable(data) {
    const c = document.getElementById('tableContainer');
    const grouped = {};
    data.forEach(e => { if (!grouped[e[currentGrouping]]) grouped[e[currentGrouping]] = []; grouped[e[currentGrouping]].push(e); });
    let html = `<table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>State</th><th>City</th><th>Address</th><th>Actions</th></tr></thead><tbody>`;
    Object.keys(grouped).sort().forEach(group => {
        html += `<tr class="group-header"><td colspan="7">📍 ${group}</td></tr>`;
        grouped[group].forEach(entry => {
            html += `<tr><td>${entry.name}</td><td>${entry.email}</td><td>${entry.phone}</td>
                     <td>${entry.state}</td><td>${entry.city}</td><td>${entry.address}</td>
                     <td><button class="btn btn-danger" onclick="deleteEntry(${entry.id})">Delete</button></td></tr>`;
        });
    });
    c.innerHTML = html + '</tbody></table>';
}

// --------------- Filters ---------------
function applyFilters() {
    const nameF = filterName.value.toLowerCase(), emailF = filterEmail.value.toLowerCase(), phoneF = filterPhone.value.toLowerCase();
    const filtered = dataEntries.filter(e =>
        e.name.toLowerCase().includes(nameF) &&
        e.email.toLowerCase().includes(emailF) &&
        e.phone.toLowerCase().includes(phoneF)
    );
    renderTable(filtered);
}

// --------------- Sort ---------------
function sortByName() {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
    dataEntries.sort((a, b) => currentSortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
    applyFilters();
    showToast(`Sorted by name (${currentSortOrder})`);
}

// --------------- Grouping ---------------
function groupByState() { currentGrouping = 'state'; applyFilters(); showToast('Grouped by State'); }
function groupByCity() { currentGrouping = 'city'; applyFilters(); showToast('Grouped by City'); }
function clearFilters() { filterName.value=''; filterEmail.value=''; filterPhone.value=''; currentGrouping=null; renderTable(); showToast('View reset'); }

// --------------- Delete ---------------
function deleteEntry(id) {
    if (!confirm('Delete this entry?')) return;
    dataEntries = dataEntries.filter(e => e.id !== id);
    saveDataToLocalStorage();
    applyFilters();
    showToast('Entry deleted');
}

// --------------- Clear All ---------------
function clearAllData() {
    if (confirm('⚠️ Delete ALL data?')) {
        dataEntries = []; saveDataToLocalStorage(); renderTable(); clearFilters();
        showToast('All data cleared');
    }
}

// --------------- Statistics ---------------
function updateStatistics(visible) {
    totalCount.textContent = dataEntries.length;
    visibleCount.textContent = visible.length;
    stateCount.textContent = new Set(dataEntries.map(e => e.state)).size;
}

// --------------- LocalStorage ---------------
function saveDataToLocalStorage() { localStorage.setItem('dataEntries', JSON.stringify(dataEntries)); }
function loadDataFromLocalStorage() { const s = localStorage.getItem('dataEntries'); if (s) dataEntries = JSON.parse(s); }

// --------------- 工具函数 Toast ---------------
function showToast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},3000);
}
