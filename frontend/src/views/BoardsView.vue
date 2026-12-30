<script setup>
import { ref, onMounted } from 'vue';

const boards = ref([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const response = await fetch('/api/v1/boards');
    if (!response.ok) throw new Error('Nie udało się pobrać tablic');
    boards.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <h1>Moje tablice</h1>

  <p v-if="loading">Ładowanie...</p>
  <p v-else-if="error">{{ error }}</p>
  <p v-else-if="boards.length === 0">Nie masz jeszcze żadnej tablicy.</p>

  <ul v-else>
    <li v-for="board in boards" :key="board.id">
      <RouterLink :to="`/boards/${board.id}`">{{ board.title }}</RouterLink>
    </li>
  </ul>
</template>