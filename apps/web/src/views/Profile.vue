<script setup>
import { ref, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { request } from '@/api.js';

import Avatar from 'primevue/avatar';
import Button from 'primevue/button';

const props = defineProps({ id: String });

const auth = useAuthStore();
const user = auth.user;
const isSuperadmin = auth.isSuperadmin;

const profile = ref(null);
const error = ref('');
const loading = ref(true);

async function load() {
    loading.value = true;
    error.value = '';
    profile.value = null;

    try {
        profile.value = await request(`/users/${props.id}`);

    } catch (err) {
        error.value = err.message;

    } finally {
        loading.value = false;
    }
}

watch(() => props.id, load, { immediate: true });

const canEdit = computed(() => user.id === profile.value?.id);
const initials = computed(() => profile.value?.name?.charAt(0).toUpperCase() ?? '');
</script>

<template>
    <div class="flex flex-col items-center gap-8 pt-16">
        <p v-if="loading">Loading...</p>
        <p v-else-if="error">{{ error }}</p>

        <template v-else>
            <Avatar
                :label="initials"
                size="xlarge"
                shape="circle"
            />

            <div class="flex flex-col items-center">
                <div class="flex items-center gap-2">
                    <h2>{{ profile.name }}</h2>

                    <RouterLink
                        v-if="canEdit"
                        :to="`/user/${profile.id}/settings`"
                    >
                        <Button
                            size="small"
                            severity="secondary"
                            rounded
                        >
                            <template #icon>
                                <i class="fa-solid fa-gear"></i>
                            </template>
                        </Button>
                    </RouterLink>
                </div>

                <p v-if="profile.email">
                    {{ profile.email }}
                </p>

                <p v-if="profile.role">
                    {{ profile.role }}
                </p>
            </div>
        </template>
    </div>
</template>
