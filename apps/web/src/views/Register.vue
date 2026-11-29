<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { registerSchema, fieldErrors } from '@repo/validation';
import { useAuthStore } from '@/stores/auth';

import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';

const auth = useAuthStore();
const router = useRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const errors = ref({});
const error = ref('');
const loading = ref(false);

async function submit() {
    error.value = '';
    errors.value = {};

    // Validate on the client first for instant feedback
    const parsed = registerSchema.safeParse({
        name: name.value,
        email: email.value,
        password: password.value,
    });

    if (!parsed.success) {
        errors.value = fieldErrors(parsed.error);
        return;
    }

    loading.value = true;

    try {
        // Use the normalized values (trimmed name, lowercased email)
        await auth.register(parsed.data.email, parsed.data.name, parsed.data.password);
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
               Create new account
            </template>

            <template #content>
                <form
                    class="flex flex-col gap-6"
                    novalidate
                    @submit.prevent="submit"
                >
                    <div class="flex flex-col items-end gap-2 mt-2">
                        <div class="w-128 max-w-full flex flex-col gap-2">
                            <div class="flex flex-col gap-1">
                                <InputText
                                    v-model="name"
                                    placeholder="Name"
                                    autocomplete="name"
                                    :invalid="!!errors.name"
                                    fluid
                                />

                                <small
                                    v-if="errors.name"
                                    class="text-red-300"
                                >
                                    {{ errors.name }}
                                </small>
                            </div>

                            <div class="flex flex-col gap-1">
                                <InputText
                                    v-model="email"
                                    placeholder="Email"
                                    autocomplete="email"
                                    :invalid="!!errors.email"
                                    fluid
                                />

                                <small
                                    v-if="errors.email"
                                    class="text-red-300"
                                >
                                    {{ errors.email }}
                                </small>
                            </div>

                            <div class="flex flex-col gap-1">
                                <Password
                                    v-model="password"
                                    :feedback="false"
                                    placeholder="Password"
                                    autocomplete="new-password"
                                    :invalid="!!errors.password"
                                    fluid
                                />

                                <small
                                    v-if="errors.password"
                                    class="text-red-300"
                                >
                                    {{ errors.password }}
                                </small>
                            </div>
                        </div>

                        <small
                            v-if="error"
                            class="text-red-300"
                        >
                            {{ error }}
                        </small>
                    </div>

                    <div class="flex justify-between gap-2">
                        <RouterLink to="/login">
                            <Button
                                type="button"
                                label="Already have an account?"
                                severity="secondary"
                                variant="text"
                            />
                        </RouterLink>
                        <Button
                            type="submit"
                            label="Register"
                            :loading="loading"
                        />
                    </div>
                </form>
            </template>
        </Card>
    </div>
</template>
