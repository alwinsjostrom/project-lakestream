import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

import HomeView from '@/views/Home.vue';
import LoginView from '@/views/Login.vue';
import RegisterView from '@/views/Register.vue';

import ProfileView from '@/views/Profile.vue';

import AdminUsersView from '@/views/admin/Users.vue';

const routes = [
    {
        path: '/',
        component: HomeView,
    },
    {
        path: '/login',
        component: LoginView,
    },
    {
        path: '/register',
        component: RegisterView,
    },
    {
        path: '/user/:id/profile',
        component: ProfileView,
        props: true,
        meta: { requiresAuth: true },
    },
    {
        path: '/admin/users',
        component: AdminUsersView,
        meta: { requiresAuth: true, requiresSuperadmin: true },
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        redirect: (to) => '/',
    },
];

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

const guestOnly = ['/login', '/register'];

router.beforeEach((to) => {
    const auth = useAuthStore();

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
        return '/login';
    }

    if (to.meta.requiresSuperadmin && !auth.isSuperadmin) {
        return '/';
    }

    if (guestOnly.includes(to.path) && auth.isAuthenticated) {
        return '/';
    }
});
