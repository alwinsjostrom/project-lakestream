<script setup>
import { useAuthStore } from "@/stores/auth";
import { useRouter } from 'vue-router';
import { computed } from 'vue';

import AdminMenu from './AdminMenu.vue';

import Button from "primevue/button";
import Avatar from "primevue/Avatar";

const auth = useAuthStore();
const router = useRouter();

const user = auth.user;

const handleLogout = async () => {
    await auth.logout();
    router.push('/login');
};

const initials = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? '');
</script>

<template>
    <header class="flex justify-between items-center px-6 py-4 border-b border-divider-secondary">
        <RouterLink to="/">
            <img
                src="/icon.svg"
                class="h-10 w-10"
            >
        </RouterLink>
        
        <nav class="flex items-center gap-2">
            <RouterLink to="/">
                <Button
                    label="Home"
                    severity="secondary"
                    :disabled="!auth.isAuthenticated"
                />
            </RouterLink>

            <RouterLink to="/about">
                <Button
                    label="About"
                    severity="secondary"
                    :disabled="!auth.isAuthenticated"
                />
            </RouterLink>

            <AdminMenu v-if="auth.isSuperadmin" />

            <Button
                v-if="auth.isAuthenticated"
                label="Log out"
                severity="danger"
                @click="handleLogout"
            />

            <Avatar
                v-if="user"
                :label="initials"
                size="large"
                shape="circle"
            />
        </nav>
    </header>
</template>
