// Doctor Portal Logic - js/doctor.js

// Hide page while authenticating to prevent flashing
document.documentElement.style.display = 'none';

let currentDoctor = null;

// Global functions for view routing & tab switching
window.showView = function(viewId) {
    document.querySelectorAll('.admin-view').forEach(v => v.style.display = 'none');
    document.getElementById('view-' + viewId).style.display = 'block';
    
    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
    const menuLi = document.getElementById('menu-' + viewId);
    if (menuLi) {
        menuLi.classList.add('active');
    }
};

window.switchTab = function(tabId) {
    document.querySelectorAll('.tab-pane').forEach(t => t.style.display = 'none');
    document.getElementById('tab-' + tabId).style.display = 'block';
    
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    // Find button based on onclick attribute or text
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
        if (btn.getAttribute('onclick').includes(tabId)) {
            btn.classList.add('active');
        }
    });
};

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient === 'undefined') {
        alert("Supabase Client not found.");
        return;
    }

    // 1. Authenticate Doctor
    const { data: sessionData, error: sessionErr } = await supabaseClient.auth.getSession();
    const session = sessionData?.session;

    if (!session || sessionErr) {
        window.location.replace('../login.html');
        return;
    }

    // Verify role is 'doctor'
    const { data: profile, error: profileErr } = await supabaseClient
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle();

    if (profileErr || !profile || profile.role !== 'doctor') {
        const errMsg = profileErr ? profileErr.message : "You do not have doctor portal permissions.";
        
        document.documentElement.style.display = '';
        document.body.innerHTML = `
            <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background-color: #fce4ec; font-family: 'Outfit', sans-serif;">
                <div style="background: white; padding: 50px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; max-width: 400px; width: 90%;">
                    <i class="fa-solid fa-lock" style="font-size: 4rem; color: #e83e8c; margin-bottom: 20px;"></i>
                    <h2 style="color: #343a40; margin-bottom: 10px; font-size: 1.8rem;">Access Denied</h2>
                    <p style="color: #6c757d; margin-bottom: 30px; line-height: 1.5;">${errMsg}</p>
                    <button id="btn-return-home" style="background-color: #e83e8c; color: white; border: none; padding: 12px 25px; border-radius: 8px; font-size: 1rem; cursor: pointer; width: 100%; font-weight: 500;">Return to Home</button>
                </div>
            </div>
        `;
        
        document.getElementById('btn-return-home').onclick = async () => {
            await supabaseClient.auth.signOut();
            window.location.replace('../index.html');
        };
        await supabaseClient.auth.signOut();
        return;
    }

    // Load Doctor Profile Row
    let docRecord = null;
    let docErr = null;

    try {
        const { data, error } = await supabaseClient
            .from('doctors')
            .select('*')
            .eq('auth_id', session.user.id)
            .maybeSingle();
            
        docRecord = data;
        docErr = error;
    } catch (e) {
        docErr = e;
    }

    // Fallback: If not found by auth_id, check if there is a doctor with matching login_email
    if (!docRecord && session.user.email) {
        try {
            const { data: emailDoc, error: emailDocErr } = await supabaseClient
                .from('doctors')
                .select('*')
                .eq('login_email', session.user.email)
                .maybeSingle();

            if (!emailDocErr && emailDoc) {
                // Link the auth_id now
                const { error: updateErr } = await supabaseClient
                    .from('doctors')
                    .update({ auth_id: session.user.id })
                    .eq('id', emailDoc.id);

                if (!updateErr) {
                    docRecord = { ...emailDoc, auth_id: session.user.id };
                    console.log("Successfully linked doctor auth_id on the fly via doctor portal.");
                } else {
                    console.error("Failed to update auth_id link for doctor:", updateErr);
                }
            }
        } catch (fallbackErr) {
            console.error("Doctor fallback lookup failed:", fallbackErr);
        }
    }

    if (docErr || !docRecord) {
        alert("Failed to find linked Doctor record. Please contact administrator.");
        await supabaseClient.auth.signOut();
        window.location.replace('../login.html');
        return;
    }

    currentDoctor = docRecord;

    // Show authenticated doctor page content
    document.documentElement.style.display = '';

    // Initialize Header & Form settings fields
    document.getElementById('header-doctor-name').textContent = `${currentDoctor.name} | Doctor Portal`;
    fillSettingsForm();

    // 2. Setup Logout Button
    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'top-btn';
    logoutBtn.innerHTML = '<i class="fa-solid fa-sign-out-alt"></i> Logout';
    logoutBtn.onclick = async () => {
        await supabaseClient.auth.signOut();
        window.location.replace('../login.html');
    };
    document.getElementById('topbar-actions').appendChild(logoutBtn);

    // 3. Setup Sidebar Mobile toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-open');
        });
    }

    // Close sidebar on link click (mobile)
    document.querySelectorAll('.sidebar-menu li a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('sidebar-open');
            }
        });
    });

    // Handle Schedule Builder Toggles
    document.querySelectorAll('.schedule-row').forEach(row => {
        const toggle = row.querySelector('.day-toggle');
        const startInput = row.querySelector('.time-start');
        const endInput = row.querySelector('.time-end');
        const closedText = row.querySelector('.closed-text');
        const inputGroup = row.querySelector('.time-input-group');

        toggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                startInput.disabled = false;
                endInput.disabled = false;
                closedText.style.display = 'none';
                inputGroup.style.display = 'flex';
            } else {
                startInput.disabled = true;
                endInput.disabled = true;
                closedText.style.display = 'block';
                inputGroup.style.display = 'none';
            }
        });
    });



    // 5. Handle Settings Form submit
    const settingsForm = document.getElementById('form-doctor-profile');
    if (settingsForm) {
        settingsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('btn-save-profile');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

            const scheduleData = {};
            document.querySelectorAll('.schedule-row').forEach(row => {
                const day = row.getAttribute('data-day');
                const isActive = row.querySelector('.day-toggle').checked;
                const start = row.querySelector('.time-start').value;
                const end = row.querySelector('.time-end').value;
                scheduleData[day] = { active: isActive, start, end };
            });

            const updatedData = {
                name: document.getElementById('setting-doc-name').value.trim(),
                specialty: document.getElementById('setting-doc-specialty').value.trim(),
                hospital: document.getElementById('setting-doc-hospital').value.trim(),
                contact: document.getElementById('setting-doc-contact').value.trim(),
                availability: JSON.stringify(scheduleData),
                image: document.getElementById('setting-doc-image').value.trim() || null,
                bio: document.getElementById('setting-doc-bio').value.trim() || null
            };

            try {
                const { error } = await supabaseClient
                    .from('doctors')
                    .update(updatedData)
                    .eq('id', currentDoctor.id);

                if (error) throw error;

                currentDoctor = { ...currentDoctor, ...updatedData };
                document.getElementById('header-doctor-name').textContent = `${currentDoctor.name} | Doctor Portal`;
                alert("Profile settings saved successfully!");

            } catch (err) {
                console.error("Error updating profile settings:", err);
                alert("Failed to save profile: " + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Profile Settings';
            }
        });
    }
});

