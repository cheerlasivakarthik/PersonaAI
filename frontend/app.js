// PersonaAI - Frontend JavaScript Logic

document.addEventListener('DOMContentLoaded', () => {
    // App State
    let isProfileUploaded = false;
    let selectedFile = null;

    // DOM Elements
    const pages = {
        home: document.getElementById('page-home'),
        upload: document.getElementById('page-upload'),
        chat: document.getElementById('page-chat'),
        'coming-soon': document.getElementById('page-coming-soon')
    };

    const navItems = document.querySelectorAll('.nav-item');
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const sidebar = document.querySelector('.sidebar');
    const comingSoonTitle = document.getElementById('coming-soon-title');

    // UI Status Indicators
    const uploadBadge = document.getElementById('upload-badge');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const profileStatusPill = document.getElementById('profile-status-pill');
    const pillText = document.getElementById('pill-text');

    // Home Page Buttons
    const btnGetStarted = document.getElementById('btn-get-started');
    const cardUpload = document.getElementById('card-upload');
    const cardChat = document.getElementById('card-chat');

    // Upload Elements
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const browseTrigger = document.getElementById('browse-trigger');
    const fileCard = document.getElementById('fileCard');
    const fileNameText = document.getElementById('fileNameText');
    const fileSizeText = document.getElementById('fileSizeText');
    const removeFileBtn = document.getElementById('removeFileBtn');
    const uploadBtn = document.getElementById('uploadBtn');
    const uploadStatusWrapper = document.getElementById('uploadStatusWrapper');
    const statusLoader = document.getElementById('statusLoader');
    const statusAlert = document.getElementById('statusAlert');
    const statusAlertIcon = document.getElementById('statusAlertIcon');
    const statusMessage = document.getElementById('statusMessage');

    // Chat Elements
    const chatLockedOverlay = document.getElementById('chatLockedOverlay');
    const btnUnlockChat = document.getElementById('btn-unlock-chat');
    const chatHistory = document.getElementById('chatHistory');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const suggestionsList = document.getElementById('suggestionsList');

    // --- NAVIGATION LOGIC ---
    function navigateToPage(pageId, title = '') {
        // Reset all navigation states
        navItems.forEach(item => item.classList.remove('active'));
        Object.values(pages).forEach(page => {
            page.classList.remove('active');
            page.style.display = 'none';
        });

        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }

        if (pageId === 'coming-soon') {
            comingSoonTitle.textContent = title || 'Feature Coming Soon';
            pages['coming-soon'].style.display = 'flex';
            setTimeout(() => pages['coming-soon'].classList.add('active'), 50);

            // Find matching placeholder nav item
            const matchNav = Array.from(navItems).find(item => item.getAttribute('data-title') === title);
            if (matchNav) matchNav.classList.add('active');
        } else if (pages[pageId]) {
            pages[pageId].style.display = pageId === 'chat' ? 'flex' : 'block';
            setTimeout(() => pages[pageId].classList.add('active'), 50);

            // Add active class to corresponding nav item
            const matchNav = document.getElementById(`nav-${pageId}`);
            if (matchNav) matchNav.classList.add('active');
        }
    }

    // Bind navigation clicks
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = item.getAttribute('data-page');
            const targetTitle = item.getAttribute('data-title');
            navigateToPage(targetPage, targetTitle);
        });
    });

    // Mobile Hamburger Toggle
    if (menuToggleBtn) {
        menuToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Home Page Navigation shortcuts
    if (btnGetStarted) btnGetStarted.addEventListener('click', () => navigateToPage('upload'));
    if (cardUpload) cardUpload.addEventListener('click', () => navigateToPage('upload'));
    if (cardChat) cardChat.addEventListener('click', () => navigateToPage('chat'));
    if (btnUnlockChat) btnUnlockChat.addEventListener('click', () => navigateToPage('upload'));

    // Handle back to home from coming soon
    const btnComingSoonHome = document.getElementById('btn-coming-soon-home');
    if (btnComingSoonHome) {
        btnComingSoonHome.addEventListener('click', () => navigateToPage('home'));
    }


    // --- FILE UPLOAD LOGIC ---
    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    function handleFileSelection(file) {
        if (!file) return;

        const allowedExtensions = ['.pdf', '.docx'];
        const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

        if (!allowedExtensions.includes(fileExt)) {
            showStatus('error', 'Unsupported file type. Please upload a PDF or DOCX file.');
            resetFileSelection();
            return;
        }

        selectedFile = file;
        fileNameText.textContent = file.name;
        fileSizeText.textContent = formatBytes(file.size);

        // UI Updates
        dropzone.style.display = 'none';
        fileCard.style.display = 'flex';
        uploadBtn.removeAttribute('disabled');
        // Clear previous status messages
        uploadStatusWrapper.style.display = 'none';
    }

    function resetFileSelection() {
        selectedFile = null;
        fileInput.value = '';
        dropzone.style.display = 'flex';
        fileCard.style.display = 'none';
        uploadBtn.setAttribute('disabled', 'true');
    }

    function showStatus(type, message) {
        uploadStatusWrapper.style.display = 'block';
        statusLoader.style.display = 'none';
        statusAlert.className = `status-alert ${type}`;

        if (type === 'success') {
            statusAlertIcon.textContent = 'check_circle';
        } else if (type === 'error') {
            statusAlertIcon.textContent = 'error';
        } else {
            statusAlertIcon.textContent = 'info';
        }

        statusMessage.textContent = message;
    }

    function showLoader() {
        uploadStatusWrapper.style.display = 'block';
        statusLoader.style.display = 'flex';
        statusAlert.className = 'status-alert'
        statusAlert.style.display = 'none';
    }

    // Drag and Drop Events
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
        }, false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const file = dt.files[0];
        handleFileSelection(file);
    });

    // Click to select
    browseTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    dropzone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        handleFileSelection(file);
    });

    removeFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetFileSelection();
    });

    // Post upload to backend
    uploadBtn.addEventListener('click', async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('file', selectedFile);

        showLoader();
        uploadBtn.setAttribute('disabled', 'true');
        removeFileBtn.setAttribute('disabled', 'true');

        try {
            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || 'Upload failed');
            }

            // Success
            showStatus('success', `Success: "${result.filename}" processed. Extracting ${result.characters_extracted} characters.`);
            
            // Update Twin State
            isProfileUploaded = true;
            
            // Update Global/Sidebar badges and indicators
            uploadBadge.style.display = 'inline-block';
            statusDot.className = 'status-indicator online';
            statusText.textContent = 'Twin Status: Ready';
            profileStatusPill.classList.add('active');
            pillText.textContent = result.filename;

            // Unlock chat UI
            chatLockedOverlay.style.display = 'none';

        } catch (error) {
            console.error('Error uploading profile:', error);
            showStatus('error', `Upload error: ${error.message}`);
            uploadBtn.removeAttribute('disabled');
        } finally {
            removeFileBtn.removeAttribute('disabled');
            statusLoader.style.display = 'none';
            statusAlert.style.display = 'flex';
        }
    });


    // --- CHAT INTERACTION LOGIC ---
    function appendMessage(sender, text) {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${sender}-message`;

        const avatar = document.createElement('div');
        avatar.className = 'bubble-avatar';
        avatar.textContent = sender === 'bot' ? 'AI' : 'ME';

        const content = document.createElement('div');
        content.className = 'bubble-content';
        
        // Convert plain text newlines to paragraphs
        const paragraphs = text.split('\n');
        paragraphs.forEach(p => {
            if (p.trim()) {
                const para = document.createElement('p');
                para.textContent = p;
                content.appendChild(para);
            }
        });

        bubble.appendChild(avatar);
        bubble.appendChild(content);
        chatHistory.appendChild(bubble);

        // Scroll to bottom
        chatHistory.scrollTop = chatHistory.scrollHeight;
        return bubble;
    }

    function appendTypingIndicator() {
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble bot-message typing-indicator-bubble';

        const avatar = document.createElement('div');
        avatar.className = 'bubble-avatar';
        avatar.textContent = 'AI';

        const content = document.createElement('div');
        content.className = 'bubble-content';
        
        const loader = document.createElement('div');
        loader.className = 'status-loader';
        loader.style.border = 'none';
        loader.style.background = 'none';
        loader.style.padding = '0';
        loader.style.margin = '0';
        
        const spinner = document.createElement('div');
        spinner.className = 'spinner';
        spinner.style.width = '14px';
        spinner.style.height = '14px';

        const text = document.createElement('span');
        text.textContent = 'Twin is thinking...';
        text.style.fontSize = '12px';
        text.style.color = 'var(--text-secondary)';

        loader.appendChild(spinner);
        loader.appendChild(text);
        content.appendChild(loader);
        bubble.appendChild(avatar);
        bubble.appendChild(content);
        chatHistory.appendChild(bubble);
        chatHistory.scrollTop = chatHistory.scrollHeight;

        return bubble;
    }

    async function sendChatMessage(messageText) {
        if (!messageText || messageText.trim() === '') return;

        // Display user message
        appendMessage('user', messageText);
        chatInput.value = '';

        // Show thinking state
        const typingBubble = appendTypingIndicator();

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ question: messageText })
            });

            const result = await response.json();

            // Remove thinking indicator
            typingBubble.remove();

            if (!response.ok) {
                throw new Error(result.detail || 'Failed to get response');
            }

            // Display twin response
            appendMessage('bot', result.answer);

        } catch (error) {
            console.error('Chat error:', error);
            typingBubble.remove();
            appendMessage('bot', `Sorry, I encountered an error answering that: ${error.message}`);
        }
    }

    // Trigger chat send actions
    sendBtn.addEventListener('click', () => {
        sendChatMessage(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatMessage(chatInput.value);
        }
    });

    // Suggested Questions Chips
    suggestionsList.addEventListener('click', (e) => {
        if (e.target.classList.contains('suggestion-chip')) {
            const question = e.target.textContent;
            sendChatMessage(question);
        }
    });
});
