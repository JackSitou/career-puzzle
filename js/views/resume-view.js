class ResumeView {
  constructor(store) {
    this.store = store;
    this.selectedPosition = null;
    this.currentResume = null;
    this.editable = false;
  }

  async render(container) {
    const positions = CareerDataService.getJobPositions();

    container.innerHTML = `
      <div class="resume-view">
        <div class="header">
          <span class="header-title">简历生成</span>
          <span class="header-action" id="history-link">历史</span>
        </div>

        <div class="resume-form">
          <label>选择目标岗位</label>
          <select class="input" id="position-select" style="margin-bottom: 12px;">
            <option value="">请选择岗位...</option>
            ${positions.map(pos => `<option value="${pos.id}">${pos.name}</option>`).join('')}
          </select>

          <button class="btn btn-primary btn-full" id="generate-btn" disabled>
            AI 生成简历
          </button>
        </div>

        <div id="resume-result"></div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const select = document.getElementById('position-select');
    const generateBtn = document.getElementById('generate-btn');

    select.addEventListener('change', (e) => {
      this.selectedPosition = e.target.value;
      generateBtn.disabled = !this.selectedPosition;
    });

    generateBtn.addEventListener('click', () => this._generateResume());

    document.getElementById('history-link')?.addEventListener('click', () => {
      this._showHistory();
    });
  }

  async _generateResume() {
    if (!this.selectedPosition) return;

    const result = document.getElementById('resume-result');
    result.innerHTML = `
      <div style="text-align: center; padding: 40px;">
        <div class="loading-spinner" style="margin: 0 auto 16px;"></div>
        <p style="color: var(--muted);">AI 正在分析你的经历并优化表达...</p>
      </div>
    `;

    try {
      const data = await ApiService.generateResume(this.selectedPosition);
      this.currentResume = data.resume;
      this.editable = false;
      this._renderResume();
    } catch (err) {
      result.innerHTML = `<div class="error-message">生成失败：${err.message}</div>`;
    }
  }

  _renderResume() {
    if (!this.currentResume) return;

    const resume = this.currentResume;
    const result = document.getElementById('resume-result');

    result.innerHTML = `
      <div class="resume-editor">
        <h3>${resume.userName || this.store.getState().user?.name || '求职者'} - 求职简历</h3>
        <p class="target-position">目标岗位：${resume.target_position}</p>

        <div class="resume-section">
          <h4>个人总结</h4>
          ${this.editable ? `
            <div class="resume-field">
              <textarea id="edit-summary">${resume.summary}</textarea>
            </div>
          ` : `<p>${resume.summary}</p>`}
        </div>

        <div class="resume-section">
          <h4>核心经历</h4>
          ${(resume.experiences || []).map((exp, i) => `
            <div class="resume-item-card">
              <h5>${exp.title}</h5>
              <div class="meta">${exp.period}</div>
              ${this.editable ? `
                <div class="resume-field">
                  <textarea id="edit-exp-${i}">${exp.description}</textarea>
                </div>
              ` : `<p>${exp.description}</p>`}
              <div style="margin-top: 8px;">
                ${(exp.highlights || []).map(h => `<span class="tag tag-green" style="font-size: 12px;">${h}</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="resume-section">
          <h4>技能标签</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${(resume.skills || []).map(skill => `<span class="tag">${skill}</span>`).join('')}
          </div>
        </div>
      </div>

      <div style="margin-top: 16px; display: flex; gap: 12px;">
        <button class="btn btn-secondary btn-full" id="edit-resume-btn">
          ${this.editable ? '完成编辑' : '✏️ 编辑'}
        </button>
        <button class="btn btn-primary btn-full" id="copy-resume-btn">
          📋 复制文本
        </button>
      </div>
    `;

    document.getElementById('edit-resume-btn')?.addEventListener('click', () => {
      if (this.editable) {
        this._saveEdits();
      }
      this.editable = !this.editable;
      this._renderResume();
    });

    document.getElementById('copy-resume-btn')?.addEventListener('click', () => {
      const text = this._extractText();
      navigator.clipboard.writeText(text).then(() => {
        alert('简历内容已复制到剪贴板！');
      }).catch(() => {
        alert('复制失败，请手动复制');
      });
    });
  }

  _saveEdits() {
    if (!this.currentResume) return;

    const summary = document.getElementById('edit-summary')?.value;
    if (summary) this.currentResume.summary = summary;

    (this.currentResume.experiences || []).forEach((exp, i) => {
      const textarea = document.getElementById(`edit-exp-${i}`);
      if (textarea) exp.description = textarea.value;
    });
  }

  _extractText() {
    const r = this.currentResume;
    return `${r.userName || this.store.getState().user?.name || '求职者'} - 求职简历
目标岗位：${r.target_position}

个人总结：
${r.summary}

核心经历：
${(r.experiences || []).map(exp => `
${exp.title} | ${exp.period}
${exp.description}
亮点：${(exp.highlights || []).join('、')}
`).join('\n')}

技能标签：${(r.skills || []).join('、')}
`;
  }

  async _showHistory() {
    try {
      const data = await ApiService.getResumes();
      const result = document.getElementById('resume-result');
      result.innerHTML = `
        <h3 style="margin-bottom: 16px;">历史简历</h3>
        <div class="experience-list">
          ${data.resumes.length > 0 ? data.resumes.map(r => `
            <div class="experience-card card-hover" data-id="${r.id}" style="cursor: pointer;">
              <div style="font-weight: 600;">${r.target_position}</div>
              <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">
                ${new Date(r.created_at).toLocaleDateString('zh-CN')}
              </div>
            </div>
          `).join('') : `
            <div class="empty-state">
              <div class="icon">📄</div>
              <p>还没有生成过简历</p>
            </div>
          `}
        </div>
      `;

      document.querySelectorAll('[data-id]').forEach(card => {
        card.addEventListener('click', async () => {
          try {
            const res = await fetch(`${API_BASE_URL}/resumes/${card.dataset.id}`, {
              headers: { 'Authorization': `Bearer ${AuthService.getToken()}` }
            });
            const data = await res.json();
            this.currentResume = {
              ...data.resume.content,
              target_position: data.resume.target_position,
              position_id: data.resume.position_id
            };
            this.editable = false;
            this._renderResume();
          } catch (err) {
            alert('加载失败');
          }
        });
      });
    } catch (err) {
      alert('获取历史失败：' + err.message);
    }
  }
}
