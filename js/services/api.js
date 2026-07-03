const API_BASE_URL = window.location.origin.includes('localhost')
  ? 'http://localhost:3000/api'
  : '/api';

const ApiService = {
  async request(method, endpoint, body = null, auth = true) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (auth) {
      const token = AuthService.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const options = {
      method,
      headers
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `请求失败: ${response.status}`);
    }

    return data;
  },

  // Auth
  register: (email, password, name) => ApiService.request('POST', '/auth/register', { email, password, name }, false),
  login: (email, password) => ApiService.request('POST', '/auth/login', { email, password }, false),
  getMe: () => ApiService.request('GET', '/auth/me'),
  updateProfile: (profile) => ApiService.request('PUT', '/auth/me', profile),

  // Experiences
  getExperiences: () => ApiService.request('GET', '/experiences'),
  createExperience: (content) => ApiService.request('POST', '/experiences', { content }),
  deleteExperience: (id) => ApiService.request('DELETE', `/experiences/${id}`),

  // Blocks
  getUnlockedBlocks: () => ApiService.request('GET', '/blocks/unlocked'),
  getBlockStats: () => ApiService.request('GET', '/blocks/stats'),

  // Career data
  getCareerData: () => ApiService.request('GET', '/career-data', null, false),

  // Resumes
  generateResume: (positionId) => ApiService.request('POST', '/resumes/generate', { positionId }),
  getResumes: () => ApiService.request('GET', '/resumes'),
  generateInterview: (positionId) => ApiService.request('POST', '/resumes/interview', { positionId })
};
