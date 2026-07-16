document.addEventListener('DOMContentLoaded', async () => {
    // Extract ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    
    if (!articleId) {
        showError();
        return;
    }
    
    if (typeof supabaseClient !== 'undefined') {
        loadArticle(articleId);
    }
});

async function loadArticle(id) {
    const { data, error } = await supabaseClient
        .from('articles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
    if (error || !data) {
        console.error("Error loading article:", error);
        showError();
        return;
    }
    
    renderArticle(data);
}

function renderArticle(art) {
    document.getElementById('article-title').textContent = art.title;
    
    // Format date
    const dateObj = new Date(art.created_at);
    const dateStr = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    document.getElementById('article-meta-header').innerHTML = `
        <span><i class="fa-regular fa-folder-open"></i> ${art.category || 'Awareness'}</span>
        <span><i class="fa-regular fa-calendar-days"></i> ${dateStr}</span>
    `;
    
    // Process content: convert newlines to paragraphs
    const paragraphs = art.content.split('\n').filter(p => p.trim() !== '');
    let htmlContent = '';
    
    paragraphs.forEach(p => {
        htmlContent += `<p>${p}</p>`;
    });
    
    document.getElementById('article-body').innerHTML = htmlContent;
}

function showError() {
    document.getElementById('article-content-container').style.display = 'none';
    document.getElementById('article-header').style.display = 'none';
    document.getElementById('error-container').style.display = 'block';
}
