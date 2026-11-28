<script setup>
import { ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { request } from '@/api.js';

import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';

const props = defineProps({ id: String });

const auth = useAuthStore();

const name = ref('');
const error = ref('');
const saved = ref(false);
const loading = ref(false);

watch(
    () => props.id,
    async () => {
        try {
            const user = await request(`/users/${props.id}`);
            name.value = user.name;

        } catch (err) {
            error.value = err.message;
        }
    },
    { immediate: true }
);

async function save() {
    error.value = '';
    saved.value = false;
    loading.value = true;

    try {
        const updated = await request(`/users/${props.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ name: name.value }),
        });

        if (updated.id === auth.user.id) {
            auth.user.name = updated.name;
        }

        saved.value = true;

    } catch (err) {
        error.value = err.message;

    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="flex justify-center">
        <Card class="max-w-full">
            <template #title>
                User settings
            </template>

            <template #content>
                <form
                    class="flex flex-col items-end gap-6 mt-2"
                    @submit.prevent="save"
                >
                    <div class="w-128 max-w-full flex flex-col items-end gap-2">
                        <InputText
                            v-model="name"
                            placeholder="Name"
                            autocomplete="name"
                            fluid
                        />

                        <p
                            v-if="error"
                            class="text-sm text-red-300"
                        >
                            {{ error }}
                        </p>

                        <p
                            v-if="saved"
                            class="text-sm text-green-300"
                        >
                            Saved
                        </p>
                    </div>

                    <Button
                        type="submit"
                        label="Spara"
                        :loading="loading"
                    />
                </form>
            </template>
        </Card>
    </div>
</template>
