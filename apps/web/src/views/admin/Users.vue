<script setup>
import { ref, onMounted } from 'vue';
import { request } from '@/api.js';

import Card from 'primevue/card';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';

const users = ref([]);
const error = ref('');
const loading = ref(true);

onMounted(async () => {
    try {
        users.value = await request('/admin/users');

    } catch (err) {
        error.value = err.message;

    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <p v-if="error">
        {{ error }}
    </p>

    <Card v-else>
        <template #title>
            Users
        </template>

        <template #content>
            <DataTable
                :value="users"
                :loading="loading"
            >
                <Column field="id" header="ID" />
                <Column field="name" header="Name" />
                <Column field="email" header="Email" />
                <Column field="role" header="Role" />

                <Column>
                    <template #body="{ data }">
                        <div class="flex justify-end">
                            <RouterLink :to="`/user/${data.id}/profile`">
                                <Button
                                    label="Profile"
                                    variant="text"
                                    severity="secondary"
                                >
                                    <i class="fa-solid fa-up-right-from-square"></i>
                                </Button>
                            </RouterLink>
                        </div>
                    </template>
                </Column>
            </DataTable>
        </template>
    </Card>
</template>
