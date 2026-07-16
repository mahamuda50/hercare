// Initialize Supabase Client
const supabaseUrl = 'https://kgiqqxxulmyuvxnzkiwo.supabase.co';
const supabaseKey = 'sb_publishable_QGIFU3499QVrc_buPfnONQ_JiV-4RjJ';

let supabaseClient;

// Only initialize if keys are present (prevents console errors for now)
if (supabaseUrl !== 'YOUR_SUPABASE_URL_HERE' && window.supabase?.createClient) {
    supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
    window.supabaseClient = supabaseClient;
    console.log("Supabase initialized successfully");
} else {
    window.supabaseClient = null;
    console.warn("Supabase is not initialized. Services requiring database will run in fallback/offline mode.");
}

// UI Interactions
document.addEventListener('DOMContentLoaded', () => {
    console.log("Medicare website loaded.");

    // Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Change icon based on state
            const icon = mobileBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Dropdown toggle for mobile
    const dropdown = document.querySelector('.dropdown');
    const dropdownToggle = document.querySelector('.dropdown-toggle');
    if (dropdown && dropdownToggle) {
        dropdownToggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                dropdown.classList.toggle('active');
            }
        });
    }


});

// Load reusable public chat widget after Supabase is ready.
if (!window.location.pathname.includes('/admin') && !window.location.pathname.includes('/doctor/') && !window.location.pathname.endsWith('/login.html')) {
    const loadChatWidget = () => {
        const chatScript = document.createElement('script');
        chatScript.src = 'js/chat.js';
        chatScript.defer = true;
        document.body.appendChild(chatScript);
    };

    if (document.body) {
        loadChatWidget();
    } else {
        document.addEventListener('DOMContentLoaded', loadChatWidget);
    }
}
