let allDoctors = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient !== 'undefined') {
        await fetchDoctors();
        setupSearch();
    }
});

async function fetchDoctors() {
    const { data, error } = await supabaseClient.from('doctors').select('*').eq('visible', true);
    
    if (error) {
        console.error("Error loading doctors:", error);
        const list = document.getElementById('doctor-list');
        if (list) list.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: red;">Failed to load doctors.</p>';
        return;
    }
    
    allDoctors = data || [];
    renderDoctors(allDoctors);
}

function renderDoctors(doctors) {
    const list = document.getElementById('doctor-list');
    if (!list) return;
    
    list.innerHTML = '';
    if (doctors.length === 0) {
        list.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666; padding: 40px;">No doctors found matching your criteria.</p>';
        return;
    }
    
    doctors.forEach(doc => {
        const avatarContent = doc.image 
            ? `<img src="${doc.image}" style="width: 100%; height: 100%; object-fit: cover;">` 
            : `<i class="fa-solid fa-user-doctor"></i>`;

        list.innerHTML += `
            <div class="service-card flex-responsive" style="display: flex; gap: 20px; align-items: center; transition: transform 0.2s, box-shadow 0.2s;">
                <div class="icon" style="flex-shrink: 0; width: 70px; height: 70px; border-radius: 50%; background: var(--primary-light); display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 1.8rem; color: var(--primary-color);">
                    ${avatarContent}
                </div>
                <div style="flex-grow: 1;">
                    <h3 style="margin-bottom: 5px;">${doc.name}</h3>
                    <p style="margin-bottom: 5px; color: var(--text-dark);"><strong>Specialty:</strong> ${doc.specialty}</p>
                    <p style="margin-bottom: 10px; font-size: 0.9rem; color: #718096;"><i class="fa-solid fa-hospital" style="font-size: 0.8rem; margin-right: 5px;"></i>${doc.hospital}</p>
                    <div style="display: flex; gap: 10px;">
                        <a href="doctor-profile.html?id=${doc.id}" class="btn" style="padding: 6px 15px; font-size: 0.8rem; border: 1px solid var(--primary-color); color: var(--primary-color); background: white; text-align: center; border-radius: 6px; font-weight: 500; transition: all 0.2s;"
                           onmouseenter="this.style.background='var(--primary-color)'; this.style.color='white'"
                           onmouseleave="this.style.background='white'; this.style.color='var(--primary-color)'">View Profile</a>
                    </div>
                </div>
            </div>
        `;
    });
}

function setupSearch() {
    const searchInput = document.getElementById('doctor-search');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (!query) {
            renderDoctors(allDoctors);
            return;
        }
        
        const filtered = allDoctors.filter(doc => {
            return doc.name.toLowerCase().includes(query) ||
                   doc.specialty.toLowerCase().includes(query) ||
                   doc.hospital.toLowerCase().includes(query);
        });
        
        renderDoctors(filtered);
    });
}
