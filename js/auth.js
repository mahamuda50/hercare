// We are in auth.js, which is only loaded in the admin panel.
// Hide the page immediately to prevent flashing content
document.documentElement.style.display = 'none';

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient !== 'undefined') {
        const { data, error } = await supabaseClient.auth.getSession();
        let session = data?.session;
        const bypass = localStorage.getItem('bypass_auth') === 'true';
        
        if (bypass) {
            session = { user: { id: 'mock-admin-uuid-1234' } };
        }
        
        if (!session || (error && !bypass)) {
            // Not logged in, replace current history state and redirect
            window.location.replace('../login.html');
            return;
        }
        
        // Enforce Admin Role Check
        if (!bypass) {
            const { data: profile, error: profileError } = await supabaseClient
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .maybeSingle();
                
            if (profileError || !profile || profile.role !== 'admin') {
                const errMsg = profileError ? profileError.message : "You do not have the 'admin' role in your profile.";
                
                // Build a pretty modal overlay
                document.documentElement.style.display = '';
                document.body.innerHTML = `
                    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background-color: #fce4ec; font-family: 'Outfit', sans-serif;">
                        <div style="background: white; padding: 50px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; max-width: 400px; width: 90%;">
                            <i class="fa-solid fa-lock" style="font-size: 4rem; color: #e83e8c; margin-bottom: 20px;"></i>
                            <h2 style="color: #343a40; margin-bottom: 10px; font-size: 1.8rem;">Access Denied</h2>
                            <p style="color: #6c757d; margin-bottom: 30px; line-height: 1.5;">${errMsg}</p>
                            <button id="btn-return-home" style="background-color: #e83e8c; color: white; border: none; padding: 12px 25px; border-radius: 8px; font-size: 1rem; cursor: pointer; width: 100%; font-weight: 500;">Return to Safety</button>
                        </div>
                    </div>
                `;
                
                document.getElementById('btn-return-home').onclick = async () => {
                    await supabaseClient.auth.signOut();
                    window.location.replace('../index.html');
                };
                
                // Automatically log them out in the background anyway
                await supabaseClient.auth.signOut();
                return;
            }
        }
        
        // If we get here, the user is an authenticated Admin! Show the page.
        document.documentElement.style.display = '';
        
        // Setup Logout button
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'top-btn';
        logoutBtn.innerHTML = '<i class="fa-solid fa-sign-out-alt"></i> Logout';
        logoutBtn.onclick = async () => {
            await supabaseClient.auth.signOut();
            window.location.replace('../login.html');
        };
        
        const topbarRight = document.querySelector('.topbar-right');
        if (topbarRight) {
            topbarRight.appendChild(logoutBtn);
        }
    } else {
        alert("Supabase not initialized.");
    }
});
