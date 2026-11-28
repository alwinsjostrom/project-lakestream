<script setup>
import { ref, onMounted } from 'vue';

import Card from 'primevue/card';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';

const users = ref([]);
const error = ref('');
const loading = ref(true);

onMounted(async () => {
    try {
        const res = await fetch('/api/admin/users');
        const data = await res.json().catch(() => null);

        if (!res.ok) throw new Error(data?.error ?? 'Something went wrong');

        users.value = data;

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
            </DataTable>
        </template>
    </Card>
</template>
