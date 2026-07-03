const MapRenderer = {
  render(containerId, pieces, unlockedPieces, onPieceClick) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || width;
    const size = Math.min(width, height);
    const viewBoxSize = 300;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'career-map-svg');
    svg.setAttribute('viewBox', `0 0 ${viewBoxSize} ${viewBoxSize}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.width = `${size}px`;
    svg.style.height = `${size}px`;

    const defs = this._createDefs();
    svg.appendChild(defs);

    const cols = 3;
    const rows = 3;
    const padding = 20;
    const gap = 12;
    const pieceSize = (viewBoxSize - padding * 2 - gap * (cols - 1)) / cols;
    const r = 16;

    // Background grid connectors
    this._drawConnectors(svg, padding, gap, pieceSize, cols, rows, viewBoxSize);

    pieces.forEach((piece, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = padding + col * (pieceSize + gap);
      const y = padding + row * (pieceSize + gap);
      const isUnlocked = !!unlockedPieces[piece.id];

      this._drawPuzzlePiece(svg, piece, x, y, pieceSize, r, isUnlocked, onPieceClick);
    });

    container.innerHTML = '';
    container.appendChild(svg);
  },

  _createDefs() {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    const unlockedGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    unlockedGrad.setAttribute('id', 'pieceUnlocked');
    unlockedGrad.setAttribute('x1', '0%');
    unlockedGrad.setAttribute('y1', '0%');
    unlockedGrad.setAttribute('x2', '100%');
    unlockedGrad.setAttribute('y2', '100%');

    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', '#E07A4D');

    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', '#E9986F');

    unlockedGrad.appendChild(stop1);
    unlockedGrad.appendChild(stop2);
    defs.appendChild(unlockedGrad);

    const lockedGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    lockedGrad.setAttribute('id', 'pieceLocked');
    lockedGrad.setAttribute('x1', '0%');
    lockedGrad.setAttribute('y1', '0%');
    lockedGrad.setAttribute('x2', '100%');
    lockedGrad.setAttribute('y2', '100%');

    const lstop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    lstop1.setAttribute('offset', '0%');
    lstop1.setAttribute('stop-color', '#F0EDE8');

    const lstop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    lstop2.setAttribute('offset', '100%');
    lstop2.setAttribute('stop-color', '#E3E0DA');

    lockedGrad.appendChild(lstop1);
    lockedGrad.appendChild(lstop2);
    defs.appendChild(lockedGrad);

    const shadow = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    shadow.setAttribute('id', 'pieceShadow');
    shadow.setAttribute('x', '-20%');
    shadow.setAttribute('y', '-20%');
    shadow.setAttribute('width', '140%');
    shadow.setAttribute('height', '140%');

    const feDropShadow = document.createElementNS('http://www.w3.org/2000/svg', 'feDropShadow');
    feDropShadow.setAttribute('dx', '0');
    feDropShadow.setAttribute('dy', '2');
    feDropShadow.setAttribute('stdDeviation', '3');
    feDropShadow.setAttribute('flood-color', 'rgba(0,0,0,0.12)');

    shadow.appendChild(feDropShadow);
    defs.appendChild(shadow);

    return defs;
  },

  _drawConnectors(svg, padding, gap, pieceSize, cols, rows, viewBoxSize) {
    const connectorGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    connectorGroup.setAttribute('class', 'puzzle-connectors');

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = padding + col * (pieceSize + gap);
        const y = padding + row * (pieceSize + gap);
        const cx = x + pieceSize / 2;
        const cy = y + pieceSize / 2;

        // Horizontal connectors
        if (col < cols - 1) {
          const nextX = x + pieceSize + gap;
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', cx + pieceSize / 2);
          line.setAttribute('y1', cy);
          line.setAttribute('x2', nextX + pieceSize / 2);
          line.setAttribute('y2', cy);
          line.setAttribute('stroke', '#E3E0DA');
          line.setAttribute('stroke-width', '4');
          line.setAttribute('stroke-dasharray', '6 4');
          connectorGroup.appendChild(line);
        }

        // Vertical connectors
        if (row < rows - 1) {
          const nextY = y + pieceSize + gap;
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', cx);
          line.setAttribute('y1', cy + pieceSize / 2);
          line.setAttribute('x2', cx);
          line.setAttribute('y2', nextY + pieceSize / 2);
          line.setAttribute('stroke', '#E3E0DA');
          line.setAttribute('stroke-width', '4');
          line.setAttribute('stroke-dasharray', '6 4');
          connectorGroup.appendChild(line);
        }
      }
    }

    svg.appendChild(connectorGroup);
  },

  _drawPuzzlePiece(svg, piece, x, y, size, r, isUnlocked, onPieceClick) {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('class', `puzzle-piece-group ${isUnlocked ? 'unlocked' : 'locked'}`);
    group.setAttribute('data-piece-id', piece.id);

    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', size);
    rect.setAttribute('height', size);
    rect.setAttribute('rx', r);
    rect.setAttribute('ry', r);
    rect.setAttribute('class', `puzzle-piece-shape ${isUnlocked ? 'unlocked' : 'locked'}`);
    rect.setAttribute('fill', isUnlocked ? 'url(#pieceUnlocked)' : 'url(#pieceLocked)');
    rect.setAttribute('filter', isUnlocked ? 'url(#pieceShadow)' : '');
    group.appendChild(rect);

    const centerX = x + size / 2;
    const centerY = y + size / 2;

    if (isUnlocked) {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      icon.setAttribute('x', centerX);
      icon.setAttribute('y', centerY - 10);
      icon.setAttribute('class', 'puzzle-piece-icon');
      icon.textContent = piece.icon;
      group.appendChild(icon);

      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', centerX);
      label.setAttribute('y', centerY + 16);
      label.setAttribute('class', 'puzzle-piece-label');
      label.textContent = piece.name;
      group.appendChild(label);

      group.addEventListener('click', () => onPieceClick(piece));
    } else {
      const lock = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      lock.setAttribute('x', centerX);
      lock.setAttribute('y', centerY + 4);
      lock.setAttribute('class', 'puzzle-piece-lock');
      lock.textContent = '🔒';
      group.appendChild(lock);
    }

    svg.appendChild(group);
  }
};
