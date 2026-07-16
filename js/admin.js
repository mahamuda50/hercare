// View routing
window.showView = function(viewId) {
    document.querySelectorAll('.admin-view').forEach(v => v.style.display = 'none');
    document.getElementById('view-' + viewId).style.display = 'block';
    
    // Update active sidebar
    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
    // Basic active class logic
    const linkMap = {
        'dashboard': 0,
        'articles': 1,
        'doctors': 2,
        'hospitals': 3,
        'users': 4,
        'stories': 5,
        'donors': 6,
        'requests': 7,
        'settings': 8,
        'video': 9
    };
    if (linkMap[viewId] !== undefined) {
        document.querySelectorAll('.sidebar-menu li')[linkMap[viewId]].classList.add('active');
    }
}

// Add event listeners to sidebar
document.addEventListener('DOMContentLoaded', () => {
    const sidebarLinks = document.querySelectorAll('.sidebar-menu li a');
    if(sidebarLinks.length >= 10) {
        sidebarLinks[0].onclick = (e) => { e.preventDefault(); showView('dashboard'); };
        sidebarLinks[1].onclick = (e) => { e.preventDefault(); showView('articles'); };
        sidebarLinks[2].onclick = (e) => { e.preventDefault(); showView('doctors'); };
        sidebarLinks[3].onclick = (e) => { e.preventDefault(); showView('hospitals'); };
        sidebarLinks[4].onclick = (e) => { e.preventDefault(); showView('users'); };
        sidebarLinks[5].onclick = (e) => { e.preventDefault(); showView('stories'); };
        sidebarLinks[6].onclick = (e) => { e.preventDefault(); showView('donors'); };
        sidebarLinks[7].onclick = (e) => { e.preventDefault(); showView('requests'); };
        sidebarLinks[8].onclick = (e) => { e.preventDefault(); showView('settings'); };
        sidebarLinks[9].onclick = (e) => { e.preventDefault(); showView('video'); };
    }

    // Sidebar Toggle for Mobile
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-open');
        });
    }

    // Close sidebar when clicking a link on mobile
    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('sidebar-open');
            }
        });
    });
    
    // Load initial data
    if (typeof supabaseClient !== 'undefined') {
        loadStats();
        loadDoctors();
        loadHospitals();
        loadUsers();
        loadArticles();
        loadStories();
        loadDonors();
        loadRequests();
        loadVideoSettings();
    }
});

// Load Stats
async function loadStats() {
    try {
        const { count: docCount } = await supabaseClient.from('doctors').select('*', { count: 'exact', head: true });
        const { count: hospCount } = await supabaseClient.from('hospitals').select('*', { count: 'exact', head: true });
        const { count: artCount } = await supabaseClient.from('articles').select('*', { count: 'exact', head: true });
        const { count: storyCount } = await supabaseClient.from('stories').select('*', { count: 'exact', head: true });
        const { count: donorCount } = await supabaseClient.from('donors').select('*', { count: 'exact', head: true });
        const { count: reqCount } = await supabaseClient.from('donation_requests').select('*', { count: 'exact', head: true });
        
        document.getElementById('stat-doctors').textContent = docCount || 0;
        document.getElementById('stat-hospitals').textContent = hospCount || 0;
        document.getElementById('stat-articles').textContent = artCount || 0;
        document.getElementById('stat-stories').textContent = storyCount || 0;
        document.getElementById('stat-donors').textContent = donorCount || 0;
        document.getElementById('stat-requests').textContent = reqCount || 0;
    } catch(err) {
        console.error("Error loading stats:", err);
    }
}

// --- DOCTORS CRUD ---
let allDocs = [];
let editDocId = null;

function getLastName(fullName) {
    const cleanName = fullName.replace(/^(Dr\.|Dr|dr\.|dr|Mister|Mr\.|Mr|Mrs\.|Mrs|Ms\.|Ms)\s+/i, '').trim();
    const parts = cleanName.split(/\s+/);
    return parts[parts.length - 1].toLowerCase();
}

