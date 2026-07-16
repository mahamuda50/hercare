// donation-request.js - Blood request submission controller

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-blood-request');
    const successScreen = document.getElementById('success-screen');
    const btnSubmit = document.getElementById('btn-request-submit');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Check if Supabase client is available
        if (typeof supabaseClient === 'undefined') {
            alert("Supabase is not initialized. Please verify configuration.");
            return;
        }

        const fullName = document.getElementById('req-name').value.trim();
        const mobileNumber = document.getElementById('req-phone').value.trim();
        const description = document.getElementById('req-desc').value.trim();

        // Disable submit button and show loading text
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

        try {
            const requestData = {
                full_name: fullName,
                mobile_number: mobileNumber,
                description: description,
                is_approved: false // Administrator review required
            };

            const { error } = await supabaseClient
                .from('donation_requests')
                .insert([requestData]);

            if (error) throw error;

            // Hide form and show success screen
            form.style.display = 'none';
            if (successScreen) {
                successScreen.style.display = 'block';
            }
        } catch (error) {
            console.error('Request submission failed:', error.message);
            alert("Error submitting request: " + error.message);
            
            // Restore submit button
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Request';
        }
    });
});
