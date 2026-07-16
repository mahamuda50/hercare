document.addEventListener('DOMContentLoaded', async () => {
    // Initial Load of Stories from Supabase
    if (typeof supabaseClient !== 'undefined') {
        loadStories();
        loadMotivationalVideo();
    } else {
        console.warn("Supabase client not loaded. Displaying static mockup stories.");
        displayStaticStories();
    }
});

async function loadStories() {
    const container = document.getElementById('stories-grid-container');
    if (!container) return;

    try {
        const { data, error } = await supabaseClient
            .from('stories')
            .select('*')
            .eq('status', 'approved')
            .order('created_at', { ascending: false });

        if (error) throw error;

        container.innerHTML = '';

        if (data && data.length > 0) {
            data.forEach(story => {
                container.innerHTML += `
                    <div class="story-card">
                        <i class="fa-solid fa-quote-left quote-icon"></i>
                        <p class="story-content">"${escapeHtml(story.content)}"</p>
                        <div class="story-meta">
                            <h4>— ${escapeHtml(story.author_name)}</h4>
                            <span>${escapeHtml(story.condition)}</span>
                        </div>
                    </div>
                `;
            });
        } else {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-gray);">
                    <p>No stories available at the moment. Check back later!</p>
                </div>
            `;
        }
    } catch (err) {
        console.error("Error loading stories:", err);
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-gray);">
                <p>Failed to load stories. Please try again later.</p>
            </div>
        `;
    }
}

// Fallback display if Supabase is unavailable or table is empty
function displayStaticStories() {
    const container = document.getElementById('stories-grid-container');
    if (!container) return;

    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-gray);">
            <p>Database connection unavailable. Please check your configuration.</p>
        </div>
    `;
}

// Simple HTML escaping helper to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function loadMotivationalVideo() {
    let videoUrl = 'https://www.youtube.com/watch?v=kYJv-Yn4eYc';
    let title = 'Hope and Healing Journey';
    let description = 'Real recovery stories show that you are not alone in your journey. Modern treatments and early detections are changing lives every day.';

    try {
        const { data, error } = await supabaseClient
            .from('video_settings')
            .select('*')
            .eq('id', 1)
            .maybeSingle();

        if (error) {
            console.warn("Could not load video settings from database, using defaults:", error.message);
        } else if (data) {
            if (data.youtube_url) videoUrl = data.youtube_url;
            if (data.title) title = data.title;
            if (data.description) description = data.description;
        }
    } catch (err) {
        console.error("Error fetching motivational video settings:", err);
    }

    // Always update DOM
    const container = document.getElementById('video-player-container');
    const placeholder = document.getElementById('video-placeholder');
    const titleDisplay = document.getElementById('video-title-display');
    const descDisplay = document.getElementById('video-description');

    if (titleDisplay) titleDisplay.textContent = title;
    if (descDisplay) descDisplay.textContent = description;

    if (videoUrl) {
        const videoId = getYouTubeId(videoUrl);
        if (videoId && placeholder) {
            // Set the high-quality YouTube thumbnail as the background
            placeholder.style.backgroundImage = `url('https://img.youtube.com/vi/${videoId}/hqdefault.jpg')`;

            // Bind click handler
            placeholder.onclick = () => {
                if (window.location.protocol === 'file:') {
                    // Running under file:/// protocol - open in new tab to bypass browser local restrictions
                    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
                } else {
                    // Running under http/https - dynamically inject the iframe and autoplay inside the page
                    if (container) {
                        container.innerHTML = `
                            <iframe 
                                src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1" 
                                title="Motivational Video Player" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                allowfullscreen>
                            </iframe>
                        `;
                    }
                }
            };

            // If running locally as a file, display a helpful notice explaining the browser sandbox
            if (window.location.protocol === 'file:') {
                const noteDisplay = document.querySelector('.autoplay-note');
                if (noteDisplay) {
                    noteDisplay.style.color = '#c2410c';
                    noteDisplay.style.background = '#fff7ed';
                    noteDisplay.style.border = '1px solid #ffedd5';
                    noteDisplay.style.padding = '10px 14px';
                    noteDisplay.style.borderRadius = '8px';
                    noteDisplay.style.marginTop = '15px';
                    noteDisplay.innerHTML = `
                        <i class="fa-solid fa-triangle-exclamation" style="color: #ea580c; margin-right: 6px;"></i>
                        <span><strong>Local File Mode:</strong> Clicking play opens YouTube in a new tab (browsers block inline player scripts on local files). Once pushed to GitHub, it will play directly inside the website!</span>
                    `;
                }
            }
        }
    }
}

function getYouTubeId(url) {
    if (!url) return '';
    if (url.length === 11 && !url.includes('/') && !url.includes('.')) {
        return url;
    }
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : url;
}

