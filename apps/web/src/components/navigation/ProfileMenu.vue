<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from "@/stores/auth";

import Avatar from "primevue/Avatar";
import Menu from "primevue/menu";
import Button from "primevue/Button";

const router = useRouter();
const auth = useAuthStore();
const user = auth.user;

const handleLogout = async () => {
    await auth.logout();
    router.push('/login');
};

const menu = ref();
const toggle = (event) => {
    menu.value.toggle(event);
};

const menuItems = ref([
    {
        label: user.name,
        items: [
            {
                label: 'Go to profile',
                icon: '',
                command: () => {
                    router.push(`/user/${user.id}/profile`);
                },
            },
        ],
    },
]);

const initials = computed(() => user?.name?.charAt(0).toUpperCase() ?? '');
</script>

<template>
    <Avatar
        :label="initials"
        shape="circle"
        class="cursor-pointer"
        role="button"
        tabindex="0"
        aria-haspopup="true"
        aria-controls="profile_menu"
        aria-label="Open profile menu"
        @click="toggle"
        @keydown.enter.prevent="toggle"
        @keydown.space.prevent="toggle"
    />

    <Menu
        ref="menu"
        id="profile_menu"
        :model="menuItems"
        popup
    >
        <template #end>
            <div class="p-2">
                <Button
                    label="Sign out"
                    size="small"
                    severity="danger"
                    fluid
                    @click="handleLogout"
                />
            </div>
        </template>
    </Menu>
</template>
