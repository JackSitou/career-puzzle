const CareerPuzzleApp = {
  store: AppState,
  currentView: null,
  currentViewName: '',

  // Routes that require authentication
  authRoutes: ['chat', 'map', 'detail', 'resume', 'interview', 'profile', 'onboarding'],

  // Routes that should redirect to chat if already logged in
  guestRoutes: ['login'],

  init() {
    // Load user data if logged in
    if (AuthService.isLoggedIn()) {
      this.store.loadUserData();
    }

    // Listen for route changes
    window.addEventListener('hashchange', () => this._handleRoute());

    // Initial route
    this._handleRoute();

    // Subscribe to state changes for nav updates
    this.store.subscribe(() => {
      this._updateNav();
    });
  },

  _handleRoute() {
    const hash = window.location.hash || '#/login';
    const match = hash.match(/^#\/(\w+)(?:\/(.*))?$/);

    let route = 'login';
    let params = {};

    if (match) {
      route = match[1];
      if (match[2]) {
        params.id = match[2];
      }
    }

    // Auth checks
    const isAuthRoute = this.authRoutes.includes(route);
    const isGuestRoute = this.guestRoutes.includes(route);

    if (isAuthRoute && !AuthService.isLoggedIn()) {
      window.location.hash = '#/login';
      return;
    }

    if (isGuestRoute && AuthService.isLoggedIn()) {
      window.location.hash = '#/chat';
      return;
    }

    // Default logged-in users without majors to onboarding
    if (route === 'chat' && AuthService.isLoggedIn()) {
      const user = this.store.getState().user;
      if (!user?.majors || user.majors.length === 0) {
        window.location.hash = '#/onboarding';
        return;
      }
    }

    this._renderView(route, params);
  },

  _renderView(route, params) {
    const app = document.getElementById('app');
    app.innerHTML = '';

    let view;
    switch (route) {
      case 'login':
        view = new LoginView(this.store);
        break;
      case 'onboarding':
        view = new OnboardingView(this.store);
        break;
      case 'chat':
        view = new ChatView(this.store);
        break;
      case 'map':
        view = new MapView(this.store);
        break;
      case 'detail':
        view = new DetailView(this.store, params);
        break;
      case 'resume':
        view = new ResumeView(this.store);
        break;
      case 'interview':
        view = new InterviewView(this.store);
        break;
      case 'profile':
        view = new ProfileView(this.store);
        break;
      default:
        view = new LoginView(this.store);
    }

    this.currentView = view;
    this.currentViewName = route;

    // Create view container
    const viewContainer = document.createElement('div');
    viewContainer.className = 'view-content';
    app.appendChild(viewContainer);

    // Render view
    Promise.resolve(view.render(viewContainer)).then(() => {
      if (view.onMount) {
        Promise.resolve(view.onMount()).catch(err => {
          console.error('View onMount error:', err);
        });
      }

      // Add bottom nav for authenticated routes (except onboarding)
      if (this.authRoutes.includes(route) && route !== 'onboarding') {
        const nav = BottomNav.render(route);
        app.appendChild(nav);
      }
    });
  },

  _updateNav() {
    // Re-render nav if on an auth route
    if (this.authRoutes.includes(this.currentViewName) && this.currentViewName !== 'onboarding') {
      const existingNav = document.querySelector('.bottom-nav');
      if (existingNav) {
        const newNav = BottomNav.render(this.currentViewName);
        existingNav.replaceWith(newNav);
      }
    }
  }
};

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  CareerPuzzleApp.init();
});