async function loadDoctors() {
    const { data, error } = await supabaseClient.from('doctors').select('*').order('created_at', { ascending: false });
    const tbody = document.getElementById('table-doctors');
    if (error) { console.error(error); alert("Error loading doctors: " + error.message); return; }
    
    allDocs = data;
    tbody.innerHTML = '';
    data.forEach(doc => {
        const username = doc.login_email || (getLastName(doc.name) + '@hercare.com');
        const password = doc.login_password || 'doctor123';
        const imgHtml = doc.image 
            ? `<img src="${doc.image}" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; margin-right: 8px; vertical-align: middle;">` 
            : `<div style="width: 30px; height: 30px; border-radius: 50%; background: #e2e8f0; display: inline-flex; align-items: center; justify-content: center; margin-right: 8px; vertical-align: middle; color: #718096;"><i class="fa-solid fa-user-doctor" style="font-size: 0.8rem;"></i></div>`;
        tbody.innerHTML += `
            <tr>
                <td>${imgHtml}${doc.name}</td>
                <td>${doc.specialty}</td>
                <td>${doc.hospital}</td>
                <td style="font-family: monospace; font-weight: 500;">${username}</td>
                <td style="font-family: monospace; color: #4a148c;">${password}</td>
                <td>
                    <button onclick="toggleDoctorVisibility('${doc.id}', ${doc.visible !== false})" style="color: ${doc.visible !== false ? '#28a745' : '#6c757d'}; border: none; background: none; cursor: pointer; margin-right: 10px;" title="Toggle Visibility"><i class="fa-solid ${doc.visible !== false ? 'fa-eye' : 'fa-eye-slash'}"></i> ${doc.visible !== false ? 'Visible' : 'Hidden'}</button>
                    <a href="../doctor-profile.html?id=${doc.id}" target="_blank" style="color: #17a2b8; text-decoration: none; margin-right: 10px; font-size: 0.9rem;"><i class="fa-solid fa-user"></i> Profile</a>
                    <button onclick="showView('users')" style="color: #6c757d; border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-key"></i> Access</button>
                    <button onclick="editDoctor('${doc.id}')" style="color: var(--primary-color); border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button onclick="deleteDoctor('${doc.id}')" style="color: red; border: none; background: none; cursor: pointer;"><i class="fa-solid fa-trash"></i> Delete</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById('form-doctor').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('doc-name').value;
    const specialty = document.getElementById('doc-spec').value;
    const hospital = document.getElementById('doc-hosp').value;
    const image = document.getElementById('doc-img').value;
    
    const login_email = getLastName(name) + '@hercare.com';
    const login_password = 'doctor123';

    if (editDocId) {
        const { error } = await supabaseClient.from('doctors').update({ name, specialty, hospital, image, login_email }).eq('id', editDocId);
        if (error) alert(error.message);
        else {
            document.getElementById('form-doctor').reset();
            editDocId = null;
            document.getElementById('btn-submit-doctor').textContent = 'Add';
            loadDoctors();
        }
    } else {
        const { error } = await supabaseClient.from('doctors').insert([{ name, specialty, hospital, image, login_email, login_password }]);
        if (error) alert(error.message);
        else {
            document.getElementById('form-doctor').reset();
            loadDoctors();
            loadStats();
        }
    }
});

window.editDoctor = function(id) {
    const doc = allDocs.find(d => d.id === id);
    if(doc) {
        document.getElementById('doc-name').value = doc.name;
        document.getElementById('doc-spec').value = doc.specialty;
        document.getElementById('doc-hosp').value = doc.hospital;
        document.getElementById('doc-img').value = doc.image || '';
        editDocId = doc.id;
        document.getElementById('btn-submit-doctor').textContent = 'Update';
        document.getElementById('doc-name').focus();
    }
}

window.deleteDoctor = async function(id) {
    if(confirm('Are you sure you want to delete this doctor?')) {
        await supabaseClient.from('doctors').delete().eq('id', id);
        loadDoctors();
        loadStats();
    }
}

window.toggleDoctorVisibility = async function(id, currentStatus) {
    const { error } = await supabaseClient.from('doctors').update({ visible: !currentStatus }).eq('id', id);
    if (error) alert("Toggle failed: " + error.message);
    loadDoctors();
}

// --- HOSPITALS CRUD ---
let allHosps = [];
let editHospId = null;

async function loadHospitals() {
    const { data, error } = await supabaseClient.from('hospitals').select('*').order('created_at', { ascending: false });
    const tbody = document.getElementById('table-hospitals');
    if (error) { console.error(error); alert("Error loading hospitals: " + error.message); return; }
    
    allHosps = data;
    tbody.innerHTML = '';
    data.forEach(hosp => {
        const imgHtml = hosp.image 
            ? `<img src="${hosp.image}" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; margin-right: 8px; vertical-align: middle;">` 
            : `<div style="width: 30px; height: 30px; border-radius: 50%; background: #e2e8f0; display: inline-flex; align-items: center; justify-content: center; margin-right: 8px; vertical-align: middle; color: #718096;"><i class="fa-solid fa-hospital" style="font-size: 0.8rem;"></i></div>`;
        tbody.innerHTML += `
            <tr>
                <td>${imgHtml}${hosp.name}</td>
                <td>${hosp.location}</td>
                <td>${hosp.details || ''}</td>
                <td>${hosp.hotline || ''}</td>
                <td>
                    <button onclick="toggleHospitalVisibility('${hosp.id}', ${hosp.visible !== false})" style="color: ${hosp.visible !== false ? '#28a745' : '#6c757d'}; border: none; background: none; cursor: pointer; margin-right: 10px;" title="Toggle Visibility"><i class="fa-solid ${hosp.visible !== false ? 'fa-eye' : 'fa-eye-slash'}"></i> ${hosp.visible !== false ? 'Visible' : 'Hidden'}</button>
                    <button onclick="editHospital('${hosp.id}')" style="color: var(--primary-color); border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button onclick="deleteHospital('${hosp.id}')" style="color: red; border: none; background: none; cursor: pointer;"><i class="fa-solid fa-trash"></i> Delete</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById('form-hospital').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('hosp-name').value;
    const location = document.getElementById('hosp-loc').value;
    const details = document.getElementById('hosp-det').value;
    const image = document.getElementById('hosp-img').value;
    const hotline = document.getElementById('hosp-hotline').value;
    
    if (editHospId) {
        const { error } = await supabaseClient.from('hospitals').update({ name, location, details, image, hotline }).eq('id', editHospId);
        if (error) alert(error.message);
        else {
            document.getElementById('form-hospital').reset();
            editHospId = null;
            document.getElementById('btn-submit-hospital').textContent = 'Add';
            loadHospitals();
        }
    } else {
        const { error } = await supabaseClient.from('hospitals').insert([{ name, location, details, image, hotline }]);
        if (error) alert(error.message);
        else {
            document.getElementById('form-hospital').reset();
            loadHospitals();
            loadStats();
        }
    }
});

window.editHospital = function(id) {
    const hosp = allHosps.find(h => h.id === id);
    if(hosp) {
        document.getElementById('hosp-name').value = hosp.name;
        document.getElementById('hosp-loc').value = hosp.location;
        document.getElementById('hosp-det').value = hosp.details || '';
        document.getElementById('hosp-img').value = hosp.image || '';
        document.getElementById('hosp-hotline').value = hosp.hotline || '';
        editHospId = hosp.id;
        document.getElementById('btn-submit-hospital').textContent = 'Update';
        document.getElementById('hosp-name').focus();
    }
}

window.deleteHospital = async function(id) {
    if(confirm('Are you sure you want to delete this hospital?')) {
        await supabaseClient.from('hospitals').delete().eq('id', id);
        loadHospitals();
        loadStats();
    }
}

window.toggleHospitalVisibility = async function(id, currentStatus) {
    const { error } = await supabaseClient.from('hospitals').update({ visible: !currentStatus }).eq('id', id);
    if (error) alert("Toggle failed: " + error.message);
    loadHospitals();
}

// --- ARTICLES CRUD ---
let allArts = [];
let editArtId = null;

async function loadArticles() {
    const { data, error } = await supabaseClient.from('articles').select('*').order('created_at', { ascending: false });
    const list = document.getElementById('list-articles');
    if (error) { console.error(error); alert("Error loading articles: " + error.message); return; }
    
    allArts = data;
    list.innerHTML = '';
    data.forEach(art => {
        list.innerHTML += `
            <li class="notice-item">
                <div class="notice-icon" style="background-color: var(--admin-primary);"><i class="${art.icon || 'fa-solid fa-file-medical'}"></i></div>
                <div class="notice-content">
                    <h4>${art.title} <span style="font-size: 0.8rem; color: #888;">(${art.category})</span></h4>
                    <p>${art.content.substring(0, 100)}...</p>
                </div>
                <div>
                    <a href="../article.html?id=${art.id}" target="_blank" style="color: #28a745; text-decoration: none; margin-right: 15px;"><i class="fa-solid fa-eye"></i> View Live</a>
                    <button onclick="editArticle('${art.id}')" style="color: var(--primary-color); border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="deleteArticle('${art.id}')" style="color: red; border: none; background: none; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>
            </li>
        `;
    });
}

document.getElementById('form-article').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('art-title').value;
    const category = document.getElementById('art-cat').value;
    const content = document.getElementById('art-content').value;
    
    if (editArtId) {
        const { error } = await supabaseClient.from('articles').update({ title, category, content }).eq('id', editArtId);
        if (error) alert(error.message);
        else {
            document.getElementById('form-article').reset();
            editArtId = null;
            document.getElementById('btn-submit-article').textContent = 'Publish';
            loadArticles();
        }
    } else {
        const { error } = await supabaseClient.from('articles').insert([{ title, category, content }]);
        if (error) alert(error.message);
        else {
            document.getElementById('form-article').reset();
            loadArticles();
            loadStats();
        }
    }
});

window.editArticle = function(id) {
    const art = allArts.find(a => a.id === id);
    if(art) {
        document.getElementById('art-title').value = art.title;
        document.getElementById('art-cat').value = art.category;
        document.getElementById('art-content').value = art.content;
        editArtId = art.id;
        document.getElementById('btn-submit-article').textContent = 'Update';
        document.getElementById('art-title').focus();
    }
}

window.deleteArticle = async function(id) {
    if(confirm('Are you sure you want to delete this article?')) {
        await supabaseClient.from('articles').delete().eq('id', id);
        loadArticles();
        loadStats();
    }
}

// --- STORIES CRUD ---
let allStories = [];
let editStoryId = null;

async function loadStories() {
    const { data, error } = await supabaseClient.from('stories').select('*').order('created_at', { ascending: false });
    const tbody = document.getElementById('table-stories');
    if (error) { console.error(error); alert("Error loading stories: " + error.message); return; }
    
    allStories = data;
    tbody.innerHTML = '';
    data.forEach(story => {
        tbody.innerHTML += `
            <tr>
                <td>${story.author_name}</td>
                <td>${story.condition}</td>
                <td><span style="padding: 3px 8px; border-radius: 4px; font-size: 0.8rem; background: ${story.status === 'approved' ? '#d4edda' : '#fff3cd'}; color: ${story.status === 'approved' ? '#155724' : '#856404'};">${story.status}</span></td>
                <td>
                    <button onclick="updateStoryStatus('${story.id}', '${story.status === 'approved' ? 'pending' : 'approved'}')" style="color: var(--admin-primary); border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-rotate"></i> Toggle</button>
                    <button onclick="editStory('${story.id}')" style="color: var(--primary-color); border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button onclick="deleteStory('${story.id}')" style="color: red; border: none; background: none; cursor: pointer;"><i class="fa-solid fa-trash"></i> Delete</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById('form-story').addEventListener('submit', async (e) => {
    e.preventDefault();
    const author_name = document.getElementById('story-author').value;
    const condition = document.getElementById('story-cond').value;
    const content = document.getElementById('story-content').value;
    const status = document.getElementById('story-status').value;
    
    if (editStoryId) {
        const { error } = await supabaseClient.from('stories').update({ author_name, condition, content, status }).eq('id', editStoryId);
        if (error) alert(error.message);
        else {
            document.getElementById('form-story').reset();
            editStoryId = null;
            document.getElementById('btn-submit-story').textContent = 'Submit';
            loadStories();
        }
    } else {
        const { error } = await supabaseClient.from('stories').insert([{ author_name, condition, content, status }]);
        if (error) alert(error.message);
        else {
            document.getElementById('form-story').reset();
            loadStories();
            loadStats();
        }
    }
});

window.editStory = function(id) {
    const story = allStories.find(s => s.id === id);
    if(story) {
        document.getElementById('story-author').value = story.author_name;
        document.getElementById('story-cond').value = story.condition;
        document.getElementById('story-content').value = story.content;
        document.getElementById('story-status').value = story.status;
        editStoryId = story.id;
        document.getElementById('btn-submit-story').textContent = 'Update';
        document.getElementById('story-author').focus();
    }
}

window.updateStoryStatus = async function(id, newStatus) {
    await supabaseClient.from('stories').update({ status: newStatus }).eq('id', id);
    loadStories();
}

window.deleteStory = async function(id) {
    if(confirm('Are you sure you want to delete this story?')) {
        await supabaseClient.from('stories').delete().eq('id', id);
        loadStories();
        loadStats();
    }
}

// --- USERS / DOCTORS ACCOUNTS CRUD ---
async function loadUsers() {
    const tbody = document.getElementById('table-users');
    if (!tbody) return;
    
    // Fetch all doctors to show activation status of each account
    const { data, error } = await supabaseClient.from('doctors').select('*').order('name');
    
    if (error) { console.error("Error loading users:", error); return; }
    
    tbody.innerHTML = '';
    data.forEach(doc => {
        const isLinked = doc.auth_id !== null;
        const statusBadge = isLinked 
            ? `<span style="background: #e6fffa; color: #319795; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight:600;">Active</span>` 
            : `<span style="background: #feebc8; color: #c05621; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight:600;">Pending Login</span>`;
        
        const actionButton = isLinked
            ? `<button onclick="revokeDoctor('${doc.auth_id}', '${doc.id}')" style="color: #721c24; background-color: #f8d7da; border: 1px solid #f5c6cb; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none;"><i class="fa-solid fa-ban"></i> Revoke Access</button>`
            : `<span style="color: #6c757d; font-size: 0.85rem; font-style: italic;">Activates on first login</span>`;
        
        tbody.innerHTML += `
            <tr>
                <td>${doc.name}</td>
                <td>${doc.specialty}</td>
                <td>${doc.hospital}</td>
                <td>${statusBadge}</td>
                <td>
                    ${actionButton}
                </td>
            </tr>
        `;
    });
}

window.revokeDoctor = async function(authId, publicDocId) {
    if(!confirm('Are you sure you want to revoke this doctor? They will lose access and their public profile will be deleted.')) return;
    
    // 1. Downgrade profile role to 'user'
    const { error: profError } = await supabaseClient.from('profiles').update({ role: 'user' }).eq('id', authId);
    if (profError) {
        alert("Failed to downgrade role: " + profError.message);
        return;
    }
    
    // 2. Delete from doctors table
    const { error: docError } = await supabaseClient.from('doctors').delete().eq('id', publicDocId);
    if (docError) {
        alert("Role downgraded, but failed to remove public directory profile: " + docError.message);
    } else {
        alert("Doctor access revoked and profile removed.");
    }
    
    loadUsers();
    loadDoctors();
    loadStats();
}

// --- SETTINGS / DOCTOR ACCOUNT CREATION ---
document.getElementById('form-create-doctor')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('new-doc-name').value;
    const email = document.getElementById('new-doc-email').value;
    const password = document.getElementById('new-doc-pass').value;
    const submitBtn = e.target.querySelector('button');
    
    if(!confirm('This will log you out as Admin. Continue?')) return;
    
    submitBtn.textContent = 'Creating...';
    submitBtn.disabled = true;
    
    // Create the account via Supabase Auth
    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                full_name: name,
                role: 'doctor'
            }
        }
    });
    
    if (error) {
        alert("Failed to create doctor account: " + error.message);
        submitBtn.textContent = 'Create Doctor Account';
        submitBtn.disabled = false;
        return;
    }
    
    // Automatically add to doctors table as well and link the auth_id
    await supabaseClient.from('doctors').insert([{
        name: name,
        specialty: 'Pending Assignment',
        hospital: 'Pending Assignment',
        auth_id: data.user.id
    }]);
    
    alert("Doctor account created successfully! You have been logged out. Redirecting to Doctor Portal...");
    window.location.href = '../doctor/index.html';
});

