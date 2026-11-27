<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';

const auth = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function submit(mode) {
    error.value = '';
    loading.value = true;

    try {
        if (mode === 'register') {
            await auth.register(email.value, password.value);

        } else {
            await auth.login(email.value, password.value);
        }

        router.push('/');

    } catch (err) {
        error.value = err.message;

    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="flex justify-center">
        <Card>
            <template #content>
                <form
                    class="flex flex-col gap-4"
                    @submit.prevent="submit('login')"
                >
                    <div class="flex gap-2">
                        <InputText
                            v-model="email"
                            type="email"
                            placeholder="E-post"
                            autocomplete="email"
                        />
                        <Password
                            v-model="password"
                            :feedback="false"
                            placeholder="Lösenord"
                            autocomplete="current-password"
                        />
                    </div>

                    <p v-if="error">
                        {{ error }}
                    </p>

                    <div class="flex justify-end gap-2">
                        <Button
                            type="submit"
                            label="Logga in"
                            :loading="loading"
                        />
                        <Button
                            type="button"
                            label="Registrera"
                            severity="secondary"
                            :disabled="loading"
                            @click="submit('register')"
                        />
                    </div>
                </form>
            </template>
        </Card>
    </div>
</template>
