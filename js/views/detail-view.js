class DetailView {
  constructor(store, params = {}) {
    this.store = store;
    this.pieceId = params.id;
  }

  async render(container) {
    await CareerDataService.load();
    const pieceInfo = CareerDataService.getBlockInfo(this.pieceId);
    const state = this.store.getState();
    const isUnlocked = !!state.unlockedBlocks[this.pieceId];

    const pieceName = pieceInfo ? `${pieceInfo.icon} ${pieceInfo.name}` : this.pieceId;
    const description = pieceInfo?.description || '';

    const experiences = state.experiences.filter(exp =>
      exp.blocks && exp.blocks.includes(this.pieceId)
    );

    container.innerHTML = `
      <div class="detail-view">
        <div class="header">
          <button class="btn btn-ghost back-btn" id="detail-back-btn">← 返回</button>
          <span class="header-title">${pieceName}</span>
        </div>

        <div class="detail-content" style="margin-top: var(--header-height);">
          ${isUnlocked ? `
            <div class="detail-card unlocked">
              <div class="detail-status">✨ 已点亮</div>
              <p class="detail-description">${description}</p>
            </div>

            <h3 class="detail-section-title">相关经历</h3>
            ${experiences.length > 0 ? `
              <div class="experience-list">
                ${experiences.map(exp => `
                  <div class="experience-card">
                    <div class="experience-tags">
                      ${(exp.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <p class="experience-content">${exp.content}</p>
                    <div class="experience-meta">${new Date(exp.created_at).toLocaleDateString('zh-CN')}</div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="empty-state">
                <div class="icon">📝</div>
                <p>暂无直接相关的经历记录</p>
              </div>
            `}
          ` : `
            <div class="detail-card locked">
              <div class="detail-status">🔒 未点亮</div>
              <p class="detail-description">${description}</p>
              <p class="detail-hint">去「记录」页添加一段相关经历，即可点亮这块拼图。</p>
            </div>
          `}
        </div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('detail-back-btn')?.addEventListener('click', () => {
      window.location.hash = '#/map';
    });
  }
}
