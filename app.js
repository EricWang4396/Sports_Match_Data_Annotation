// 篮球技术统计系统
class BasketballStats {
    constructor() {
        this.homeTeam = { name: '', players: [] };
        this.awayTeam = { name: '', players: [] };
        this.events = [];
        this.currentVideoTime = 0;
        this.selectedPlayer = null;
        this.selectedTeam = null;
        this.videoPlayer = null;
        this.videoFile = null;
        this.timeUpdateInterval = null;
        this.videoReady = false;
        this.currentQuarter = 1;
        this.playerFouls = { home: {}, away: {} };
        this.editingEventId = null;
        this.autoSaveInterval = null;
        this.lastSaveTime = null;
        this.isDarkTheme = false;
        
        this.init();
    }
    
    init() {
        this.videoPlayer = document.getElementById('video-player');
        this.bindEvents();
        this.startTimeUpdate();
        this.setupAutoSave();
        this.checkForSavedData();
        this.loadThemePreference();
        
        // 设置视频加载监听（只设置一次）
        if (this.videoPlayer) {
            this.setupVideoLoadingListeners();
        }
    }
    
    bindEvents() {
        // 开始按钮
        document.getElementById('start-btn').addEventListener('click', () => this.startRecording());
        
        // 视频文件选择
        document.getElementById('video-file').addEventListener('change', (e) => this.handleVideoSelect(e));
        
        // 事件按钮（新布局 - 侧面板）
        document.querySelectorAll('.event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const eventType = e.target.dataset.event;
                const team = e.target.dataset.team;
                this.recordEvent(eventType, team);
            });
        });
        
        // 取消按钮
        document.querySelectorAll('.cancel-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const team = e.target.dataset.team;
                this.cancelEventSelection(team);
            });
        });
        
        // 节次按钮
        document.querySelectorAll('.quarter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectQuarter(e.target.dataset.quarter);
            });
        });
        
        // 导出按钮
        document.getElementById('export-btn').addEventListener('click', () => this.exportData());
        
        // 重置按钮
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        
        // 保存按钮
        const saveBtn = document.getElementById('save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.manualSave());
        }
        
        // 主题切换按钮
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // 查看事件按钮
        const viewEventsBtn = document.getElementById('view-events-btn');
        if (viewEventsBtn) {
            viewEventsBtn.addEventListener('click', () => this.openEventsModal());
        }
        
        // 关闭弹窗按钮
        const closeModalBtn = document.getElementById('close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => this.closeEventsModal());
        }
        
        // 点击弹窗背景关闭
        const modal = document.getElementById('events-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeEventsModal();
                }
            });
        }
        
        // 视频控制按钮
        this.setupVideoControls();
        
        // 键盘快捷键
        this.setupKeyboardShortcuts();
    }
    
    // 打开事件弹窗
    openEventsModal() {
        const modal = document.getElementById('events-modal');
        if (modal) {
            this.updateEventsModal();
            modal.classList.remove('hidden');
        }
    }
    
    // 关闭事件弹窗
    closeEventsModal() {
        const modal = document.getElementById('events-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    // 更新弹窗中的事件列表
    updateEventsModal() {
        const container = document.getElementById('events-list-full');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.events.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#999;">暂无事件记录</p>';
            return;
        }
        
        // 按节次和时间排序
        const sortedEvents = [...this.events].sort((a, b) => {
            if (a.quarter !== b.quarter) {
                return String(a.quarter).localeCompare(String(b.quarter));
            }
            return a.timestamp - b.timestamp;
        });
        
        sortedEvents.forEach(event => {
            const item = document.createElement('div');
            item.className = 'event-item-full';
            if (this.editingEventId === event.id) {
                item.classList.add('editing');
            }
            item.innerHTML = `
                <span class="quarter">Q${event.quarter}</span>
                <span class="time">${event.formattedTime}</span>
                <span class="team">${event.teamName}</span>
                <span class="player">${event.player}号</span>
                <span class="event-type">${event.eventName}</span>
                <button class="edit-btn" onclick="stats.editEvent(${event.id}); stats.updateEventsModal();">修改</button>
                <button class="delete-btn" onclick="stats.deleteEvent(${event.id}); stats.updateEventsModal();">删除</button>
            `;
            container.appendChild(item);
        });
    }
    
    // 设置视频控制
    setupVideoControls() {
        // 后退按钮
        const seekBackward = document.getElementById('seek-backward');
        if (seekBackward) {
            seekBackward.addEventListener('click', () => this.seekVideo(-1));
        }
        
        // 前进按钮
        const seekForward = document.getElementById('seek-forward');
        if (seekForward) {
            seekForward.addEventListener('click', () => this.seekVideo(1));
        }
        
        // 倍速按钮
        document.querySelectorAll('.speed-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const speed = parseFloat(e.target.dataset.speed);
                this.setPlaybackSpeed(speed);
                
                // 更新按钮状态
                document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
        
        // 默认倍速1.2x
        this.setPlaybackSpeed(1.2);
    }
    
    // 视频前进/后退
    seekVideo(seconds) {
        if (!this.videoPlayer) return;
        this.videoPlayer.currentTime = Math.max(0, this.videoPlayer.currentTime + seconds);
    }
    
    // 设置播放速度
    setPlaybackSpeed(speed) {
        if (!this.videoPlayer) return;
        this.videoPlayer.playbackRate = speed;
    }
    
    // 设置键盘快捷键
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // 只有在记录界面才响应快捷键
            if (document.getElementById('main-panel').classList.contains('hidden')) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.seekVideo(-1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.seekVideo(1);
                    break;
                case ' ':
                    e.preventDefault();
                    this.togglePlayPause();
                    break;
            }
        });
    }
    
    // 播放/暂停切换
    togglePlayPause() {
        if (!this.videoPlayer) return;
        if (this.videoPlayer.paused) {
            this.videoPlayer.play();
        } else {
            this.videoPlayer.pause();
        }
    }
    
    // 切换主题
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        this.applyTheme();
        this.saveThemePreference();
    }
    
    // 应用主题
    applyTheme() {
        const body = document.body;
        const themeToggle = document.getElementById('theme-toggle');
        
        if (this.isDarkTheme) {
            body.classList.add('dark-theme');
            if (themeToggle) themeToggle.textContent = '☀️';
        } else {
            body.classList.remove('dark-theme');
            if (themeToggle) themeToggle.textContent = '🌙';
        }
    }
    
    // 保存主题偏好
    saveThemePreference() {
        localStorage.setItem('basketballStats_theme', this.isDarkTheme ? 'dark' : 'light');
    }
    
    // 加载主题偏好
    loadThemePreference() {
        const savedTheme = localStorage.getItem('basketballStats_theme');
        if (savedTheme === 'dark') {
            this.isDarkTheme = true;
            this.applyTheme();
        }
    }
    
    selectQuarter(quarter) {
        this.currentQuarter = quarter;
        document.querySelectorAll('.quarter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.quarter === quarter) {
                btn.classList.add('active');
            }
        });
        this.saveData();
    }
    
    // 自动保存设置
    setupAutoSave() {
        // 每5分钟自动保存
        this.autoSaveInterval = setInterval(() => {
            this.saveData();
        }, 5 * 60 * 1000); // 5分钟
        
        // 页面关闭前保存
        window.addEventListener('beforeunload', (e) => {
            this.saveData();
            // 如果有未保存的数据，提示用户
            if (this.events.length > 0) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
        
        // 页面可见性变化时保存（切换标签页）
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveData();
            }
        });
    }
    
    // 保存数据到localStorage
    saveData() {
        if (this.events.length === 0 && !this.homeTeam.name) return;
        
        const data = {
            homeTeam: this.homeTeam,
            awayTeam: this.awayTeam,
            events: this.events,
            currentQuarter: this.currentQuarter,
            playerFouls: this.playerFouls,
            homeScore: document.getElementById('home-score').textContent,
            awayScore: document.getElementById('away-score').textContent,
            videoFileName: this.videoFile ? this.videoFile.name : null,
            lastSaveTime: new Date().toISOString(),
            isRecording: !document.getElementById('main-panel').classList.contains('hidden')
        };
        
        localStorage.setItem('basketballStats_autoSave', JSON.stringify(data));
        this.lastSaveTime = new Date();
        console.log('数据已保存:', this.lastSaveTime.toLocaleTimeString());
    }
    
    // 检查是否有保存的数据
    checkForSavedData() {
        const savedData = localStorage.getItem('basketballStats_autoSave');
        if (!savedData) return;
        
        try {
            const data = JSON.parse(savedData);
            if (!data.events || data.events.length === 0) return;
            
            // 显示恢复提示
            const lastSave = new Date(data.lastSaveTime);
            const timeStr = lastSave.toLocaleString();
            
            if (confirm(`检测到未完成的比赛记录！\n\n保存时间: ${timeStr}\n${data.homeTeam.name} vs ${data.awayTeam.name}\n事件数: ${data.events.length}\n\n是否恢复？`)) {
                this.restoreData(data);
            } else {
                // 用户选择不恢复，清除保存的数据
                localStorage.removeItem('basketballStats_autoSave');
            }
        } catch (e) {
            console.error('恢复数据失败:', e);
        }
    }
    
    // 恢复数据
    restoreData(data) {
        // 恢复球队信息
        this.homeTeam = data.homeTeam;
        this.awayTeam = data.awayTeam;
        this.events = data.events;
        this.currentQuarter = data.currentQuarter || 1;
        this.playerFouls = data.playerFouls || { home: {}, away: {} };
        
        // 填充设置表单
        document.getElementById('home-team-name').value = this.homeTeam.name;
        document.getElementById('away-team-name').value = this.awayTeam.name;
        document.getElementById('home-players').value = this.homeTeam.players.join(',');
        document.getElementById('away-players').value = this.awayTeam.players.join(',');
        
        // 如果有视频文件名，显示提示
        if (data.videoFileName) {
            document.querySelector('.video-setup .hint').textContent = 
                `上次使用的视频: ${data.videoFileName} (请重新选择)`;
        }
        
        // 如果之前正在记录，直接进入记录界面
        if (data.isRecording) {
            this.startRecording();
            
            // 恢复比分
            document.getElementById('home-score').textContent = data.homeScore || 0;
            document.getElementById('away-score').textContent = data.awayScore || 0;
            
            // 恢复节次
            this.selectQuarter(this.currentQuarter);
            
            // 恢复事件列表
            this.updateEventsList();
            
            // 恢复犯规显示
            this.updateFoulDisplay('home');
            this.updateFoulDisplay('away');
        }
        
        console.log('数据已恢复');
    }
    
    // 手动保存按钮
    manualSave() {
        this.saveData();
        const time = new Date().toLocaleTimeString();
        alert(`数据已保存！\n时间: ${time}`);
    }
    
    // 清除保存的数据
    clearSavedData() {
        localStorage.removeItem('basketballStats_autoSave');
        console.log('保存的数据已清除');
    }
    
    handleVideoSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        this.videoFile = file;
        this.videoReady = false;
        
        // 显示视频信息
        this.showVideoInfo(file);
        
        // 创建视频URL并加载
        const videoUrl = URL.createObjectURL(file);
        this.videoPlayer.src = videoUrl;
        
        // 重置状态显示
        this.resetVideoStatus();
    }
    
    showVideoInfo(file) {
        const infoDisplay = document.getElementById('video-info-display');
        const nameSpan = document.getElementById('video-name');
        const sizeSpan = document.getElementById('video-size');
        const startBtn = document.getElementById('start-btn');
        
        // 显示文件信息
        nameSpan.textContent = file.name;
        sizeSpan.textContent = this.formatFileSize(file.size);
        
        // 显示信息区域
        infoDisplay.classList.remove('hidden');
        
        // 禁用开始按钮
        startBtn.disabled = true;
    }
    
    resetVideoStatus() {
        const statusText = document.getElementById('video-status-text');
        const progressContainer = document.getElementById('progress-container');
        const progressBar = document.getElementById('progress-bar');
        const startBtn = document.getElementById('start-btn');
        
        statusText.textContent = '正在加载视频...';
        statusText.className = 'loading';
        progressContainer.classList.remove('hidden');
        progressBar.style.width = '0%';
        startBtn.disabled = true;
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    setupVideoLoadingListeners() {
        const statusText = document.getElementById('video-status-text');
        const progressBar = document.getElementById('progress-bar');
        const startBtn = document.getElementById('start-btn');
        
        // 监听加载进度
        this.videoPlayer.addEventListener('progress', () => {
            if (this.videoPlayer.buffered.length > 0) {
                const bufferedEnd = this.videoPlayer.buffered.end(this.videoPlayer.buffered.length - 1);
                const duration = this.videoPlayer.duration;
                if (duration > 0) {
                    const progress = (bufferedEnd / duration) * 100;
                    progressBar.style.width = progress + '%';
                    
                    // 只要有缓冲就允许开始
                    if (!this.videoReady && bufferedEnd > 0) {
                        this.videoReady = true;
                        statusText.textContent = '视频已就绪，可以开始记录';
                        statusText.className = 'ready';
                        startBtn.disabled = false;
                    }
                }
            }
        });
        
        // 监听可以播放事件
        this.videoPlayer.addEventListener('canplay', () => {
            if (!this.videoReady) {
                this.videoReady = true;
                statusText.textContent = '视频已就绪，可以开始记录';
                statusText.className = 'ready';
                progressBar.style.width = '100%';
                startBtn.disabled = false;
            }
        });
        
        // 监听元数据加载完成
        this.videoPlayer.addEventListener('loadedmetadata', () => {
            if (!this.videoReady) {
                statusText.textContent = '视频元数据加载完成';
            }
        });
        
        // 监听错误
        this.videoPlayer.addEventListener('error', (e) => {
            statusText.textContent = '视频加载失败，请检查文件格式';
            statusText.className = 'error';
            console.error('视频加载错误:', e);
        });
    }
    
    startTimeUpdate() {
        // 每100毫秒更新一次显示时间
        this.timeUpdateInterval = setInterval(() => {
            if (this.videoPlayer && !this.videoPlayer.paused) {
                this.updateTimeDisplay();
            }
        }, 100);
    }
    
    onVideoTimeUpdate() {
        this.currentVideoTime = Math.floor(this.videoPlayer.currentTime);
        this.updateTimeDisplay();
    }
    
    updateTimeDisplay() {
        const timeDisplay = document.getElementById('video-current-time');
        if (timeDisplay) {
            timeDisplay.textContent = this.formatTime(this.currentVideoTime);
        }
    }
    
    startRecording() {
        // 获取球队信息
        this.homeTeam.name = document.getElementById('home-team-name').value || '主队';
        this.awayTeam.name = document.getElementById('away-team-name').value || '客队';
        
        // 获取球员号码
        const homePlayersInput = document.getElementById('home-players').value;
        const awayPlayersInput = document.getElementById('away-players').value;
        
        if (!homePlayersInput || !awayPlayersInput) {
            alert('请输入双方球队的球员号码');
            return;
        }
        
        this.homeTeam.players = homePlayersInput.split(',').map(p => p.trim()).filter(p => p);
        this.awayTeam.players = awayPlayersInput.split(',').map(p => p.trim()).filter(p => p);
        
        if (this.homeTeam.players.length === 0 || this.awayTeam.players.length === 0) {
            alert('每支球队至少需要一名球员');
            return;
        }
        
        // 检查视频是否已选择
        if (!this.videoFile) {
            alert('请选择视频文件');
            return;
        }
        
        // 更新界面显示
        this.updateDisplayNames();
        
        // 创建球员按钮
        this.createPlayerButtons();
        
        // 切换界面
        document.getElementById('setup-panel').classList.add('hidden');
        document.getElementById('main-panel').classList.remove('hidden');
        
        // 添加视频时间更新监听
        this.videoPlayer.addEventListener('timeupdate', () => this.onVideoTimeUpdate());
        this.videoPlayer.addEventListener('seeked', () => this.onVideoTimeUpdate());
        
        // 自动播放视频
        this.videoPlayer.play().catch(e => {
            console.log('自动播放被阻止，请手动点击播放');
        });
    }
    
    updateDisplayNames() {
        document.getElementById('display-home-name').textContent = this.homeTeam.name;
        document.getElementById('display-away-name').textContent = this.awayTeam.name;
        document.getElementById('recording-home-name').textContent = this.homeTeam.name;
        document.getElementById('recording-away-name').textContent = this.awayTeam.name;
    }
    
    createPlayerButtons() {
        const homeContainer = document.getElementById('home-player-selector');
        const awayContainer = document.getElementById('away-player-selector');
        
        homeContainer.innerHTML = '';
        awayContainer.innerHTML = '';
        
        // 创建主队球员按钮
        this.homeTeam.players.forEach(player => {
            const btn = document.createElement('button');
            btn.className = 'player-btn';
            btn.textContent = player;
            btn.addEventListener('click', (e) => this.selectPlayer(player, 'home', e.target));
            homeContainer.appendChild(btn);
        });
        
        // 创建客队球员按钮
        this.awayTeam.players.forEach(player => {
            const btn = document.createElement('button');
            btn.className = 'player-btn';
            btn.textContent = player;
            btn.addEventListener('click', (e) => this.selectPlayer(player, 'away', e.target));
            awayContainer.appendChild(btn);
        });
    }
    
    selectPlayer(player, team, target) {
        // 如果点击的是当前已选中的球员，则取消选择
        if (this.selectedPlayer === player && this.selectedTeam === team) {
            this.cancelEventSelection(team);
            return;
        }
        
        this.selectedPlayer = player;
        this.selectedTeam = team;
        
        // 更新按钮状态
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        target.classList.add('active');
        
        // 启用对应球队的事件按钮
        const teamName = team === 'home' ? this.homeTeam.name : this.awayTeam.name;
        const panelId = team === 'home' ? 'home-event-panel' : 'away-event-panel';
        const playerId = team === 'home' ? 'home-selected-player' : 'away-selected-player';
        
        // 禁用另一队的事件按钮
        const otherTeam = team === 'home' ? 'away' : 'home';
        this.disableEventButtons(otherTeam);
        document.querySelectorAll(`#${otherTeam}-player-selector .player-btn`).forEach(btn => {
            btn.classList.remove('active');
        });
        
        // 启用当前队的事件按钮
        document.getElementById(playerId).textContent = `${player}号`;
        this.enableEventButtons(team);
    }
    
    enableEventButtons(team) {
        const panelId = team === 'home' ? 'home-event-panel' : 'away-event-panel';
        const panel = document.getElementById(panelId);
        panel.querySelectorAll('button').forEach(btn => {
            btn.disabled = false;
        });
        panel.classList.add('active');
    }
    
    disableEventButtons(team) {
        const panelId = team === 'home' ? 'home-event-panel' : 'away-event-panel';
        const panel = document.getElementById(panelId);
        const playerId = team === 'home' ? 'home-selected-player' : 'away-selected-player';
        panel.querySelectorAll('.event-btn, .cancel-btn').forEach(btn => {
            btn.disabled = true;
        });
        document.getElementById(playerId).textContent = '选择球员';
        panel.classList.remove('active');
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    recordEvent(eventType, team) {
        // 使用传入的team参数或当前选中的team
        const targetTeam = team || this.selectedTeam;
        if (!this.selectedPlayer || !targetTeam) return;
        
        // 如果是编辑模式，更新现有事件
        if (this.editingEventId) {
            this.updateEvent(this.editingEventId, eventType);
            return;
        }
        
        // 获取当前视频时间（精确到秒）
        const currentTime = Math.floor(this.videoPlayer.currentTime);
        
        const event = {
            id: Date.now(),
            timestamp: currentTime,
            formattedTime: this.formatTime(currentTime),
            quarter: this.currentQuarter,
            team: targetTeam,
            teamName: targetTeam === 'home' ? this.homeTeam.name : this.awayTeam.name,
            player: this.selectedPlayer,
            eventType: eventType,
            eventName: this.getEventName(eventType),
            value: this.getEventValue(eventType)
        };
        
        this.events.push(event);
        
        // 更新比分
        if (eventType.startsWith('score-')) {
            this.updateScore(event.team, event.value);
        }
        
        // 更新犯规统计
        if (eventType === 'foul') {
            this.updateFoulCount(event.team, event.player);
        }
        
        // 更新事件列表
        this.updateEventsList();
        
        // 自动保存
        this.saveData();
        
        // 不取消选择，方便连续记录同一球员
    }
    
    updateFoulCount(team, player) {
        if (!this.playerFouls[team][player]) {
            this.playerFouls[team][player] = 0;
        }
        this.playerFouls[team][player]++;
        
        // 更新显示
        const counterId = team === 'home' ? 'home-foul-counter' : 'away-foul-counter';
        const counter = document.getElementById(counterId);
        if (counter) {
            counter.querySelector('span').textContent = this.playerFouls[team][player];
        }
        
        // 如果达到5次犯规，提示
        if (this.playerFouls[team][player] >= 5) {
            alert(`${this.selectedTeam === 'home' ? this.homeTeam.name : this.awayTeam.name} ${player}号 已${this.playerFouls[team][player]}犯！`);
        }
    }
    
    getEventName(eventType) {
        const names = {
            'score-1': '罚球得分',
            'score-2': '两分球',
            'score-3': '三分球',
            'reb-off': '前场篮板',
            'reb-def': '后场篮板',
            'assist': '助攻',
            'steal': '抢断',
            'block': '盖帽',
            'turnover': '失误',
            'foul': '犯规'
        };
        return names[eventType] || eventType;
    }
    
    getEventValue(eventType) {
        if (eventType === 'score-1') return 1;
        if (eventType === 'score-2') return 2;
        if (eventType === 'score-3') return 3;
        return 0;
    }
    
    updateScore(team, points) {
        const scoreElement = document.getElementById(team === 'home' ? 'home-score' : 'away-score');
        const currentScore = parseInt(scoreElement.textContent);
        scoreElement.textContent = currentScore + points;
    }
    
    updateEventsList() {
        // 如果有弹窗打开，更新弹窗内容
        const modal = document.getElementById('events-modal');
        if (modal && !modal.classList.contains('hidden')) {
            this.updateEventsModal();
        }
    }
    
    editEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;
        
        // 设置编辑模式
        this.editingEventId = eventId;
        this.selectedPlayer = event.player;
        this.selectedTeam = event.team;
        
        // 选中对应的球员按钮
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.textContent === event.player) {
                const parentId = btn.parentElement.id;
                if ((event.team === 'home' && parentId === 'home-player-selector') ||
                    (event.team === 'away' && parentId === 'away-player-selector')) {
                    btn.classList.add('active');
                }
            }
        });
        
        // 启用对应球队的事件按钮
        this.enableEventButtons(event.team);
        this.disableEventButtons(event.team === 'home' ? 'away' : 'home');
        
        // 更新显示
        const playerId = event.team === 'home' ? 'home-selected-player' : 'away-selected-player';
        document.getElementById(playerId).textContent = `${event.player}号 (修改中)`;
        
        // 高亮正在编辑的事件
        this.updateEventsList();
        
        // 提示用户
        alert('请点击右侧的事件按钮来修改类型，或点击取消放弃修改');
    }
    
    updateEvent(eventId, newEventType) {
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return;
        
        const oldEvent = this.events[eventIndex];
        
        // 回滚旧事件的统计
        if (oldEvent.eventType.startsWith('score-')) {
            const scoreElement = document.getElementById(oldEvent.team === 'home' ? 'home-score' : 'away-score');
            const currentScore = parseInt(scoreElement.textContent);
            scoreElement.textContent = Math.max(0, currentScore - oldEvent.value);
        }
        if (oldEvent.eventType === 'foul') {
            this.playerFouls[oldEvent.team][oldEvent.player]--;
            this.updateFoulDisplay(oldEvent.team);
        }
        
        // 更新事件
        const newValue = this.getEventValue(newEventType);
        this.events[eventIndex] = {
            ...oldEvent,
            eventType: newEventType,
            eventName: this.getEventName(newEventType),
            value: newValue
        };
        
        // 应用新事件的统计
        if (newEventType.startsWith('score-')) {
            this.updateScore(oldEvent.team, newValue);
        }
        if (newEventType === 'foul') {
            this.updateFoulCount(oldEvent.team, oldEvent.player);
        }
        
        // 退出编辑模式
        this.editingEventId = null;
        
        // 更新显示
        this.updateEventsList();
        
        // 自动保存
        this.saveData();
        
        // 重置选择
        this.cancelEventSelection(oldEvent.team);
    }
    
    updateFoulDisplay(team) {
        const counterId = team === 'home' ? 'home-foul-counter' : 'away-foul-counter';
        const counter = document.getElementById(counterId);
        if (counter) {
            const totalFouls = Object.values(this.playerFouls[team]).reduce((a, b) => a + b, 0);
            counter.querySelector('span').textContent = totalFouls;
        }
    }
    
    deleteEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;
        
        if (!confirm(`确定要删除这条记录吗？\n${event.teamName} ${event.player}号 ${event.eventName}`)) {
            return;
        }
        
        // 如果是得分事件，需要减去分数
        if (event.eventType.startsWith('score-')) {
            const scoreElement = document.getElementById(event.team === 'home' ? 'home-score' : 'away-score');
            const currentScore = parseInt(scoreElement.textContent);
            scoreElement.textContent = Math.max(0, currentScore - event.value);
        }
        
        // 如果是犯规事件，减少犯规计数
        if (event.eventType === 'foul') {
            if (this.playerFouls[event.team][event.player]) {
                this.playerFouls[event.team][event.player]--;
                this.updateFoulDisplay(event.team);
            }
        }
        
        // 删除事件
        this.events = this.events.filter(e => e.id !== eventId);
        this.updateEventsList();
        
        // 自动保存
        this.saveData();
    }
    
    cancelEventSelection(team) {
        this.selectedPlayer = null;
        this.selectedTeam = null;
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // 禁用对应球队的事件按钮
        if (team) {
            this.disableEventButtons(team);
        } else {
            // 如果没有指定球队，禁用所有
            this.disableEventButtons('home');
            this.disableEventButtons('away');
        }
    }
    
    exportData() {
        if (this.events.length === 0) {
            alert('没有记录任何事件');
            return;
        }
        
        // 计算统计数据
        const stats = this.calculateStats();
        
        // 准备导出数据
        const exportData = {
            matchInfo: {
                homeTeam: this.homeTeam.name,
                awayTeam: this.awayTeam.name,
                homeScore: parseInt(document.getElementById('home-score').textContent),
                awayScore: parseInt(document.getElementById('away-score').textContent),
                currentQuarter: this.currentQuarter,
                exportTime: new Date().toISOString(),
                totalEvents: this.events.length,
                videoFileName: this.videoFile ? this.videoFile.name : null
            },
            playerStats: stats,
            playerFouls: this.playerFouls,
            events: this.events.sort((a, b) => {
                // 先按节次排序，再按时间排序
                if (a.quarter !== b.quarter) {
                    return String(a.quarter).localeCompare(String(b.quarter));
                }
                return a.timestamp - b.timestamp;
            })
        };
        
        // 下载JSON文件
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `篮球技术统计_${this.homeTeam.name}_vs_${this.awayTeam.name}_${new Date().toLocaleDateString()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    calculateStats() {
        const stats = {
            home: {},
            away: {}
        };
        
        // 初始化球员统计
        this.homeTeam.players.forEach(player => {
            stats.home[player] = {
                team: this.homeTeam.name,
                number: player,
                points: 0,
                fgm: 0,
                fga: 0,
                tpm: 0,
                tpa: 0,
                ftm: 0,
                fta: 0,
                rebounds: 0,
                offensiveRebounds: 0,
                defensiveRebounds: 0,
                assists: 0,
                steals: 0,
                blocks: 0,
                turnovers: 0
            };
        });
        
        this.awayTeam.players.forEach(player => {
            stats.away[player] = {
                team: this.awayTeam.name,
                number: player,
                points: 0,
                fgm: 0,
                fga: 0,
                tpm: 0,
                tpa: 0,
                ftm: 0,
                fta: 0,
                rebounds: 0,
                offensiveRebounds: 0,
                defensiveRebounds: 0,
                assists: 0,
                steals: 0,
                blocks: 0,
                turnovers: 0
            };
        });
        
        // 统计事件
        this.events.forEach(event => {
            const teamStats = event.team === 'home' ? stats.home : stats.away;
            const playerStats = teamStats[event.player];
            
            if (!playerStats) return;
            
            switch (event.eventType) {
                case 'score-1':
                    playerStats.points += 1;
                    playerStats.ftm += 1;
                    playerStats.fta += 1;
                    break;
                case 'score-2':
                    playerStats.points += 2;
                    playerStats.fgm += 1;
                    playerStats.fga += 1;
                    break;
                case 'score-3':
                    playerStats.points += 3;
                    playerStats.fgm += 1;
                    playerStats.fga += 1;
                    playerStats.tpm += 1;
                    playerStats.tpa += 1;
                    break;
                case 'reb-off':
                    playerStats.rebounds += 1;
                    playerStats.offensiveRebounds += 1;
                    break;
                case 'reb-def':
                    playerStats.rebounds += 1;
                    playerStats.defensiveRebounds += 1;
                    break;
                case 'assist':
                    playerStats.assists += 1;
                    break;
                case 'steal':
                    playerStats.steals += 1;
                    break;
                case 'block':
                    playerStats.blocks += 1;
                    break;
                case 'turnover':
                    playerStats.turnovers += 1;
                    break;
            }
        });
        
        return stats;
    }
    
    resetGame() {
        if (confirm('确定要重置比赛吗？所有数据将被清空。')) {
            this.events = [];
            this.currentVideoTime = 0;
            this.selectedPlayer = null;
            this.selectedTeam = null;
            this.videoReady = false;
            
            // 停止视频
            if (this.videoPlayer) {
                this.videoPlayer.pause();
                this.videoPlayer.src = '';
            }
            
            document.getElementById('home-score').textContent = '0';
            document.getElementById('away-score').textContent = '0';
            document.getElementById('video-current-time').textContent = '00:00';
            
            // 禁用所有事件按钮
            this.disableEventButtons('home');
            this.disableEventButtons('away');
            
            document.querySelectorAll('.player-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // 清空视频文件选择
            document.getElementById('video-file').value = '';
            const videoInfo = document.getElementById('video-info-display');
            if (videoInfo) videoInfo.classList.add('hidden');
            document.getElementById('start-btn').disabled = true;
            
            // 清除保存的数据
            this.clearSavedData();
            
            // 返回设置界面
            document.getElementById('main-panel').classList.add('hidden');
            document.getElementById('setup-panel').classList.remove('hidden');
        }
    }
}

// 初始化
const stats = new BasketballStats();
