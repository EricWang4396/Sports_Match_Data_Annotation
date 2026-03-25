// 多体育项目标注平台
class SportsAnnotationPlatform {
    constructor() {
        // 当前选中的体育项目
        this.currentSport = null;
        this.sportConfig = null;
        
        // 球队数据
        this.teamA = { name: 'A队', players: [] };
        this.teamB = { name: 'B队', players: [] };
        
        // 事件记录
        this.events = [];
        this.pendingEvent = null;
        
        // 视频相关
        this.videoPlayer = null;
        this.videoFile = null;
        this.currentVideoTime = 0;
        
        // 比赛状态
        this.currentPeriod = 1;
        this.scores = { A: 0, B: 0 };
        this.playerStats = { A: {}, B: {} };
        
        // 界面状态
        this.selectedPlayer = null;
        this.selectedTeam = null;
        this.isDarkTheme = false;
        
        // 自动保存
        this.autoSaveInterval = null;
        this.lastSaveTime = null;
        
        this.init();
    }
    
    async init() {
        // 加载体育项目配置
        await this.loadSportConfig();
        
        // 初始化界面
        this.initLandingPage();
        
        // 绑定全局事件
        this.bindGlobalEvents();
        
        // 加载主题设置
        this.loadThemePreference();
        
        // 设置自动保存
        this.setupAutoSave();
        
        // 检查是否有保存的数据
        this.checkForSavedData();
    }
    
    // 加载体育项目配置
    async loadSportConfig() {
        try {
            const response = await fetch('sport-config.json');
            this.sportConfig = await response.json();
            console.log('体育项目配置加载成功:', this.sportConfig.version);
        } catch (error) {
            console.error('加载体育项目配置失败:', error);
            // 使用默认配置
            this.sportConfig = this.getDefaultConfig();
        }
    }
    
    // 默认配置（备用）
    getDefaultConfig() {
        return {
            version: "1.0.0",
            sports: {
                basketball: {
                    id: "basketball",
                    name: "篮球",
                    icon: "🏀",
                    playersPerTeam: 5,
                    maxPlayers: 15,
                    periods: { count: 4, name: "节", duration: 12 },
                    events: {
                        score: {
                            name: "得分",
                            items: [
                                { id: "score_1", name: "罚球命中", value: 1, shortcut: "1" },
                                { id: "score_2", name: "两分命中", value: 2, shortcut: "2" },
                                { id: "score_3", name: "三分命中", value: 3, shortcut: "3" }
                            ]
                        },
                        rebound: {
                            name: "篮板",
                            items: [
                                { id: "reb_off", name: "进攻篮板", shortcut: "O" },
                                { id: "reb_def", name: "防守篮板", shortcut: "D" }
                            ]
                        },
                        assist: {
                            name: "助攻",
                            items: [{ id: "assist", name: "助攻", shortcut: "A" }]
                        },
                        defense: {
                            name: "防守",
                            items: [
                                { id: "steal", name: "抢断", shortcut: "S" },
                                { id: "block", name: "盖帽", shortcut: "B" }
                            ]
                        },
                        turnover: {
                            name: "失误",
                            items: [{ id: "turnover", name: "失误", shortcut: "T" }]
                        },
                        foul: {
                            name: "犯规",
                            items: [{ id: "foul", name: "犯规", shortcut: "F" }]
                        }
                    },
                    stats: { showScore: true, showFouls: true, foulLimit: 5 }
                }
            }
        };
    }
    
    // 初始化开始页面
    initLandingPage() {
        const sportGrid = document.getElementById('sport-grid');
        if (!sportGrid || !this.sportConfig) return;
        
        sportGrid.innerHTML = '';
        
        Object.values(this.sportConfig.sports).forEach(sport => {
            const card = document.createElement('div');
            card.className = 'sport-card';
            card.dataset.sportId = sport.id;
            card.innerHTML = `
                <div class="sport-icon">${sport.icon}</div>
                <h3>${sport.name}</h3>
                <p>${sport.nameEn}</p>
                <span class="player-info">${sport.playersPerTeam}人制</span>
            `;
            card.addEventListener('click', () => this.selectSport(sport.id));
            sportGrid.appendChild(card);
        });
        
        // 加载最近项目
        this.loadRecentProjects();
    }
    
