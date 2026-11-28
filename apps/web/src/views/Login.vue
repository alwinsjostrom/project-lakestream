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

async function submit() {
    error.value = '';
    loading.value = true;

    try {
        await auth.login(email.value, password.value);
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
        <Card class="max-w-full">
            <template #title>
                Sign in user
            </template>

            <template #content>
                <form
                    class="flex flex-col gap-6"
                    @submit.prevent="submit('login')"
                >
                    <div class="flex flex-col items-end gap-2 mt-2">
                        <div class="w-128 max-w-full flex flex-col gap-2">
                            <InputText
                                v-model="email"
                                type="email"
                                placeholder="Email"
                                autocomplete="email"
                                fluid
                            />
                            <Password
                                v-model="password"
                                :feedback="false"
                                placeholder="Password"
                                autocomplete="current-password"
                                fluid
                            />
                        </div>

                        <p
                            v-if="error"
                            class="text-sm text-red-300"
                        >
                            {{ error }}
                        </p>
                    </div>

                    <div class="flex justify-between gap-2">
                        <RouterLink to="/register">
                            <Button
                                type="button"
                                label="No account yet?"
                                severity="secondary"
                                variant="text"
                            />
                        </RouterLink>
                        <Button
                            type="submit"
                            label="Sign in"
                            :loading="loading"
                        />
                    </div>
                </form>
            </template>
        </Card>
    </div>
</template>
