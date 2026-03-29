const BASE_URL = 'http://localhost:3000';

export default {
  async getCocktails({ search, page = 1, limit = 10 } = {}) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    params.set('page', String(page));
    params.set('limit', String(limit));
    const response = await fetch(`${BASE_URL}/cocktails?${params}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getCocktail(id) {
    const response = await fetch(`${BASE_URL}/cocktails/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async createCocktail(data) {
    const response = await fetch(`${BASE_URL}/cocktails`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const body = await response.json();
      throw new Error(body.message || 'Something went wrong');
    }
    return response.json();
  },

  async updateCocktail(id, data) {
    const response = await fetch(`${BASE_URL}/cocktails/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const body = await response.json();
      throw new Error(body.message || 'Something went wrong');
    }
    return response.json();
  },
};