    // 选择体育项目
    selectSport(sportId) {
        this.currentSport = sportId;
        const config = this.sportConfig.sports[sportId];
        
        if (!config) {
            alert('体育项目配置不存在');
            return;
        }
        
        // 保存到最近项目
        this.addToRecentProjects(sportId);
        
        // 切换到主应用界面
        document.getElementById('landing-page').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        
        // 初始化主应用
        this.initMainApp(config);
    }
    
    // 初始化主应用
    initMainApp(config) {
        // 更新标题
        document.getElementById('current-sport-name').textContent = config.name;
        document.getElementById('app-title').textContent = `${config.name}技术统计`;
        
        // 更新节次选择器
        this.updatePeriodSelector(config);
        
        // 生成事件按钮
        this.generateEventButtons(config);
        
        // 初始化球员网格
        this.initPlayerGrids(config);
        
        // 初始化视频播放器
        this.initVideoPlayer();
        
        // 绑定主应用事件
        this.bindMainAppEvents();
        
        // 显示/隐藏犯规计数器
        const foulCounterA = document.getElementById('foul-counter-a');
        const foulCounterB = document.getElementById('foul-counter-b');
        if (config.stats && config.stats.showFouls) {
            foulCounterA.style.display = 'block';
            foulCounterB.style.display = 'block';
        } else {
            foulCounterA.style.display = 'none';
            foulCounterB.style.display = 'none';
        }
    }
    
    // 更新节次选择器
    updatePeriodSelector(config) {
        const periodSelect = document.getElementById('period-select');
        const periodSelectB = document.getElementById('period-select-b');
        const periodNameElements = document.querySelectorAll('#period-name, #period-name-b');
        const periodTextElements = document.querySelectorAll('.period-text, .period-text-b');
        
        // 更新节次名称
        periodNameElements.forEach(el => el.textContent = config.periods.name);
        periodTextElements.forEach(el => el.textContent = config.periods.name);
        
        // 生成选项
        const options = [];
        for (let i = 1; i <= config.periods.count; i++) {
            options.push(`<option value="${i}">第${i}${config.periods.name}</option>`);
        }
        
        periodSelect.innerHTML = options.join('');
        periodSelectB.innerHTML = options.join('');
        
        // 绑定事件
        periodSelect.addEventListener('change', (e) => {
            this.currentPeriod = parseInt(e.target.value);
            periodSelectB.value = e.target.value;
        });
        
        periodSelectB.addEventListener('change', (e) => {
            this.currentPeriod = parseInt(e.target.value);
            periodSelect.value = e.target.value;
        });
    }
    