// --- BLOOD DONORS MANAGEMENT ---
let allDonorsList = [];

async function loadDonors() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('donors')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        allDonorsList = data || [];

        const pendingTbody = document.getElementById('table-pending-donors');
        const approvedTbody = document.getElementById('table-approved-donors');

        if (pendingTbody) pendingTbody.innerHTML = '';
        if (approvedTbody) approvedTbody.innerHTML = '';

        allDonorsList.forEach(donor => {
            const rowHtml = `
                <tr>
                    <td><strong>${adminEscapeHTML(donor.name)}</strong></td>
                    <td><span style="background: #fff0f6; color: #d63384; padding: 3px 8px; border-radius: 4px; font-weight:700; border: 1px solid #ffdeeb;">${adminEscapeHTML(donor.blood_group)}</span></td>
                    <td>${adminEscapeHTML(donor.phone)}</td>
                    <td>${adminEscapeHTML(donor.address)}</td>
                    <td>${donor.age} yrs / ${adminEscapeHTML(donor.gender)}</td>
                    <td>
                        ${donor.is_approved 
                            ? `<button onclick='openEditDonorModal(${JSON.stringify(donor).replace(/'/g, "&apos;")})' class="btn" style="background-color: #feebc8; color: #c05621; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-pen"></i> Edit</button>`
                            : `<button onclick="approveDonor('${donor.id}')" class="btn" style="background-color: #c6f6d5; color: #22543d; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-check"></i> Approve</button>`
                        }
                        <button onclick="deleteDonor('${donor.id}')" class="btn" style="background-color: #fed7d7; color: #9b2c2c; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem;"><i class="fa-solid fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;

            if (donor.is_approved) {
                if (approvedTbody) {
                    const statusText = donor.is_available ? 'Available' : 'Busy';
                    const statusColor = donor.is_available ? '#22543d' : '#4a5568';
                    const statusBg = donor.is_available ? '#c6f6d5' : '#edf2f7';

                    const approvedRowHtml = `
                        <tr>
                            <td><strong>${adminEscapeHTML(donor.name)}</strong></td>
                            <td><span style="background: #fff0f6; color: #d63384; padding: 3px 8px; border-radius: 4px; font-weight:700; border: 1px solid #ffdeeb;">${adminEscapeHTML(donor.blood_group)}</span></td>
                            <td>${adminEscapeHTML(donor.phone)}</td>
                            <td>${adminEscapeHTML(donor.address)}</td>
                            <td>
                                <button onclick="toggleDonorAvailability('${donor.id}', ${donor.is_available})" class="btn" style="background-color: ${statusBg}; color: ${statusColor}; padding: 4px 8px; border-radius: 4px; border: none; cursor: pointer; font-size: 0.8rem; font-weight: 600;">
                                    ${statusText}
                                </button>
                            </td>
                            <td>
                                <button onclick='openEditDonorModal(${JSON.stringify(donor).replace(/'/g, "&apos;")})' class="btn" style="background-color: #feebc8; color: #c05621; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-pen"></i> Edit</button>
                                <button onclick="deleteDonor('${donor.id}')" class="btn" style="background-color: #fed7d7; color: #9b2c2c; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem;"><i class="fa-solid fa-trash"></i> Delete</button>
                            </td>
                        </tr>
                    `;
                    approvedTbody.innerHTML += approvedRowHtml;
                }
            } else {
                if (pendingTbody) pendingTbody.innerHTML += rowHtml;
            }
        });
    } catch(err) {
        console.error("Error loading donors:", err);
    }
}

