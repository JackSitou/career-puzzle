const AppState = {
  state: {
    user: AuthService.getUser(),
    experiences: [],
    unlockedBlocks: {},
    blockStats: {},
    currentView: 'login',
    messages: []
  },

  listeners: new Set(),

  setState(patch) {
    Object.assign(this.state, patch);
    this._notify();
  },

  getState() {
    return this.state;
  },

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  },

  _notify() {
    this.listeners.forEach(cb => cb(this.state));
  },

  async loadUserData() {
    if (!AuthService.isLoggedIn()) return;

    try {
      const [userRes, expRes, blocksRes, statsRes] = await Promise.all([
        ApiService.getMe(),
        ApiService.getExperiences(),
        ApiService.getUnlockedBlocks(),
        ApiService.getBlockStats()
      ]);

      const unlockedMap = {};
      blocksRes.unlocked.forEach(item => {
        unlockedMap[item.block_id] = item;
      });

      this.setState({
        user: userRes.user,
        experiences: expRes.experiences,
        unlockedBlocks: unlockedMap,
        blockStats: statsRes.stats
      });

      AuthService.setUser(userRes.user);
    } catch (err) {
      console.error('Failed to load user data:', err);
      const msg = err.message || '';
      if (msg.includes('令牌') || msg.includes('用户不存在') || msg.includes('token') || msg.includes('unauthorized') || msg.includes('未授权')) {
        AuthService.logout();
        window.location.hash = '#/login';
      }
    }
  },

  addExperience(exp) {
    const experiences = [exp, ...this.state.experiences];

    // Update unlocked blocks
    const unlockedBlocks = { ...this.state.unlockedBlocks };
    (exp.blocks || []).forEach(blockId => {
      if (!unlockedBlocks[blockId]) {
        unlockedBlocks[blockId] = {
          block_id: blockId,
          unlocked_at: new Date().toISOString()
        };
      }
    });

    this.setState({ experiences, unlockedBlocks });
  },

  removeExperience(expId) {
    this.setState({
      experiences: this.state.experiences.filter(exp => exp.id !== expId)
    });
  }
};