    // 生成事件按钮
    generateEventButtons(config) {
        const teamAEvents = document.getElementById('team-a-event-groups');
        const teamBEvents = document.getElementById('team-b-event-groups');
        
        if (!config.events) return;
        
        const generateButtons = (team) => {
            let html = '';
            Object.entries(config.events).forEach(([category, data]) => {
                html += `<div class="event-group">`;
                html += `<h4>${data.name}</h4>`;
                html += `<div class="event-buttons">`;
                
                data.items.forEach(item => {
                    html += `
                        <button class="event-btn" 
                                data-event-id="${item.id}"
                                data-team="${team}"
                                title="快捷键: ${item.shortcut}">
                            ${item.name}
                        </button>
                    `;
                });
                
                html += `</div></div>`;
            });
            return html;
        };
        
        teamAEvents.innerHTML = generateButtons('A');
        teamBEvents.innerHTML = generateButtons('B');
        
        // 绑定事件按钮点击
        document.querySelectorAll('.event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const eventId = e.target.dataset.eventId;
                const team = e.target.dataset.team;
                this.handleEventClick(eventId, team);
            });
        });
    }
    
    // 初始化球员网格
    initPlayerGrids(config) {
        const gridA = document.getElementById('team-a-players');
        const gridB = document.getElementById('team-b-players');
        
        // 清空现有内容
        gridA.innerHTML = '';
        gridB.innerHTML = '';
        
        // 创建占位符
        const createPlaceholder = () => {
            const div = document.createElement('div');
            div.className = 'player-placeholder';
            div.innerHTML = '<span>点击管理球员添加</span>';
            return div;
        };
        
        gridA.appendChild(createPlaceholder());
        gridB.appendChild(createPlaceholder());
    }
    
    // 处理事件点击
    handleEventClick(eventId, team) {
        if (!this.selectedPlayer || this.selectedTeam !== team) {
            // 如果没有选择球员，提示用户
            alert(`请先选择${team === 'A' ? 'A' : 'B'}队球员`);
            return;
        }
        
        // 查找事件配置
        const eventConfig = this.findEventConfig(eventId);
        if (!eventConfig) return;
        
        // 创建事件对象
        const event = {
            id: Date.now(),
            timestamp: this.currentVideoTime,
            formattedTime: this.formatTime(this.currentVideoTime),
            period: this.currentPeriod,
            team: team,
            player: this.selectedPlayer,
            eventId: eventId,
            eventName: eventConfig.name,
            value: eventConfig.value || 0,
            sport: this.currentSport
        };
        
        // 添加到事件列表
        this.events.push(event);
        
        // 更新比分
        if (event.value > 0) {
            this.scores[team] += event.value;
            this.updateScoreDisplay();
        }
        
        // 更新球员统计
        this.updatePlayerStats(event);
        
        // 更新最近事件显示
        this.updateRecentEvents();
        
        // 保存数据
        this.saveData();
        
        // 视觉反馈
        this.showEventFeedback(event);
    }
    
    // 查找事件配置
    findEventConfig(eventId) {
        const config = this.sportConfig.sports[this.currentSport];
        if (!config || !config.events) return null;
        
        for (const category of Object.values(config.events)) {
            const item = category.items.find(i => i.id === eventId);
            if (item) return item;
        }
        return null;
    }
    
    // 更新比分显示
    updateScoreDisplay() {
        document.getElementById('score-a').textContent = this.scores.A;
        document.getElementById('score-b').textContent = this.scores.B;
    }
    
    // 更新球员统计
    updatePlayerStats(event) {
        if (!this.playerStats[event.team][event.player]) {
            this.playerStats[event.team][event.player] = {};
        }
        
        const stats = this.playerStats[event.team][event.player];
        if (!stats[event.eventId]) {
            stats[event.eventId] = 0;
        }
        stats[event.eventId]++;
    }
    
    // 更新最近事件显示
    updateRecentEvents() {
        const container = document.getElementById('recent-events');
        const recentEvents = this.events.slice(-10).reverse();
        
        if (recentEvents.length === 0) {
            container.innerHTML = '<p class="no-events">暂无事件记录</p>';
            return;
        }
        
        container.innerHTML = recentEvents.map(event => `
            <div class="event-item">
                <span class="event-time">${event.formattedTime}</span>
                <span class="event-team team-${event.team.toLowerCase()}">${event.team}队</span>
                <span class="event-player">${event.player}号</span>
                <span class="event-name">${event.eventName}</span>
                ${event.value > 0 ? `<span class="event-value">+${event.value}</span>` : ''}
            </div>
        `).join('');
    }
    
    // 显示事件反馈
    showEventFeedback(event) {
        // 可以添加视觉或声音反馈
        console.log(`记录事件: ${event.team}队 ${event.player}号 ${event.eventName}`);
    }
    
    // 初始化视频播放器
    initVideoPlayer() {
        this.videoPlayer = document.getElementById('video-player');
        const videoPlaceholder = document.getElementById('video-placeholder');
        const videoInput = document.getElementById('video-input');
        
        if (!this.videoPlayer) return;
        
        // 点击占位符选择视频
        videoPlaceholder.addEventListener('click', () => {
            videoInput.click();
        });
        
        // 视频文件选择
        videoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.loadVideo(file);
            }
        });
        
        // 视频时间更新
        this.videoPlayer.addEventListener('timeupdate', () => {
            this.currentVideoTime = Math.floor(this.videoPlayer.currentTime);
            this.updateTimeDisplay();
        });
        
        // 视频控制按钮
        document.getElementById('backward-1s').addEventListener('click', () => {
            this.videoPlayer.currentTime = Math.max(0, this.videoPlayer.currentTime - 1);
        });
        
        document.getElementById('forward-1s').addEventListener('click', () => {
            this.videoPlayer.currentTime = Math.min(
                this.videoPlayer.duration,
                this.videoPlayer.currentTime + 1
            );
        });
        
        document.getElementById('play-pause').addEventListener('click', () => {
            if (this.videoPlayer.paused) {
                this.videoPlayer.play();
            } else {
                this.videoPlayer.pause();
            }
        });
        
        // 倍速控制
        document.getElementById('playback-speed').addEventListener('change', (e) => {
            this.videoPlayer.playbackRate = parseFloat(e.target.value);
        });
    }
    
    // 加载视频
    loadVideo(file) {
        this.videoFile = file;
        const url = URL.createObjectURL(file);
        this.videoPlayer.src = url;
        
        // 隐藏占位符，显示视频
        document.getElementById('video-placeholder').style.display = 'none';
        this.videoPlayer.style.display = 'block';
        
        // 视频加载完成后
        this.videoPlayer.addEventListener('loadedmetadata', () => {
            this.updateTimeDisplay();
        });
    }
    
    // 更新时间显示
    updateTimeDisplay() {
        document.getElementById('current-time').textContent = 
            this.formatTime(this.currentVideoTime);
        if (this.videoPlayer && this.videoPlayer.duration) {
            document.getElementById('duration').textContent = 
                this.formatTime(Math.floor(this.videoPlayer.duration));
        }
    }
    
    // 绑定主应用事件
    bindMainAppEvents() {
        // 返回首页
        document.getElementById('back-btn').addEventListener('click', () => {
            if (confirm('返回首页将保留当前数据，确定返回？')) {
                document.getElementById('app-container').style.display = 'none';
                document.getElementById('landing-page').style.display = 'block';
                this.saveData();
            }
        });
        
        // 主题切换
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // 导出数据
        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportData();
        });
        
        // 统计图表
        document.getElementById('stats-btn').addEventListener('click', () => {
            this.showStatsModal();
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (document.getElementById('app-container').style.display === 'none') return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    if (this.videoPlayer) {
                        this.videoPlayer.currentTime = Math.max(0, this.videoPlayer.currentTime - 1);
                    }
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    if (this.videoPlayer) {
                        this.videoPlayer.currentTime = Math.min(
                            this.videoPlayer.duration || 0,
                            this.videoPlayer.currentTime + 1
                        );
                    }
                    break;
                case ' ':
                    e.preventDefault();
                    if (this.videoPlayer) {
                        if (this.videoPlayer.paused) {
                            this.videoPlayer.play();
                        } else {
                            this.videoPlayer.pause();
                        }
                    }
                    break;
            }
        });
    }
    
    // 绑定全局事件
    bindGlobalEvents() {
        // 页面关闭前保存
        window.addEventListener('beforeunload', () => {
            this.saveData();
        });
    }
    
    // 显示球员管理模态框
    showPlayerModal(team) {
        this.currentEditingTeam = team;
        const modal = document.getElementById('player-modal');
        const title = document.getElementById('modal-title');
        const list = document.getElementById('player-list');
        
        title.textContent = `管理${team}队球员`;
        
        // 显示现有球员
        const teamData = team === 'A' ? this.teamA : this.teamB;
        list.innerHTML = teamData.players.map(player => `
            <div class="player-list-item">
                <span>${player.number}号 - ${player.name}</span>
                <button onclick="platform.removePlayer('${team}', '${player.number}')">删除</button>
            </div>
        `).join('');
        
        modal.style.display = 'block';
    }
    
    // 关闭球员管理模态框
    closePlayerModal() {
        document.getElementById('player-modal').style.display = 'none';
        this.currentEditingTeam = null;
    }
    
    // 添加球员
    addPlayer() {
        const nameInput = document.getElementById('player-name');
        const numberInput = document.getElementById('player-number');
        
        const name = nameInput.value.trim();
        const number = numberInput.value.trim();
        
        if (!name || !number) {
            alert('请输入球员姓名和号码');
            return;
        }
        
        const team = this.currentEditingTeam === 'A' ? this.teamA : this.teamB;
        
        // 检查号码是否已存在
        if (team.players.find(p => p.number === number)) {
            alert('该号码已存在');
            return;
        }
        
        team.players.push({ name, number });
        
        // 清空输入
        nameInput.value = '';
        numberInput.value = '';
        
        // 刷新显示
        this.refreshPlayerGrid(this.currentEditingTeam);
        this.showPlayerModal(this.currentEditingTeam);
        
        // 保存数据
        this.saveData();
    }
    
    // 删除球员
    removePlayer(team, number) {
        const teamData = team === 'A' ? this.teamA : this.teamB;
        teamData.players = teamData.players.filter(p => p.number !== number);
        
        this.refreshPlayerGrid(team);
        this.showPlayerModal(team);
        this.saveData();
    }
    
    // 刷新球员网格
    refreshPlayerGrid(team) {
        const grid = document.getElementById(`team-${team.toLowerCase()}-players`);
        const teamData = team === 'A' ? this.teamA : this.teamB;
        
        if (teamData.players.length === 0) {
            grid.innerHTML = '<div class="player-placeholder"><span>点击管理球员添加</span></div>';
            return;
        }
        
        grid.innerHTML = teamData.players.map(player => `
            <button class="player-btn" data-number="${player.number}" data-team="${team}">
                <span class="player-number">${player.number}</span>
                <span class="player-name">${player.name}</span>
            </button>
        `).join('');
        
        // 绑定球员按钮点击事件
        grid.querySelectorAll('.player-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = e.currentTarget.dataset.number;
                const team = e.currentTarget.dataset.team;
                this.selectPlayer(number, team, e.currentTarget);
            });
        });
    }
    
    // 选择球员
    selectPlayer(number, team, element) {
        // 如果点击的是当前已选中的球员，则取消选择
        if (this.selectedPlayer === number && this.selectedTeam === team) {
            this.deselectPlayer();
            return;
        }
        
        this.selectedPlayer = number;
        this.selectedTeam = team;
        
        // 更新按钮状态
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        element.classList.add('active');
        
        // 高亮对应球队的事件按钮区域
        document.querySelectorAll('.event-btn').forEach(btn => {
            btn.classList.remove('active-team-a', 'active-team-b');
            if (btn.dataset.team === 'A') {
                btn.classList.add('active-team-a');
            } else if (btn.dataset.team === 'B') {
                btn.classList.add('active-team-b');
            }
        });
    }
    
    // 取消选择球员
    deselectPlayer() {
        this.selectedPlayer = null;
        this.selectedTeam = null;
        
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelectorAll('.event-btn').forEach(btn => {
            btn.classList.remove('active-team-a', 'active-team-b');
        });
    }
    
    // 主题切换
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        document.body.classList.toggle('dark-theme', this.isDarkTheme);
        document.getElementById('theme-toggle').textContent = this.isDarkTheme ? '☀️' : '🌙';
        localStorage.setItem('sportsPlatform_theme', this.isDarkTheme ? 'dark' : 'light');
    }
    
    // 加载主题偏好
    loadThemePreference() {
        const saved = localStorage.getItem('sportsPlatform_theme');
        if (saved === 'dark') {
            this.isDarkTheme = true;
            document.body.classList.add('dark-theme');
            document.getElementById('theme-toggle').textContent = '☀️';
        }
    }
    
    // 设置自动保存
    setupAutoSave() {
        // 每5分钟自动保存
        this.autoSaveInterval = setInterval(() => {
            this.saveData();
        }, 5 * 60 * 1000);
    }
    
    // 保存数据
    saveData() {
        const data = {
            currentSport: this.currentSport,
            teamA: this.teamA,
            teamB: this.teamB,
            events: this.events,
            scores: this.scores,
            playerStats: this.playerStats,
            currentPeriod: this.currentPeriod,
            lastSaveTime: new Date().toISOString()
        };
        
        localStorage.setItem('sportsPlatform_data', JSON.stringify(data));
        this.lastSaveTime = new Date();
        console.log('数据已保存:', this.lastSaveTime.toLocaleTimeString());
    }
    
    // 检查保存的数据
    checkForSavedData() {
        const saved = localStorage.getItem('sportsPlatform_data');
        if (!saved) return;
        
        try {
            const data = JSON.parse(saved);
            if (data.events && data.events.length > 0) {
                const time = new Date(data.lastSaveTime).toLocaleString();
                console.log(`检测到保存的数据: ${time}, ${data.events.length}个事件`);
            }
        } catch (e) {
            console.error('读取保存数据失败:', e);
        }
    }
    
    // 导出数据
    exportData() {
        if (this.events.length === 0) {
            alert('没有记录任何事件');
            return;
        }
        
        const config = this.sportConfig.sports[this.currentSport];
        
        const exportData = {
            matchInfo: {
                sport: config.name,
                sportId: this.currentSport,
                teamA: this.teamA.name,
                teamB: this.teamB.name,
                scoreA: this.scores.A,
                scoreB: this.scores.B,
                currentPeriod: this.currentPeriod,
                exportTime: new Date().toISOString(),
                totalEvents: this.events.length
            },
            playerStats: this.playerStats,
            events: this.events
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${config.name}技术统计_${this.teamA.name}_vs_${this.teamB.name}_${new Date().toLocaleDateString()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // 显示统计模态框
    showStatsModal() {
        const modal = document.getElementById('stats-modal');
        const content = document.getElementById('stats-content');
        
        // 生成统计内容
        content.innerHTML = this.generateStatsHTML();
        
        modal.style.display = 'block';
    }
    
    // 关闭统计模态框
    closeStatsModal() {
        document.getElementById('stats-modal').style.display = 'none';
    }
    
    // 生成统计HTML
    generateStatsHTML() {
        const config = this.sportConfig.sports[this.currentSport];
        
        let html = `
            <div class="stats-summary">
                <h3>比赛概况</h3>
                <p>${this.teamA.name} ${this.scores.A} : ${this.scores.B} ${this.teamB.name}</p>
                <p>总事件数: ${this.events.length}</p>
            </div>
        `;
        
        // 生成球队统计
        ['A', 'B'].forEach(team => {
            const teamData = team === 'A' ? this.teamA : this.teamB;
            html += `
                <div class="team-stats">
                    <h3>${teamData.name} (${team}队)</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>球员</th>
                                ${this.getEventColumns(config)}
                            </tr>
                        </thead>
                        <tbody>
                            ${this.getTeamStatsRows(team, config)}
                        </tbody>
                    </table>
                </div>
            `;
        });
        
        return html;
    }
    
    // 获取事件列
    getEventColumns(config) {
        let columns = '';
        Object.values(config.events).forEach(category => {
            category.items.forEach(item => {
                columns += `<th>${item.name}</th>`;
            });
        });
        return columns;
    }
    
    // 获取球队统计行
    getTeamStatsRows(team, config) {
        const teamData = team === 'A' ? this.teamA : this.teamB;
        
        if (teamData.players.length === 0) {
            return '<tr><td colspan="100">暂无球员数据</td></tr>';
        }
        
        return teamData.players.map(player => {
            let cells = `<td>${player.number}号 ${player.name}</td>`;
            const stats = this.playerStats[team][player.number] || {};
            
            Object.values(config.events).forEach(category => {
                category.items.forEach(item => {
                    const count = stats[item.id] || 0;
                    cells += `<td>${count}</td>`;
                });
            });
            
            return `<tr>${cells}</tr>`;
        }).join('');
    }
    
    // 加载最近项目
    loadRecentProjects() {
        const recent = JSON.parse(localStorage.getItem('sportsPlatform_recent') || '[]');
        const container = document.getElementById('recent-list');
        
        if (recent.length === 0) {
            container.innerHTML = '<p class="no-data">暂无最近项目</p>';
            return;
        }
        
        container.innerHTML = recent.slice(0, 5).map(item => {
            const config = this.sportConfig.sports[item.sportId];
            return `
                <div class="recent-item" onclick="platform.selectSport('${item.sportId}')">
                    <span class="recent-icon">${config?.icon || '🏆'}</span>
                    <span class="recent-name">${config?.name || item.sportId}</span>
                    <span class="recent-time">${new Date(item.time).toLocaleDateString()}</span>
                </div>
            `;
        }).join('');
    }
    
    // 添加到最近项目
    addToRecentProjects(sportId) {
        let recent = JSON.parse(localStorage.getItem('sportsPlatform_recent') || '[]');
        
        // 移除重复项
        recent = recent.filter(item => item.sportId !== sportId);
        
        // 添加到开头
        recent.unshift({
            sportId: sportId,
            time: new Date().toISOString()
        });
        
        // 只保留最近10个
        recent = recent.slice(0, 10);
        
        localStorage.setItem('sportsPlatform_recent', JSON.stringify(recent));
    }
    
    // 格式化时间
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}

// 关闭事件模态框
function closeEventModal() {
    document.getElementById('event-modal').style.display = 'none';
}

// 确认事件
function confirmEvent() {
    closeEventModal();
}

// 初始化平台
const platform = new SportsAnnotationPlatform();
