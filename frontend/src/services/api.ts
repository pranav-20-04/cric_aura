const BASE_URL = 'http://localhost:3005/api/v1';

export const api = {
  get: async (endpoint: string) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      const message = typeof result.message === 'object' ? JSON.stringify(result.message) : (result.message || result.error || 'API request failed');
      throw new Error(message);
    }
    return response.json();
  },
  post: async (endpoint: string, data: any) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(data),
    });
    
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = typeof result.error === 'object' ? JSON.stringify(result.error) : (result.message || result.error || 'API request failed');
      throw new Error(message);
    }
    return result;
  }
};
