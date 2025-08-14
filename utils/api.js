// API utility functions
const API_BASE_URL = 'http://localhost:5000/api';

// Generic fetch function with error handling
const apiFetch = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth API functions
export const authAPI = {
  register: (userData) => apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  login: (credentials) => apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  getCurrentUser: () => apiFetch('/auth/me', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
};

// User API functions
export const userAPI = {
  getCurrentUser: () => apiFetch('/users/me', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
  
  updateUser: (userData) => apiFetch('/users/me', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(userData),
  }),
  
  updateUserTier: (tier) => apiFetch('/users/me/tier', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({ tier }),
  }),
};

// Gym API functions
export const gymAPI = {
  getAllGyms: () => apiFetch('/gyms'),
  
  getGymById: (id) => apiFetch(`/gyms/${id}`),
  
  createGym: (gymData) => apiFetch('/gyms', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(gymData),
  }),
  
  updateGym: (id, gymData) => apiFetch(`/gyms/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(gymData),
  }),
  
  deleteGym: (id) => apiFetch(`/gyms/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
};

// Workout API functions
export const workoutAPI = {
  getWorkouts: () => apiFetch('/workouts', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
  
  getWorkoutById: (id) => apiFetch(`/workouts/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
  
  createWorkout: (workoutData) => apiFetch('/workouts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(workoutData),
  }),
  
  updateWorkout: (id, workoutData) => apiFetch(`/workouts/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(workoutData),
  }),
  
  deleteWorkout: (id) => apiFetch(`/workouts/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
  
  toggleWorkoutComplete: (id) => apiFetch(`/workouts/${id}/complete`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
};

// Challenge API functions
export const challengeAPI = {
  getAllChallenges: () => apiFetch('/challenges'),
  
  getChallengeById: (id) => apiFetch(`/challenges/${id}`),
  
  createChallenge: (challengeData) => apiFetch('/challenges', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(challengeData),
  }),
  
  updateChallenge: (id, challengeData) => apiFetch(`/challenges/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(challengeData),
  }),
  
  deleteChallenge: (id) => apiFetch(`/challenges/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
  
  joinChallenge: (id) => apiFetch(`/challenges/${id}/join`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  }),
};