document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient !== 'undefined') {
        loadArticles();
        loadStories();
    }
});

async function loadArticles() {
    const { data, error } = await supabaseClient.from('articles').select('*').limit(3);
    const container = document.querySelector('.services-grid');
    
    if (error) {
        console.error("Error loading articles:", error);
        alert("Error loading articles on home page: " + error.message);
        return;
    }
    
    if (data.length > 0) {
        container.innerHTML = ''; // clear mock data
        data.forEach(art => {
            container.innerHTML += `
                <div class="service-card">
                    <div class="icon"><i class="${art.icon || 'fa-solid fa-file-medical'}"></i></div>
                    <h3>${art.title}</h3>
                    <p>${art.content.substring(0, 100)}...</p>
                    <a href="article.html?id=${art.id}" class="read-more">Read Article <i class="fa-solid fa-arrow-right"></i></a>
                </div>
            `;
        });
    }
}

async function loadStories() {
    let uniqueStories = [];
    
    // Static fallback stories in order
    const staticStories = [
        {
            author_name: "Ayesha Begum",
            condition: "Fibroid Survivor",
            content: "I ignored my heavy periods for years due to embarrassment. Finding the right doctor through this platform saved my life. Early detection is key!"
        },
        {
            author_name: "Nusrat Jahan",
            condition: "Endometriosis Warrior",
            content: "The health tips and diet changes recommended here helped me manage my endometriosis pain significantly. I feel so much more confident now."
        },
        {
            author_name: "Farhana Akter",
            condition: "Ovarian Cyst Recovery",
            content: "After months of pelvic discomfort, I read the symptoms list here and went for a check-up. The cyst was removed laparoscopically and I recovered fully within a month!"
        },
        {
            author_name: "Sadia Islam",
            condition: "Adenomyosis Fighter",
            content: "I suffered from debilitating pelvic pain and heavy bleeding for over five years, being told it was just normal period pain. After discovering the awareness guides here and visiting the recommended specialist, I was diagnosed with adenomyosis. With the right treatment and lifestyle modifications, I have my life back!"
        }
    ];

    try {
        const { data, error } = await supabaseClient.from('stories').select('*').eq('status', 'approved').limit(10);
        if (error) throw error;

        if (data && data.length > 0) {
            const seen = new Set();
            data.forEach(story => {
                const key = story.content.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueStories.push(story);
                }
            });
        }
    } catch (err) {
        console.error("Error loading stories, using static fallbacks:", err);
    }

    // Supplement with static stories if we have fewer than 3 unique stories
    const seenKeys = new Set(uniqueStories.map(s => s.content.trim().toLowerCase().replace(/[^a-z0-9]/g, '')));
    for (const staticStory of staticStories) {
        if (uniqueStories.length >= 3) break;
        const key = staticStory.content.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueStories.push(staticStory);
        }
    }

    // Render exactly up to 3 stories
    const container = document.querySelector('#stories .process-grid');
    if (container && uniqueStories.length > 0) {
        container.innerHTML = '';
        uniqueStories.slice(0, 3).forEach(story => {
            container.innerHTML += `
                <div class="process-card" style="text-align: left; background: var(--bg-light); padding: 30px; border-radius: 15px;">
                    <i class="fa-solid fa-quote-left" style="font-size: 2rem; color: var(--primary-color); margin-bottom: 15px;"></i>
                    <p style="font-style: italic; margin-bottom: 20px;">"${story.content}"</p>
                    <h4 style="color: var(--text-dark);">— ${story.author_name}</h4>
                    <span style="font-size: 0.8rem; color: var(--text-gray);">${story.condition}</span>
                </div>
            `;
        });
    }
}
