let allHospitals = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient !== 'undefined') {
        await fetchHospitals();
        setupSearch();
    }
});

async function fetchHospitals() {
    const { data, error } = await supabaseClient.from('hospitals').select('*').eq('visible', true);
    
    if (error) {
        console.error("Error loading hospitals:", error);
        const list = document.getElementById('hospital-list');
        if (list) list.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: red;">Failed to load hospitals.</p>';
        return;
    }
    
    allHospitals = data || [];
    renderHospitals(allHospitals);
}

function renderHospitals(hospitals) {
    const list = document.getElementById('hospital-list');
    if (!list) return;
    
    list.innerHTML = '';
    if (hospitals.length === 0) {
        list.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666; padding: 40px;">No hospitals found matching your criteria.</p>';
        return;
    }
    
    hospitals.forEach(hosp => {
        const avatarContent = hosp.image 
            ? `<img src="${hosp.image}" class="hospital-card-img" alt="${hosp.name}">` 
            : `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; color: #319795;">
                 <i class="fa-solid fa-hospital-user" style="font-size: 3rem;"></i>
                 <span style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; opacity: 0.75; letter-spacing: 0.5px;">No Photo</span>
               </div>`;
        const hotlineNum = hosp.hotline || '16263';
        list.innerHTML += `
            <div class="hospital-card">
                <div class="hospital-card-img-wrapper">
                    ${avatarContent}
                </div>
                <div class="hospital-card-content">
                    <h3 class="hospital-card-title">${hosp.name}</h3>
                    <div class="hospital-card-location">
                        <i class="fa-solid fa-location-dot" style="color: #319795;"></i>
                        <span>${hosp.location}</span>
                    </div>
                    <p class="hospital-card-details">${hosp.details || 'General & Maternity Services'}</p>
                    <a href="tel:${hotlineNum}" class="hospital-card-hotline">
                        <i class="fa-solid fa-phone"></i> Hotline: ${hotlineNum}
                    </a>
                </div>
            </div>
        `;
    });
}

function setupSearch() {
    const searchInput = document.getElementById('hospital-search');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (!query) {
            renderHospitals(allHospitals);
            return;
        }
        
        const filtered = allHospitals.filter(hosp => {
            return hosp.name.toLowerCase().includes(query) ||
                   hosp.location.toLowerCase().includes(query) ||
                   (hosp.details && hosp.details.toLowerCase().includes(query));
        });
        
        renderHospitals(filtered);
    });
}
