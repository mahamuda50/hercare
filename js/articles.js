document.addEventListener('DOMContentLoaded', async () => {
    if (typeof supabaseClient !== 'undefined') {
        loadAllArticles();
        
        // Setup filter listeners
        const searchInput = document.getElementById('search-input');
        const catFilter = document.getElementById('category-filter');
        
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                filterArticles(searchInput.value, catFilter.value);
            });
        }
        
        if (catFilter) {
            catFilter.addEventListener('change', () => {
                filterArticles(searchInput.value, catFilter.value);
            });
        }
    }
});

let allArticles = [];

async function loadAllArticles() {
    const container = document.getElementById('articles-container');
    
    const { data, error } = await supabaseClient
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false });
        
    if (error) {
        console.error("Error loading articles:", error);
        container.innerHTML = `<p style="text-align: center; width: 100%; color: red;">Failed to load articles.</p>`;
        return;
    }
    
    allArticles = data;
    renderArticles(allArticles);
}

function renderArticles(articles) {
    const container = document.getElementById('articles-container');
    container.innerHTML = '';
    
    if (articles.length === 0) {
        container.innerHTML = `<p style="text-align: center; width: 100%; color: var(--text-gray);">No articles found matching your criteria.</p>`;
        return;
    }
    
    articles.forEach(art => {
        // We handle simple paragraph splitting by looking for newlines
        const snippet = art.content.substring(0, 120) + '...';
        
        container.innerHTML += `
            <div class="service-card">
                <div class="icon" style="margin-bottom: 15px;"><i class="${art.icon || 'fa-solid fa-file-medical'}"></i></div>
                <span style="font-size: 0.8rem; color: var(--secondary-color); font-weight: 600; text-transform: uppercase;">${art.category || 'Awareness'}</span>
                <h3 style="margin-top: 5px;">${art.title}</h3>
                <p>${snippet}</p>
                <a href="article.html?id=${art.id}" class="read-more">Read Full Article <i class="fa-solid fa-arrow-right"></i></a>
            </div>
        `;
    });
}

function filterArticles(searchQuery, category) {
    let filtered = allArticles;
    
    if (searchQuery && searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(art => 
            art.title.toLowerCase().includes(query) || 
            art.content.toLowerCase().includes(query)
        );
    }
    
    if (category && category !== 'All') {
        filtered = filtered.filter(art => art.category === category);
    }
    
    renderArticles(filtered);
}
