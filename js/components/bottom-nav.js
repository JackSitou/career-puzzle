const BottomNav = {
  render(activeView = 'chat') {
    const nav = document.createElement('nav');
    nav.className = 'bottom-nav';

    const items = [
      { id: 'chat', icon: '💬', label: '记录' },
      { id: 'map', icon: '🗺️', label: '版图' },
      { id: 'resume', icon: '📄', label: '简历' },
      { id: 'interview', icon: '🎯', label: '面试' }
    ];

    items.forEach(item => {
      const btn = document.createElement('button');
      btn.className = `nav-item ${item.id === activeView ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="nav-icon">${item.icon}</span>
        <span>${item.label}</span>
      `;
      btn.addEventListener('click', () => {
        window.location.hash = `#/${item.id}`;
      });
      nav.appendChild(btn);
    });

    return nav;
  }
};
