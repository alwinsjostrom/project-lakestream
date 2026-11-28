<script setup>
import { useAuthStore } from "@/stores/auth";
import { useRoute } from 'vue-router';

import AdminMenu from './AdminMenu.vue';
import ProfileMenu from './ProfileMenu.vue';

import Button from "primevue/button";

const auth = useAuthStore();
const route = useRoute();
</script>

<template>
    <header class="flex justify-between items-center px-6 py-4 border-b border-divider-secondary">
        <RouterLink to="/">
            <img
                src="/icon.svg"
                class="h-10 w-10"
            >
        </RouterLink>
        
        <nav class="flex items-center gap-6">
            <div class="flex items-center gap-2">
                <RouterLink to="/">
                    <Button
                        label="Home"
                        severity="secondary"
                        variant="text"
                    />
                </RouterLink>

                <RouterLink to="/about">
                    <Button
                        label="About"
                        severity="secondary"
                        variant="text"
                        :disabled="!auth.isAuthenticated"
                    />
                </RouterLink>

                <AdminMenu v-if="auth.isSuperadmin" />
            </div>

            <ProfileMenu v-if="auth.isAuthenticated" />
            <RouterLink
                v-else-if="route.path !== '/login'"
                to="/login"
            >
                <Button
                    label="Sign in"
                />
            </RouterLink>
        </nav>
    </header>
</template>
