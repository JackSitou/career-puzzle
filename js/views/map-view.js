class MapView {
  constructor(store) {
    this.store = store;
  }

  async render(container) {
    const careerData = await CareerDataService.load();
    const pieces = careerData.PUZZLE_PIECES || [];
    const state = this.store.getState();
    const unlocked = state.unlockedBlocks || {};
    const stats = state.blockStats || {};

    const unlockedCount = Object.keys(unlocked).length;
    const totalCount = pieces.length;

    container.innerHTML = `
      <div class="map-view">
        <div class="header">
          <span class="header-title">职业版图</span>
        </div>

        <div class="map-stats" style="margin-top: var(--header-height);">
          <div class="stat-card">
            <span class="stat-number">${unlockedCount}</span>
            <span class="stat-label">已点亮</span>
          </div>
          <div class="stat-card">
            <span class="stat-number">${totalCount}</span>
            <span class="stat-label">总拼图</span>
          </div>
          <div class="stat-card">
            <span class="stat-number">${state.experiences.length}</span>
            <span class="stat-label">经历</span>
          </div>
        </div>

        <div class="map-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${(unlockedCount / totalCount) * 100}%"></div>
          </div>
          <span class="progress-text">${Math.round((unlockedCount / totalCount) * 100)}%</span>
        </div>

        <div id="map-container" class="map-container"></div>

        <div class="map-legend">
          <p>💡 每次记录一段经历，就会点亮对应的拼图。点击已点亮的拼图可查看相关经历。</p>
        </div>
      </div>
    `;

    // Render puzzle map
    MapRenderer.render(
      'map-container',
      pieces,
      unlocked,
      (piece) => {
        window.location.hash = `#/detail/${piece.id}`;
      }
    );

    // Re-render on state changes
    this.unsubscribe = this.store.subscribe(() => {
      const newState = this.store.getState();
      const newUnlocked = newState.unlockedBlocks || {};
      if (JSON.stringify(newUnlocked) !== JSON.stringify(unlocked)) {
        this.render(container);
      }
    });
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}
