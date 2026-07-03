class InterviewView {
  constructor(store) {
    this.store = store;
    this.selectedPosition = null;
    this.questions = [];
  }

  async render(container) {
    const positions = CareerDataService.getJobPositions();

    container.innerHTML = `
      <div class="interview-view">
        <div class="header">
          <span class="header-title">面试准备</span>
        </div>

        <div class="resume-form" style="margin-top: var(--header-height);">
          <label>选择目标岗位</label>
          <select class="input" id="interview-position-select" style="margin-bottom: 12px;">
            <option value="">请选择岗位...</option>
            ${positions.map(pos => `<option value="${pos.id}">${pos.name}</option>`).join('')}
          </select>

          <button class="btn btn-primary btn-full" id="generate-interview-btn" disabled>
            AI 生成面试题
          </button>
        </div>

        <div id="interview-result"></div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const select = document.getElementById('interview-position-select');
    const generateBtn = document.getElementById('generate-interview-btn');

    select.addEventListener('change', (e) => {
      this.selectedPosition = e.target.value;
      generateBtn.disabled = !this.selectedPosition;
    });

    generateBtn.addEventListener('click', () => this._generateInterview());
  }

  async _generateInterview() {
    if (!this.selectedPosition) return;

    const result = document.getElementById('interview-result');
    result.innerHTML = `
      <div style="text-align: center; padding: 40px;">
        <div class="loading-spinner" style="margin: 0 auto 16px;"></div>
        <p style="color: var(--muted);">AI 正在根据你的经历生成面试题...</p>
      </div>
    `;

    try {
      const data = await ApiService.generateInterview(this.selectedPosition);
      this.questions = data.questions || [];
      this._renderQuestions(data.position);
    } catch (err) {
      result.innerHTML = `<div class="error-message">生成失败：${err.message}</div>`;
    }
  }

  _renderQuestions(positionName) {
    const result = document.getElementById('interview-result');

    if (this.questions.length === 0) {
      result.innerHTML = `
        <div class="empty-state">
          <div class="icon">🎯</div>
          <p>暂无面试题</p>
        </div>
      `;
      return;
    }

    const typeLabels = {
      experience: '经历深挖',
      thinking: '思维认知',
      scenario: '情景模拟'
    };

    const typeColors = {
      experience: 'var(--accent)',
      thinking: 'var(--accent2)',
      scenario: 'var(--major-others)'
    };

    result.innerHTML = `
      <div style="margin-bottom: 16px;">
        <h3 style="font-size: 16px; margin-bottom: 4px;">${positionName} - 模拟面试</h3>
        <p style="font-size: 13px; color: var(--muted); margin: 0;">共 ${this.questions.length} 道题，建议每道题用 STAR 法则准备 1-2 分钟回答</p>
      </div>

      <div class="question-list">
        ${this.questions.map((q, i) => `
          <div class="question-card" style="border-left-color: ${typeColors[q.type] || 'var(--accent)'}">
            <div class="question-number" style="font-size: 12px; color: var(--muted); margin-bottom: 8px;">问题 ${i + 1}</div>
            <span class="type-tag" style="background: ${(typeColors[q.type] || 'var(--accent)')}20; color: ${typeColors[q.type] || 'var(--accent)'};">
              ${typeLabels[q.type] || '综合'}
            </span>
            <h4>${q.question}</h4>
            <div class="suggested-answer">
              <strong>回答思路：</strong>${q.suggestedAnswer}
            </div>
            ${q.matchedExperience ? `
              <div class="matched-exp">
                💡 建议结合经历：${q.matchedExperience}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>

      <button class="btn btn-secondary btn-full" id="regenerate-btn" style="margin-top: 8px;">
        🔄 重新生成
      </button>
    `;

    document.getElementById('regenerate-btn')?.addEventListener('click', () => {
      this._generateInterview();
    });
  }
}
