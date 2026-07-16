// donors.js - Find Donors Portal controller

document.addEventListener('DOMContentLoaded', async () => {
    const donorsContainer = document.getElementById('donors-grid-container');
    const searchLocation = document.getElementById('search-location');
    const searchBloodGroup = document.getElementById('search-blood-group');
    const btnSearch = document.getElementById('btn-search');

    let allDonors = [];

    // Check if Supabase is initialized
    if (typeof supabaseClient === 'undefined') {
        renderError("Supabase client is not initialized. Please verify configuration.");
        return;
    }

    // Load Donors from Supabase
    async function fetchApprovedDonors() {
        try {
            const { data, error } = await supabaseClient
                .from('donors')
                .select('*')
                .eq('is_approved', true)
                .order('created_at', { ascending: false });

            if (error) throw error;

            allDonors = data || [];
            renderDonors(allDonors);
        } catch (error) {
            console.error('Error fetching donors:', error.message);
            renderError("Failed to load blood donors database. Please try again later.");
        }
    }

    // Render donors cards grid
    function renderDonors(donors) {
        if (!donorsContainer) return;

        if (donors.length === 0) {
            donorsContainer.innerHTML = `
                <div class="no-results">
                    <i class="fa-solid fa-user-slash" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 15px; opacity: 0.5;"></i>
                    <h3>No Donors Found</h3>
                    <p>We couldn't find any donors matching your criteria. Try searching for a different location or blood group.</p>
                </div>
            `;
            return;
        }

        donorsContainer.innerHTML = donors.map(donor => {
            const lastDonation = donor.last_donation_date 
                ? new Date(donor.last_donation_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
                : 'Never';

            const statusClass = donor.is_available ? 'status-available available' : 'status-unavailable';
            const statusText = donor.is_available ? '<i class="fa-solid fa-circle-check"></i> Available' : '<i class="fa-solid fa-circle-xmark"></i> Busy / Temp Unavailable';
            const callBtnClass = donor.is_available ? '' : 'disabled';

            return `
                <div class="donor-card">
                    <div>
                        <div class="donor-header">
                            <div>
                                <h3 class="donor-name">${escapeHTML(donor.name)}</h3>
                                <span class="status-badge ${statusClass}">${statusText}</span>
                            </div>
                            <span class="blood-badge">${escapeHTML(donor.blood_group)}</span>
                        </div>
                        <ul class="donor-details">
                            <li><i class="fa-solid fa-venus-mars"></i> <strong>Gender:</strong> ${escapeHTML(donor.gender)}</li>
                            <li><i class="fa-solid fa-child"></i> <strong>Age:</strong> ${donor.age} years</li>
                            <li><i class="fa-solid fa-location-dot"></i> <strong>Location:</strong> ${escapeHTML(donor.address)}</li>
                            <li><i class="fa-solid fa-calendar-check"></i> <strong>Last Donation:</strong> ${lastDonation}</li>
                        </ul>
                    </div>
                    <div class="donor-footer">
                        <span style="font-size: 0.85rem; color: var(--text-gray);"><i class="fa-solid fa-phone"></i> Contact Info</span>
                        <a href="tel:${donor.phone}" class="call-btn ${callBtnClass}">
                            <i class="fa-solid fa-phone"></i> Call Donor
                        </a>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Filter donors locally for fast UX
    function filterDonors() {
        const query = (searchLocation.value || '').trim().toLowerCase();
        const bloodFilter = searchBloodGroup.value;

        const filtered = allDonors.filter(donor => {
            const matchesQuery = !query || 
                donor.name.toLowerCase().includes(query) || 
                donor.address.toLowerCase().includes(query);
            
            const matchesBlood = bloodFilter === 'All' || donor.blood_group === bloodFilter;

            return matchesQuery && matchesBlood;
        });

        renderDonors(filtered);
    }

    // Helper to escape HTML tags to prevent XSS
    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Render error state inside container
    function renderError(message) {
        if (!donorsContainer) return;
        donorsContainer.innerHTML = `
            <div class="no-results" style="border-left: 4px solid var(--primary-color);">
                <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 15px;"></i>
                <h3>Database Connection Issue</h3>
                <p>${escapeHTML(message)}</p>
            </div>
        `;
    }

    // Attach filters
    if (btnSearch) {
        btnSearch.addEventListener('click', filterDonors);
    }
    if (searchLocation) {
        searchLocation.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') filterDonors();
        });
    }
    if (searchBloodGroup) {
        searchBloodGroup.addEventListener('change', filterDonors);
    }

    // Load initially
    await fetchApprovedDonors();
});
