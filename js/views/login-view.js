class LoginView {
  constructor(store) {
    this.store = store;
    this.isLogin = true;
  }

  render(container) {
    container.innerHTML = `
      <div class="login-view">
        <div class="login-logo">
          <div class="logo-icon animate-float">🧩</div>
          <h1>职业拼图</h1>
          <p>AI 职业认知镜子</p>
        </div>

        <form class="login-form" id="auth-form">
          <input type="email" class="input" id="email" placeholder="邮箱" required>
          <input type="password" class="input" id="password" placeholder="密码" required minlength="6">
          ${!this.isLogin ? `<input type="text" class="input" id="name" placeholder="你的名字或昵称" required>` : ''}
          <button type="submit" class="btn btn-primary btn-full" id="submit-btn">
            ${this.isLogin ? '登录' : '注册'}
          </button>
        </form>

        <div id="error-msg" class="error-message" style="display: none; margin-top: 16px;"></div>

        <div class="login-toggle">
          ${this.isLogin ? '还没有账号？' : '已有账号？'}
          <a id="toggle-mode">${this.isLogin ? '立即注册' : '去登录'}</a>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('toggle-mode').addEventListener('click', () => {
      this.isLogin = !this.isLogin;
      this.render(document.getElementById('app'));
    });

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await this._handleSubmit();
    });
  }

  async _handleSubmit() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const name = this.isLogin ? '' : document.getElementById('name').value.trim();

    const submitBtn = document.getElementById('submit-btn');
    const errorMsg = document.getElementById('error-msg');

    submitBtn.disabled = true;
    submitBtn.textContent = '处理中...';
    errorMsg.style.display = 'none';

    try {
      let result;
      if (this.isLogin) {
        result = await ApiService.login(email, password);
      } else {
        result = await ApiService.register(email, password, name);
      }

      AuthService.setToken(result.token);
      AuthService.setUser(result.user);
      AppState.setState({ user: result.user });

      // Load user data
      await AppState.loadUserData();

      // Check if user needs onboarding
      if (!result.user.majors || result.user.majors.length === 0) {
        window.location.hash = '#/onboarding';
      } else {
        window.location.hash = '#/chat';
      }
    } catch (err) {
      errorMsg.textContent = err.message;
      errorMsg.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = this.isLogin ? '登录' : '注册';
    }
  }
}
