class OnboardingView {
  constructor(store) {
    this.store = store;
    this.selectedMajors = [];
    this.userName = '';
  }

  async render(container) {
    const careerData = await CareerDataService.load();
    const majorOptions = careerData.MAJOR_OPTIONS;

    container.innerHTML = `
      <div class="onboarding-view">
        <div class="onboarding-step">
          <h2>你好！</h2>
          <p>让我们先了解一下你的背景，为你生成专属的职业版图</p>
        </div>

        <div class="name-input">
          <label>怎么称呼你？</label>
          <input type="text" class="input" id="user-name" placeholder="输入你的名字或昵称" maxlength="20" value="${this.store.getState().user?.name || ''}">
        </div>

        <div class="onboarding-step">
          <h3>你的专业/兴趣方向</h3>
          <p>选择 1-2 个最相关的方向（至少选1个）</p>
        </div>

        <div class="major-grid" id="major-grid">
          ${majorOptions.map(major => `
            <div class="select-card" data-major="${major.id}">
              <div class="select-icon">${major.icon}</div>
              <div class="select-info">
                <h4>${major.name}</h4>
                <p>职业探索方向</p>
              </div>
              <div class="check-mark">✓</div>
            </div>
          `).join('')}
        </div>

        <button class="btn btn-primary btn-full" id="confirm-btn" disabled>
          生成我的职业版图
        </button>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const nameInput = document.getElementById('user-name');
    nameInput.addEventListener('input', (e) => {
      this.userName = e.target.value.trim();
    });

    const majorGrid = document.getElementById('major-grid');
    majorGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.select-card');
      if (!card) return;

      const majorId = card.dataset.major;
      const index = this.selectedMajors.indexOf(majorId);

      if (index > -1) {
        this.selectedMajors.splice(index, 1);
        card.classList.remove('selected');
      } else {
        if (this.selectedMajors.length < 2) {
          this.selectedMajors.push(majorId);
          card.classList.add('selected');
        }
      }

      this._updateConfirmButton();
    });

    document.getElementById('confirm-btn').addEventListener('click', async () => {
      if (this.selectedMajors.length === 0) return;

      const name = document.getElementById('user-name').value.trim();

      try {
        await ApiService.updateProfile({ name, majors: this.selectedMajors });
        await AppState.loadUserData();
        window.location.hash = '#/chat';
      } catch (err) {
        alert('保存失败：' + err.message);
      }
    });
  }

  _updateConfirmButton() {
    const btn = document.getElementById('confirm-btn');
    btn.disabled = this.selectedMajors.length === 0;
  }
}
