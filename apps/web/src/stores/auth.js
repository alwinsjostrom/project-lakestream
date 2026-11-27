import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

async function request(path, options = {}) {
    const res = await fetch(`/api${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) throw new Error(data?.error ?? 'Something went wrong');

    return data;
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref(null);
    const isAuthenticated = computed(() => user.value !== null);

    async function fetchUser() {
        try {
            user.value = await request('/me');

        } catch {
            user.value = null;
        }
    }

    async function login(email, password) {
        user.value = await request('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    }

    async function register(email, password) {
        await request('/register', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        await login(email, password);
    }

    async function logout() {
        await request('/logout', { method: 'POST' });
        user.value = null;
    }

    return { user, isAuthenticated, fetchUser, login, register, logout };
});
