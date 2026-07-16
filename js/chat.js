(function () {
    if (window.location.pathname.includes('/admin') || window.location.pathname.endsWith('/login.html')) {
        return;
    }

    function escapeHTML(value) {
        return String(value || '').replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag]));
    }

    function addMessage(list, role, content) {
        const item = document.createElement('div');
        item.className = `ai-chat-message ${role === 'user' ? 'is-user' : 'is-assistant'}`;
        
        if (role === 'user') {
            item.innerHTML = `<p>${escapeHTML(content)}</p>`;
        } else {
            // For assistant responses, format newlines as <br>, **bold** as <strong>, and [Text](Link) as anchor tags
            let formattedContent = escapeHTML(content)
                .replace(/\n/g, '<br>')
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="chat-link" style="color: var(--secondary-color); font-weight: 600; text-decoration: underline;">$1</a>');
            item.innerHTML = `<p>${formattedContent}</p>`;
        }
        
        list.appendChild(item);
        list.scrollTop = list.scrollHeight;
    }

    const faqDatabase = [
        {
            keywords: ['blood', 'donor', 'donate', 'donation', 'request', 'group', 'o+', 'a+', 'b+', 'ab+', 'o-', 'a-', 'b-', 'ab-'],
            response: `🩸 **Blood Donation Services:**\n\n• **Register as Donor:** Sign up on our [Donor Registration](donor-registration.html) page.\n• **Find Donors:** Search active donors on our [Find Donors](donors.html) page.\n• **Request Blood:** If you need blood urgently, post a request on our [Request Blood](donation-request.html) page.`
        },
        {
            keywords: ['doctor', 'doctors', 'specialist', 'gynecologist', 'gynaecologist', 'appointment', 'visit', 'physician', 'clinician'],
            response: `👩‍⚕️ **Doctors & Specialists:**\n\n• Search verified specialists, view details and check their schedules in our [Doctors Directory](doctors.html).\n• You can click on any doctor to view their profile and book inquiries.`
        },
        {
            keywords: ['hospital', 'hospitals', 'clinic', 'hotline', 'phone', 'call', 'contact', 'emergency', 'ambulance'],
            response: `🏥 **Hospitals & Hotlines:**\n\n• For contact details and location, check our [Hospitals Page](hospitals.html).\n• 📞 **Emergency:** National Hotline: **999** | Ambulance: **16263**.\n• You can call any hospital hotline directly by clicking their phone link.`
        },
        {
            keywords: ['uterine', 'pain', 'fibroid', 'adenomyosis', 'cramp', 'symptom', 'period', 'bleeding', 'cyst', 'cysts', 'health', 'awareness'],
            response: `🎗️ **Uterine Health & Awareness:**\n\n• Learn more about conditions like fibroids, adenomyosis, cysts, and symptoms on our [Awareness Hub](articles.html).\n• Read stories from recovery warriors on our [Success Stories](success-stories.html) page.\n\n*Note: Information is for guidance only. Always consult a gynecologist for diagnoses.*`
        },
        {
            keywords: ['about', 'website', 'her care', 'hercare', 'app', 'system', 'mission', 'what is'],
            response: `🌐 **About Her care:**\n\nHer care is a platform built to empower women's uterine health and streamline blood donation matching. We provide verified doctor directories, hospital contacts, interactive health tips, and peer-to-peer blood donation.`
        },
        {
            keywords: ['hi', 'hello', 'hey', 'greetings', 'start', 'help', 'welcome'],
            response: `Hello there! 👋 I am your Her care Assistant. How can I help you today?\n\nChoose one of the quick topics below or ask about **blood donation**, **doctors**, **hospitals**, or **uterine health**!`
        }
    ];

    function getBotResponse(userQuery) {
        const query = userQuery.toLowerCase().trim();
        for (const item of faqDatabase) {
            if (item.keywords.some(kw => query.includes(kw))) {
                return item.response;
            }
        }
        return `I'm here to help with general questions! Try asking about:\n\n• 🩸 **Blood Donation** (registration & search)\n• 👩‍⚕️ **Doctors** (directory & specialist list)\n• 🏥 **Hospitals** (emergency hotlines)\n• 🎗️ **Uterine Health** (fibroids, cysts & awareness)\n\nOr click one of the quick buttons below!`;
    }

    function initChat() {
        if (document.querySelector('.ai-chat')) return;

        const root = document.createElement('div');
        root.className = 'ai-chat';
        root.innerHTML = `
            <button class="ai-chat-toggle" type="button" aria-label="Open AI assistance chat">
                <i class="fa-solid fa-comments"></i>
            </button>
            <section class="ai-chat-panel" aria-label="AI assistance chat">
                <header class="ai-chat-header">
                    <div>
                        <strong>AI Assistance</strong>
                        <span>General guidance only</span>
                    </div>
                    <button class="ai-chat-close" type="button" aria-label="Close chat">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </header>
                <div class="ai-chat-messages"></div>
                <div class="ai-chat-suggestions">
                    <button type="button" class="chat-chip" data-topic="blood">🩸 Blood Info</button>
                    <button type="button" class="chat-chip" data-topic="doctor">👩‍⚕️ Doctors</button>
                    <button type="button" class="chat-chip" data-topic="hospital">🏥 Hotlines</button>
                    <button type="button" class="chat-chip" data-topic="uterine">🎗️ Health Info</button>
                </div>
                <form class="ai-chat-form">
                    <input type="text" placeholder="Ask a question..." aria-label="Ask AI assistance" required>
                    <button type="submit" aria-label="Send message">
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </form>
            </section>
        `;

        document.body.appendChild(root);

        const toggle = root.querySelector('.ai-chat-toggle');
        const close = root.querySelector('.ai-chat-close');
        const panel = root.querySelector('.ai-chat-panel');
        const messagesEl = root.querySelector('.ai-chat-messages');
        const form = root.querySelector('.ai-chat-form');
        const input = form.querySelector('input');
        const sendBtn = form.querySelector('button');

        // Initial welcome message
        addMessage(messagesEl, 'assistant', 'Hello! Welcome to Her care support. I can assist you with blood donation, doctors directory, emergency hotlines, and general uterine health guidelines. Feel free to ask a question!');

        toggle.addEventListener('click', () => {
            panel.classList.toggle('is-open');
            if (panel.classList.contains('is-open')) input.focus();
        });

        close.addEventListener('click', () => {
            panel.classList.remove('is-open');
        });

        async function handleQuery(queryText) {
            if (!queryText.trim()) return;

            addMessage(messagesEl, 'user', queryText);
            input.value = '';
            input.disabled = true;
            sendBtn.disabled = true;

            const thinking = document.createElement('div');
            thinking.className = 'ai-chat-message is-assistant is-loading';
            thinking.innerHTML = '<p>Searching FAQs...</p>';
            messagesEl.appendChild(thinking);
            messagesEl.scrollTop = messagesEl.scrollHeight;

            // Short dynamic timeout to simulate thinking/searching naturally
            await new Promise(resolve => setTimeout(resolve, 550));

            thinking.remove();
            const reply = getBotResponse(queryText);
            addMessage(messagesEl, 'assistant', reply);

            input.disabled = false;
            sendBtn.disabled = false;
            input.focus();
        }

        // Suggestions buttons
        root.querySelectorAll('.chat-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const topic = chip.getAttribute('data-topic');
                handleQuery(topic);
            });
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const content = input.value;
            handleQuery(content);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChat);
    } else {
        initChat();
    }
})();