window.approveDonor = async function(id) {
    if(!confirm("Are you sure you want to approve this donor registration?")) return;
    try {
        const { error } = await supabaseClient
            .from('donors')
            .update({ is_approved: true })
            .eq('id', id);

        if (error) throw error;
        alert("Donor approved successfully!");
        loadDonors();
        loadStats();
    } catch(err) {
        alert("Failed to approve donor: " + err.message);
    }
}

window.deleteDonor = async function(id) {
    if(!confirm("Are you sure you want to delete this donor? This cannot be undone.")) return;
    try {
        const { error } = await supabaseClient
            .from('donors')
            .delete()
            .eq('id', id);

        if (error) throw error;
        alert("Donor deleted successfully!");
        loadDonors();
        loadStats();
    } catch(err) {
        alert("Failed to delete donor: " + err.message);
    }
}

window.toggleDonorAvailability = async function(id, currentStatus) {
    try {
        const { error } = await supabaseClient
            .from('donors')
            .update({ is_available: !currentStatus })
            .eq('id', id);

        if (error) throw error;
        loadDonors();
    } catch(err) {
        alert("Failed to update availability: " + err.message);
    }
}

// Edit Donor Modal logic
window.openEditDonorModal = function(donor) {
    document.getElementById('edit-donor-id').value = donor.id;
    document.getElementById('edit-donor-name').value = donor.name;
    document.getElementById('edit-donor-age').value = donor.age;
    document.getElementById('edit-donor-gender').value = donor.gender;
    document.getElementById('edit-donor-blood-group').value = donor.blood_group;
    document.getElementById('edit-donor-phone').value = donor.phone;
    document.getElementById('edit-donor-address').value = donor.address;
    document.getElementById('edit-donor-last-date').value = donor.last_donation_date || '';

    const modal = document.getElementById('modal-edit-donor');
    if (modal) {
        modal.style.display = 'flex';
    }
}

