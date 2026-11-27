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
            <template #title>
                User account
            </template>

            <template #content>
                <form
                    class="flex flex-col gap-6"
                    @submit.prevent="submit('login')"
                >
                    <div class="flex flex-col items-end gap-2 mt-2">
                        <div class="flex gap-2">
                            <InputText
                                v-model="email"
                                type="email"
                                placeholder="Email"
                                autocomplete="email"
                            />
                            <Password
                                v-model="password"
                                :feedback="false"
                                placeholder="Password"
                                autocomplete="current-password"
                            />
                        </div>

                        <p
                            v-if="error"
                            class="text-sm text-red-300"
                        >
                            {{ error }}
                        </p>
                    </div>

                    <div class="flex justify-end gap-2">
                        <Button
                            type="button"
                            label="Register"
                            severity="secondary"
                            variant="text"
                            :disabled="loading"
                            @click="submit('register')"
                        />
                        <Button
                            type="submit"
                            label="Login"
                            :loading="loading"
                        />
                    </div>
                </form>
            </template>
        </Card>
    </div>
</template>
