document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('id');

    if (!doctorId) {
        showProfileError();
        return;
    }

    if (typeof supabaseClient !== 'undefined') {
        loadDoctorProfile(doctorId);
    } else {
        console.warn("Supabase is not initialized.");
        showProfileError();
    }

    async function loadDoctorProfile(id) {
        try {
            const { data: doc, error } = await supabaseClient
                .from('doctors')
                .select('*')
                .eq('id', id)
                .eq('visible', true)
                .maybeSingle();

            if (error) throw error;

            if (!doc) {
                showProfileError();
                return;
            }

            renderDoctorProfile(doc);
            loadRecommendations(doc.id, doc.specialty);

        } catch (err) {
            console.error("Error loading doctor profile:", err);
            showProfileError();
        }
    }

    function renderDoctorProfile(doc) {
        // Name, Specialty, Hospital, Contact
        document.getElementById('doc-name').textContent = doc.name;
        document.getElementById('doc-specialty').textContent = doc.specialty;
        document.getElementById('doc-hospital').textContent = doc.hospital;
        document.getElementById('doc-contact').textContent = doc.contact || doc.phone || 'Central Helpline: 16263';
        
        // Bio & Availability
        document.getElementById('doc-bio').textContent = doc.bio || `${doc.name} is a highly experienced specialist at ${doc.hospital}, dedicated to providing premium care in ${doc.specialty}. Connect with them for consultations, medical guidance, or inquiries.`;
        const availContainer = document.getElementById('doc-availability');
        try {
            const schedule = JSON.parse(doc.availability || '{}');
            let html = '<ul style="list-style:none; padding:0; margin:0;">';
            const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
            let hasSchedule = false;
            
            days.forEach(day => {
                const data = schedule[day];
                if (data) hasSchedule = true;
                const dayName = day.charAt(0).toUpperCase() + day.slice(1);
                if (data && data.active) {
                    html += `<li style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px solid rgba(192, 86, 33, 0.1);"><strong>${dayName}</strong> <span>${data.start} - ${data.end}</span></li>`;
                } else if (data) {
                    html += `<li style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px solid rgba(192, 86, 33, 0.1); color:#a0aec0;"><strong>${dayName}</strong> <span>Closed</span></li>`;
                }
            });
            html += '</ul>';
            
            if (hasSchedule) {
                availContainer.innerHTML = html;
            } else {
                throw new Error("Empty schedule");
            }
        } catch (e) {
            availContainer.textContent = doc.availability || 'Schedule details pending. Please contact for booking inquiries.';
        }
        
        // Avatar Image
        const avatarWrap = document.getElementById('doc-avatar');
        if (doc.image) {
            avatarWrap.innerHTML = `<img src="${doc.image}" alt="${doc.name}">`;
        } else {
            avatarWrap.innerHTML = `<i class="fa-solid fa-user-doctor"></i>`;
        }


    }

    async function loadRecommendations(currentId, specialty) {
        const container = document.getElementById('recommendations-container');
        if (!container) return;

        try {
            // Fetch up to 3 other visible doctors
            const { data, error } = await supabaseClient
                .from('doctors')
                .select('*')
                .eq('visible', true)
                .neq('id', currentId)
                .limit(3);

            if (error) throw error;

            container.innerHTML = '';
            
            if (!data || data.length === 0) {
                container.innerHTML = '<p style="color: var(--text-gray);">No other doctors available at the moment.</p>';
                return;
            }

            data.forEach(d => {
                const avatarContent = d.image 
                    ? `<img src="${d.image}" style="width: 100%; height: 100%; object-fit: cover;">` 
                    : `<i class="fa-solid fa-user-doctor" style="font-size: 2.5rem; color: var(--primary-color);"></i>`;

                container.innerHTML += `
                    <div class="service-card" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
                        <div>
                            <div style="width: 70px; height: 70px; border-radius: 50%; background: var(--primary-light); display: flex; align-items: center; justify-content: center; margin-bottom: 15px; overflow: hidden;">
                                ${avatarContent}
                            </div>
                            <h3 style="margin-bottom: 5px; font-size: 1.2rem;">${d.name}</h3>
                            <p style="margin-bottom: 5px; color: var(--text-dark); font-size: 0.9rem;"><strong>Specialty:</strong> ${d.specialty}</p>
                            <p style="margin-bottom: 15px; font-size: 0.85rem; color: var(--text-gray);">${d.hospital}</p>
                        </div>
                        <div style="display: flex; gap: 10px; margin-top: 10px;">
                            <a href="doctor-profile.html?id=${d.id}" class="btn" style="width: 100%; padding: 6px; font-size: 0.8rem; border: 1px solid var(--primary-color); color: var(--primary-color); background: white; text-align: center;">View Profile</a>
                        </div>
                    </div>
                `;
            });

        } catch (err) {
            console.error("Error loading recommendations:", err);
            container.innerHTML = '<p style="color: var(--text-gray);">Unable to load recommended doctors.</p>';
        }
    }

    function showProfileError() {
        document.getElementById('profile-content').style.display = 'none';
        document.getElementById('error-container').style.display = 'block';
    }
});
