document.addEventListener('DOMContentLoaded', () => {
    // Пароль для входа в админ-панель
    const ADMIN_PASSWORD = "20111102";
    
    // --- UI Elements ---
    const adminToggleBtn = document.getElementById('admin-toggle-btn');
    const adminShieldBtn = document.getElementById('admin-shield-btn');
    const adminMenu = document.getElementById('admin-menu');
    const adminPasswordInput = document.getElementById('admin-password');
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const adminPanel = document.getElementById('admin-panel');
    const mainContent = document.querySelector('main');
    const panelCloseBtn = document.getElementById('panel-close-btn');
    const siteStatusOverlay = document.getElementById('site-status-overlay');
    const siteStatusText = document.getElementById('site-status-text');
    const toggleSiteBtn = document.getElementById('toggle-site-btn');
    const newsList = document.getElementById('news-list');
    const adminNewsList = document.getElementById('admin-news-list');
    const addNewsBtn = document.getElementById('add-news-btn');
    const newsModal = document.getElementById('news-modal');
    const newsTitleInput = document.getElementById('news-title-input');
    const newsDescInput = document.getElementById('news-desc-input');
    const saveNewsBtn = document.getElementById('save-news-btn');
    const tourList = document.getElementById('tournament-list');
    const adminTourList = document.getElementById('admin-tour-list');
    const addTourBtn = document.getElementById('add-tournament-btn');
    const tourModal = document.getElementById('tour-modal');
    const tourTitleInput = document.getElementById('tour-title-input');
    const tourDescInput = document.getElementById('tour-desc-input');
    const tourStartInput = document.getElementById('tour-start-input');
    const tourEndInput = document.getElementById('tour-end-input');
    const saveTourBtn = document.getElementById('save-tour-btn');

    // --- Core Functions ---
    function updateKyivClock() {
        const now = new Date();
        const options = {
            timeZone: 'Europe/Kyiv',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        };
        const formatter = new Intl.DateTimeFormat('ru-RU', options);
        const kyivTime = formatter.format(now);
        document.getElementById('kyiv-clock').textContent = kyivTime;
    }

    async function checkSiteStatus() {
        try {
            const response = await fetch('/api/status');
            const data = await response.json();
            if (data.status === 'off') {
                mainContent.style.display = 'none';
                siteStatusOverlay.style.display = 'flex';
            } else {
                mainContent.style.display = 'block';
                siteStatusOverlay.style.display = 'none';
            }
            updateAdminPanelStatus(data.status);
        } catch (error) {
            console.error('Ошибка при получении статуса сайта:', error);
            // В случае ошибки показываем сайт, чтобы не блокировать доступ
            mainContent.style.display = 'block';
            siteStatusOverlay.style.display = 'none';
        }
    }

    function updateAdminPanelStatus(status) {
        siteStatusText.textContent = status === 'on' ? 'Включен' : 'Выключен';
        toggleSiteBtn.textContent = status === 'on' ? 'Выключить сайт' : 'Включить сайт';
    }

    async function toggleSiteStatus() {
        try {
            const currentStatus = siteStatusText.textContent === 'Включен' ? 'on' : 'off';
            const newStatus = currentStatus === 'on' ? 'off' : 'on';
            
            const response = await fetch('/api/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newStatus })
            });
            const data = await response.json();
            
            if (data.success) {
                location.reload(); // Перезагружаем страницу, чтобы применить новый статус
            } else {
                alert('Не удалось изменить статус сайта.');
            }
        } catch (error) {
            console.error('Ошибка при переключении статуса:', error);
            alert('Ошибка при переключении статуса сайта.');
        }
    }

    async function loadContent() {
        try {
            const newsResponse = await fetch('/api/news');
            const news = await newsResponse.json();
            newsList.innerHTML = '';
            adminNewsList.innerHTML = '';
            if (news.length === 0) {
                newsList.innerHTML = '<div class="no-content">Новостей пока нет.</div>';
            } else {
                news.forEach((item, index) => {
                    const newsCard = document.createElement('div');
                    newsCard.classList.add('news-card');
                    newsCard.innerHTML = `<h3>${item.title}</h3><p>${item.description}</p>`;
                    newsList.appendChild(newsCard);
                    const adminItem = document.createElement('li');
                    adminItem.innerHTML = `<span>${item.title}</span> <button onclick="deleteNews(${index})">Удалить</button>`;
                    adminNewsList.appendChild(adminItem);
                });
            }

            const tourResponse = await fetch('/api/tournaments');
            const tournaments = await tourResponse.json();
            tourList.innerHTML = '';
            adminTourList.innerHTML = '';
            if (tournaments.length === 0) {
                tourList.innerHTML = '<div class="no-content">Турниров пока нет.</div>';
            } else {
                const now = new Date();
                tournaments.forEach((item, index) => {
                    const start = new Date(item.start);
                    const end = new Date(item.end);
                    let statusClass = '';
                    let statusText = '';
                    if (now >= start && now <= end) {
                        statusClass = 'ongoing';
                        statusText = 'Идёт';
                    } else if (now > end) {
                        statusClass = 'passed';
                        statusText = 'Прошёл';
                    }
                    const tourItem = document.createElement('div');
                    tourItem.classList.add('tournament-item');
                    const mainContentDiv = document.createElement('div');
                    mainContentDiv.innerHTML = `<h4>${item.title}</h4><p>${item.description}</p><p><strong>Время:</strong> ${start.toLocaleString()} - ${end.toLocaleString()}</p>`;
                    tourItem.appendChild(mainContentDiv);
                    if (statusClass) {
                        const statusBlock = document.createElement('div');
                        statusBlock.classList.add('tournament-status', statusClass);
                        const statusSpan = document.createElement('span');
                        statusSpan.classList.add('tournament-status-text');
                        statusSpan.textContent = statusText;
                        statusBlock.appendChild(statusSpan);
                        tourItem.appendChild(statusBlock);
                    }
                    tourList.appendChild(tourItem);
                    const adminItem = document.createElement('li');
                    adminItem.innerHTML = `<span>${item.title}</span> <button onclick="deleteTournament(${index})">Удалить</button>`;
                    adminTourList.appendChild(adminItem);
                });
            }
        } catch (error) {
            console.error('Ошибка при загрузке контента:', error);
        }
    }

    // --- Event Handlers ---
    function showAdminMenu() {
        adminMenu.classList.add('visible');
    }

    adminToggleBtn.addEventListener('click', showAdminMenu);
    adminShieldBtn.addEventListener('click', showAdminMenu);

    adminLoginBtn.addEventListener('click', async () => {
        if (adminPasswordInput.value === ADMIN_PASSWORD) {
            await checkSiteStatus();
            await loadContent();
            adminPanel.classList.remove('admin-panel-hidden');
            adminPanel.classList.add('admin-panel-visible');
            adminMenu.classList.remove('visible');
        } else {
            alert('Неверный пароль!');
        }
        adminPasswordInput.value = '';
    });

    panelCloseBtn.addEventListener('click', () => {
        adminPanel.classList.remove('admin-panel-visible');
        adminPanel.classList.add('admin-panel-hidden');
    });

    toggleSiteBtn.addEventListener('click', toggleSiteStatus);
    
    addNewsBtn.addEventListener('click', () => {
        newsModal.style.display = 'flex';
    });

    saveNewsBtn.addEventListener('click', async () => {
        const newsTitle = newsTitleInput.value;
        const newsDesc = newsDescInput.value;
        if (newsTitle && newsDesc) {
            const response = await fetch('/api/news', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newsTitle, description: newsDesc })
            });
            const result = await response.json();
            if (result.success) {
                newsModal.style.display = 'none';
                newsTitleInput.value = '';
                newsDescInput.value = '';
                await loadContent();
            } else {
                alert('Не удалось добавить новость.');
            }
        }
    });

    addTourBtn.addEventListener('click', () => {
        tourModal.style.display = 'flex';
    });

    saveTourBtn.addEventListener('click', async () => {
        const tourTitle = tourTitleInput.value;
        const tourDesc = tourDescInput.value;
        const tourStart = tourStartInput.value;
        const tourEnd = tourEndInput.value;
        if (tourTitle && tourDesc && tourStart && tourEnd) {
            const response = await fetch('/api/tournaments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: tourTitle, description: tourDesc, start: tourStart, end: tourEnd })
            });
            const result = await response.json();
            if (result.success) {
                tourModal.style.display = 'none';
                tourTitleInput.value = '';
                tourDescInput.value = '';
                tourStartInput.value = '';
                tourEndInput.value = '';
                await loadContent();
            } else {
                alert('Не удалось добавить турнир.');
            }
        }
    });

    // Close Modals
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal-overlay').style.display = 'none';
        });
    });

    // Global delete functions (can be called from HTML)
    window.deleteNews = async function(index) {
        if (confirm('Вы уверены, что хотите удалить эту новость?')) {
            const response = await fetch(`/api/news/${index}`, {
                method: 'DELETE',
            });
            const result = await response.json();
            if (result.success) {
                await loadContent();
            } else {
                alert('Не удалось удалить новость.');
            }
        }
    }

    window.deleteTournament = async function(index) {
        if (confirm('Вы уверены, что хотите удалить этот турнир?')) {
            const response = await fetch(`/api/tournaments/${index}`, {
                method: 'DELETE',
            });
            const result = await response.json();
            if (result.success) {
                await loadContent();
            } else {
                alert('Не удалось удалить турнир.');
            }
        }
    }

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // Initial load
    checkSiteStatus();
    loadContent();
    setInterval(updateKyivClock, 1000);
});