function fillSettingsForm() {
    if (!currentDoctor) return;
    document.getElementById('setting-doc-name').value = currentDoctor.name || '';
    document.getElementById('setting-doc-specialty').value = currentDoctor.specialty || '';
    document.getElementById('setting-doc-hospital').value = currentDoctor.hospital || '';
    document.getElementById('setting-doc-contact').value = currentDoctor.contact || '';
    document.getElementById('setting-doc-image').value = currentDoctor.image || '';
    document.getElementById('setting-doc-bio').value = currentDoctor.bio || '';

    try {
        const schedule = JSON.parse(currentDoctor.availability || '{}');
        document.querySelectorAll('.schedule-row').forEach(row => {
            const day = row.getAttribute('data-day');
            const data = schedule[day];
            const toggle = row.querySelector('.day-toggle');
            const startInput = row.querySelector('.time-start');
            const endInput = row.querySelector('.time-end');
            const closedText = row.querySelector('.closed-text');
            const inputGroup = row.querySelector('.time-input-group');

            if (data && data.active) {
                toggle.checked = true;
                startInput.value = data.start || '09:00';
                endInput.value = data.end || '17:00';
                startInput.disabled = false;
                endInput.disabled = false;
                closedText.style.display = 'none';
                inputGroup.style.display = 'flex';
            } else {
                toggle.checked = false;
                startInput.disabled = true;
                endInput.disabled = true;
                closedText.style.display = 'block';
                inputGroup.style.display = 'none';
            }
        });
    } catch(e) {
        // Fallback for old simple string data or empty
        document.querySelectorAll('.schedule-row').forEach(row => {
            const toggle = row.querySelector('.day-toggle');
            const startInput = row.querySelector('.time-start');
            const endInput = row.querySelector('.time-end');
            const closedText = row.querySelector('.closed-text');
            const inputGroup = row.querySelector('.time-input-group');
            
            toggle.checked = false;
            startInput.disabled = true;
            endInput.disabled = true;
            closedText.style.display = 'block';
            inputGroup.style.display = 'none';
        });
    }
}