window.closeEditDonorModal = function() {
    const modal = document.getElementById('modal-edit-donor');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Edit Form submit handler
document.getElementById('form-edit-donor')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-donor-id').value;
    const name = document.getElementById('edit-donor-name').value;
    const age = parseInt(document.getElementById('edit-donor-age').value);
    const gender = document.getElementById('edit-donor-gender').value;
    const blood_group = document.getElementById('edit-donor-blood-group').value;
    const phone = document.getElementById('edit-donor-phone').value;
    const address = document.getElementById('edit-donor-address').value;
    const last_donation_date = document.getElementById('edit-donor-last-date').value || null;

    try {
        const { error } = await supabaseClient
            .from('donors')
            .update({
                name, age, gender, blood_group, phone, address, last_donation_date
            })
            .eq('id', id);

        if (error) throw error;
        alert("Donor updated successfully!");
        closeEditDonorModal();
        loadDonors();
    } catch(err) {
        alert("Failed to update donor: " + err.message);
    }
});


// --- BLOOD REQUESTS MANAGEMENT ---
let allRequestsList = [];

async function loadRequests() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('donation_requests')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        allRequestsList = data || [];

        const pendingTbody = document.getElementById('table-pending-requests');
        const approvedTbody = document.getElementById('table-approved-requests');

        if (pendingTbody) pendingTbody.innerHTML = '';
        if (approvedTbody) approvedTbody.innerHTML = '';

        allRequestsList.forEach(req => {
            const dateStr = req.created_at 
                ? new Date(req.created_at).toLocaleDateString()
                : 'N/A';
            const descPreview = req.description 
                ? (req.description.length > 50 ? req.description.substring(0, 47) + '...' : req.description)
                : '';

            const rowHtml = `
                <tr>
                    <td><strong>${adminEscapeHTML(req.full_name)}</strong></td>
                    <td>${adminEscapeHTML(req.mobile_number)}</td>
                    <td style="font-size:0.9rem; color:#4a5568; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${adminEscapeHTML(descPreview)}</td>
                    <td>
                        <button onclick='viewRequestDetails(${JSON.stringify(req).replace(/'/g, "&apos;")})' class="btn" style="background-color: #ebf8ff; color: #2b6cb0; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-eye"></i> View</button>
                        ${req.is_approved 
                            ? ''
                            : `<button onclick="approveRequest('${req.id}')" class="btn" style="background-color: #c6f6d5; color: #22543d; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-check"></i> Approve</button>`
                        }
                        <button onclick="deleteRequest('${req.id}')" class="btn" style="background-color: #fed7d7; color: #9b2c2c; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem;"><i class="fa-solid fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;

            if (req.is_approved) {
                if (approvedTbody) approvedTbody.innerHTML += rowHtml;
            } else {
                // For pending we also show submission date
                const pendingRowHtml = `
                    <tr>
                        <td><strong>${adminEscapeHTML(req.full_name)}</strong></td>
                        <td>${adminEscapeHTML(req.mobile_number)}</td>
                        <td style="font-size:0.9rem; color:#4a5568; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${adminEscapeHTML(descPreview)}</td>
                        <td>${dateStr}</td>
                        <td>
                            <button onclick='viewRequestDetails(${JSON.stringify(req).replace(/'/g, "&apos;")})' class="btn" style="background-color: #ebf8ff; color: #2b6cb0; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-eye"></i> View</button>
                            <button onclick="approveRequest('${req.id}')" class="btn" style="background-color: #c6f6d5; color: #22543d; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem; margin-right: 5px;"><i class="fa-solid fa-check"></i> Approve</button>
                            <button onclick="deleteRequest('${req.id}')" class="btn" style="background-color: #fed7d7; color: #9b2c2c; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: none; font-size: 0.8rem;"><i class="fa-solid fa-trash"></i> Delete</button>
                        </td>
                    </tr>
                `;
                if (pendingTbody) pendingTbody.innerHTML += pendingRowHtml;
            }
        });
    } catch(err) {
        console.error("Error loading requests:", err);
    }
}

window.approveRequest = async function(id) {
    if(!confirm("Are you sure you want to approve this blood request?")) return;
    try {
        const { error } = await supabaseClient
            .from('donation_requests')
            .update({ is_approved: true })
            .eq('id', id);

        if (error) throw error;
        alert("Request approved successfully!");
        loadRequests();
        loadStats();
    } catch(err) {
        alert("Failed to approve request: " + err.message);
    }
}

window.deleteRequest = async function(id) {
    if(!confirm("Are you sure you want to delete this request? This cannot be undone.")) return;
    try {
        const { error } = await supabaseClient
            .from('donation_requests')
            .delete()
            .eq('id', id);

        if (error) throw error;
        alert("Request deleted successfully!");
        loadRequests();
        loadStats();
    } catch(err) {
        alert("Failed to delete request: " + err.message);
    }
}

// View Request Modal logic
window.viewRequestDetails = function(req) {
    document.getElementById('view-req-name').textContent = req.full_name;
    document.getElementById('view-req-phone').textContent = req.mobile_number;
    document.getElementById('view-req-desc').textContent = req.description || 'No description provided';
    document.getElementById('view-req-date').textContent = req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A';

    const modal = document.getElementById('modal-view-request');
    if (modal) {
        modal.style.display = 'flex';
    }
}

window.closeViewRequestModal = function() {
    const modal = document.getElementById('modal-view-request');
    if (modal) {
        modal.style.display = 'none';
    }
}

// CSV Export logic
window.exportRequestsToCSV = function() {
    const approvedRequests = allRequestsList.filter(r => r.is_approved);
    if (approvedRequests.length === 0) {
        alert("No approved requests available to export.");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Full Name,Mobile Number,Description,Approved,Created At\n";

    approvedRequests.forEach(r => {
        const row = [
            r.id,
            `"${r.full_name.replace(/"/g, '""')}"`,
            `"${r.mobile_number.replace(/"/g, '""')}"`,
            `"${(r.description || '').replace(/"/g, '""')}"`,
            r.is_approved,
            r.created_at
        ].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `blood_donation_requests_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);
}

// HTML Escaper helper
function adminEscapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// --- MOTIVATIONAL VIDEO SETTINGS ---
window.loadVideoSettings = async function() {
    try {
        const { data, error } = await supabaseClient.from('video_settings').select('*').eq('id', 1).maybeSingle();
        if (error) {
            console.error("Error loading video settings:", error);
            return;
        }
        if (data) {
            document.getElementById('video-url').value = data.youtube_url || '';
            document.getElementById('video-title').value = data.title || '';
            document.getElementById('video-desc').value = data.description || '';
        }
    } catch (err) {
        console.error("Error fetching video settings:", err);
    }
}

const formVideoSettings = document.getElementById('form-video-settings');
if (formVideoSettings) {
    formVideoSettings.addEventListener('submit', async (e) => {
        e.preventDefault();
        const youtube_url = document.getElementById('video-url').value;
        const title = document.getElementById('video-title').value;
        const description = document.getElementById('video-desc').value;
        
        const btn = document.getElementById('btn-save-video');
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        
        try {
            const { error } = await supabaseClient.from('video_settings').upsert({
                id: 1,
                youtube_url,
                title,
                description,
                updated_at: new Date().toISOString()
            });
            
            if (error) {
                alert("Failed to save settings: " + error.message);
            } else {
                alert("Video settings saved successfully!");
                loadVideoSettings();
            }
        } catch(err) {
            console.error("Error saving video settings:", err);
            alert("An unexpected error occurred.");
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    });
}

