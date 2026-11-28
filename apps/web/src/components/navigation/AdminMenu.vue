<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import Button from "primevue/button";
import Menu from "primevue/menu";

const router = useRouter();
const menu = ref();

const toggle = (event) => {
    menu.value.toggle(event);
};

const menuItems = ref([
    {
        label: "Users",
        icon: 'fa-solid fa-user-group',
        command: () => {
            router.push('/admin/users');
        },
    },
]);
</script>

<template>
    <Button
        type="button"
        severity="secondary"
        variant="text"
        aria-haspopup="true"
        aria-controls="admin_menu"
        @click="toggle"
        @keydown.enter.prevent="toggle"
        @keydown.space.prevent="toggle"
    >
        <template #icon>
            <i class="fa-solid fa-user-shield"></i>
        </template>
    </Button>

    <Menu
        ref="menu"
        id="admin_menu"
        :model="menuItems"
        popup
    />
</template>
