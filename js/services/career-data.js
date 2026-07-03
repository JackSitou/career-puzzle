const CareerDataService = {
  data: null,

  async load() {
    if (this.data) return this.data;

    try {
      const response = await ApiService.getCareerData();
      this.data = response;
      return response;
    } catch (err) {
      console.error('Failed to load career data:', err);
      return { PUZZLE_PIECES: [], CAREER_BLOCKS: {}, MAJOR_OPTIONS: [], JOB_POSITIONS: [] };
    }
  },

  getBlocks() {
    return this.data?.CAREER_BLOCKS || {};
  },

  getPuzzlePieces() {
    return this.data?.PUZZLE_PIECES || [];
  },

  getMajorOptions() {
    return this.data?.MAJOR_OPTIONS || [];
  },

  getJobPositions() {
    return this.data?.JOB_POSITIONS || [];
  },

  getBlockInfo(pieceId) {
    const pieces = this.getPuzzlePieces();
    return pieces.find(p => p.id === pieceId) || null;
  }
};
