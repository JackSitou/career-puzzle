const ChatMessage = {
  render(message, isUser = false) {
    const div = document.createElement('div');
    div.className = `message ${isUser ? 'user' : 'ai'}`;

    const avatar = isUser ? '👤' : '🧩';
    const tagsHtml = message.tags && message.tags.length > 0
      ? `<div class="tags">${message.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>`
      : '';

    div.innerHTML = `
      <div class="message-avatar">${avatar}</div>
      <div class="message-bubble">
        <div>${this._formatText(message.text)}</div>
        ${tagsHtml}
      </div>
    `;

    return div;
  },

  _formatText(text) {
    return text.replace(/\n/g, '<br>');
  }
};
