// donor-registration.js - Donor signup controller

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-donor-register');
    const successScreen = document.getElementById('success-screen');
    const btnSubmit = document.getElementById('btn-donor-submit');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Check if Supabase client is available
        if (typeof supabaseClient === 'undefined') {
            alert("Supabase is not initialized. Please verify your configuration.");
            return;
        }

        // Validate values
        const name = document.getElementById('donor-name').value.trim();
        const age = parseInt(document.getElementById('donor-age').value);
        const gender = document.getElementById('donor-gender').value;
        const bloodGroup = document.getElementById('donor-blood-group').value;
        const phone = document.getElementById('donor-phone').value.trim();
        const address = document.getElementById('donor-address').value.trim();
        const lastDonationVal = document.getElementById('donor-last-date').value;

        if (age < 18 || age > 65) {
            alert("Donor age must be between 18 and 65 years.");
            return;
        }

        // Disable submit button and show loading text
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

        try {
            const donorData = {
                name,
                age,
                gender,
                blood_group: bloodGroup,
                phone,
                address,
                last_donation_date: lastDonationVal ? lastDonationVal : null,
                is_available: true,
                is_approved: false // Administrator review required
            };

            const { error } = await supabaseClient
                .from('donors')
                .insert([donorData]);

            if (error) throw error;

            // Hide form and show success screen
            form.style.display = 'none';
            if (successScreen) {
                successScreen.style.display = 'block';
            }
        } catch (error) {
            console.error('Registration failed:', error.message);
            alert("Error submitting registration: " + error.message);
            
            // Restore submit button
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '<i class="fa-solid fa-user-plus"></i> Submit Registration';
        }
    });
});
