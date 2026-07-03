class ChatView {
  constructor(store) {
    this.store = store;
    this.messageListEl = null;
    this.sending = false;
  }

  render(container) {
    container.innerHTML = `
      <div class="chat-view">
        <div class="chat-header">
          <div class="ai-avatar">🧩</div>
          <div class="ai-info">
            <h4>拼图助手</h4>
            <span>AI 在线</span>
          </div>
        </div>

        <div class="chat-messages" id="chat-messages"></div>

        <div class="input-area">
          <textarea class="input" id="chat-input" placeholder="分享一段你的实习或项目经历..." rows="1"></textarea>
          <button class="send-btn" id="send-btn">➤</button>
        </div>
      </div>
    `;
  }

  async onMount() {
    this.messageListEl = document.getElementById('chat-messages');
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this._sendMessage();
      }
    });

    sendBtn.addEventListener('click', () => this._sendMessage());

    // Load experiences as messages
    await this._renderMessages();

    // Add greeting if empty
    if (this.messageListEl.children.length === 0) {
      this._addAIMessage({
        text: '嗨！我是你的拼图助手 🧩\n\n跟我讲讲你最近的一段实习或项目经历吧，我会帮你归类记录，并点亮你的职业版图。',
        tags: []
      });
    }

    this._scrollToBottom();
  }

  async _renderMessages() {
    this.messageListEl.innerHTML = '';
    const experiences = this.store.getState().experiences;

    // Add greeting
    this._addAIMessage({
      text: '嗨！我是你的拼图助手 🧩\n\n跟我讲讲你最近的一段实习或项目经历吧，我会帮你归类记录，并点亮你的职业版图。',
      tags: []
    }, false);

    // Reverse to show oldest first
    [...experiences].reverse().forEach(exp => {
      this._addUserMessage(exp.content, false);
      this._addAIMessage({
        text: exp.ai_analysis?.replyText || '已记录',
        tags: exp.tags || []
      }, false);
    });
  }

  async _sendMessage() {
    if (this.sending) return;

    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    this.sending = true;
    input.value = '';
    input.style.height = 'auto';

    this._addUserMessage(text);

    const typingEl = TypingIndicator.render();
    this.messageListEl.appendChild(typingEl);
    this._scrollToBottom();

    try {
      const result = await ApiService.createExperience(text);

      typingEl.remove();

      this._addAIMessage({
        text: result.analysis.replyText + (result.analysis.insights ? '\n\n' + result.analysis.insights : ''),
        tags: result.analysis.tags || []
      });

      AppState.addExperience(result.experience);
    } catch (err) {
      typingEl.remove();
      this._addAIMessage({
        text: '抱歉，处理出错了：' + err.message + '\n请稍后重试 🙏',
        tags: []
      });
    } finally {
      this.sending = false;
    }
  }

  _addUserMessage(text, animate = true) {
    const msgEl = ChatMessage.render({ text, tags: [] }, true);
    if (!animate) msgEl.style.animation = 'none';
    this.messageListEl.appendChild(msgEl);
    this._scrollToBottom();
  }

  _addAIMessage(message, animate = true) {
    const msgEl = ChatMessage.render({ text: message.text, tags: message.tags || [] }, false);
    if (!animate) msgEl.style.animation = 'none';
    this.messageListEl.appendChild(msgEl);
    this._scrollToBottom();
  }

  _scrollToBottom() {
    setTimeout(() => {
      this.messageListEl.scrollTop = this.messageListEl.scrollHeight;
    }, 50);
  }
}
