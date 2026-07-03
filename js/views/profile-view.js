class ProfileView {
  constructor(store) {
    this.store = store;
  }

  async render(container) {
    const state = this.store.getState();
    const user = state.user || {};
    const majors = user.majors || [];
    const careerData = await CareerDataService.load();
    const majorMap = {};
    careerData.MAJOR_OPTIONS.forEach(m => majorMap[m.id] = m);

    const totalExperiences = state.experiences.length;
    const totalUnlocked = Object.keys(state.unlockedBlocks).length;

    const totalPieces = (careerData.PUZZLE_PIECES || []).length;

    container.innerHTML = `
      <div class="profile-view">
        <div class="header">
          <span class="header-title">我的</span>
        </div>

        <div class="profile-header" style="margin-top: var(--header-height);">
          <div class="avatar">${this._getAvatarText(user.name)}</div>
          <h2>${user.name || '未命名用户'}</h2>
          <p>${user.email || ''}</p>
        </div>

        <div class="profile-section">
          <h3>职业版图</h3>
          <div class="card" style="margin-bottom: var(--space-md);">
            <div style="display: flex; justify-content: space-around; text-align: center;">
              <div>
                <div style="font-size: 32px; font-weight: 700; color: var(--accent);">${totalExperiences}</div>
                <div style="font-size: 13px; color: var(--muted);">记录经历</div>
              </div>
              <div>
                <div style="font-size: 32px; font-weight: 700; color: var(--accent2);">${totalUnlocked}</div>
                <div style="font-size: 13px; color: var(--muted);">点亮拼图</div>
              </div>
              <div>
                <div style="font-size: 32px; font-weight: 700; color: var(--major-tech);">${totalPieces}</div>
                <div style="font-size: 13px; color: var(--muted);">总拼图</div>
              </div>
            </div>
          </div>
        </div>

        <div class="profile-section">
          <h3>我的方向</h3>
          <div style="display: flex; flex-wrap: wrap; gap: var(--space-sm); margin-bottom: var(--space-md);">
            ${majors.length > 0 ? majors.map(id => {
              const major = majorMap[id];
              if (!major) return '';
              return `<span class="tag" style="font-size: 14px; padding: 8px 16px;">${major.icon} ${major.name}</span>`;
            }).join('') : '<span style="color: var(--muted); font-size: 14px;">尚未选择方向</span>'}
          </div>
          <button class="btn btn-secondary btn-full" id="edit-majors-btn">
            重新选择方向
          </button>
        </div>

        <div class="profile-section">
          <h3>账号</h3>
          <button class="btn btn-ghost btn-full" id="logout-btn" style="color: #E74C3C; border: 1px solid var(--rule);">
            退出登录
          </button>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('edit-majors-btn')?.addEventListener('click', () => {
      window.location.hash = '#/onboarding';
    });

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      if (confirm('确定要退出登录吗？')) {
        AuthService.logout();
        window.location.hash = '#/login';
      }
    });
  }

  _getAvatarText(name) {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  }
}
