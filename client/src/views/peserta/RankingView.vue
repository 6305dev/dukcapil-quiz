<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold tracking-tight text-[#111111]">Peringkat</h1>

    <select
      v-model="selectedQuizId"
      @change="fetchRanking"
      class="nb-input h-11 w-full px-3.5 text-sm font-bold text-[#111111]"
    >
      <option value="">Semua Kuis</option>
      <option v-for="q in quizzes" :key="q.id" :value="q.id">{{ q.judul }}</option>
    </select>

    <RankingTable
      :items="ranking"
      :loading="loading"
      :highlight-user-id="auth.user?.id"
      :mask-nik="true"
      :compact="true"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import RankingTable from '@/components/RankingTable.vue';

const auth = useAuthStore();
const ranking = ref([]);
const quizzes = ref([]);
const selectedQuizId = ref('');
const loading = ref(true);

async function fetchRanking() {
  loading.value = true;
  try {
    const params = selectedQuizId.value ? { quiz_id: selectedQuizId.value } : {};
    const { data } = await api.get('/ranking', { params });
    const rows = Array.isArray(data.ranking) ? [...data.ranking] : [];
    rows.sort((a, b) => {
      const aGroup = Number(a.total_attempt || 0) === 1 ? 0 : 1;
      const bGroup = Number(b.total_attempt || 0) === 1 ? 0 : 1;
      if (aGroup !== bGroup) return aGroup - bGroup;

      const scoreDiff = Number(b.skor_tertinggi || 0) - Number(a.skor_tertinggi || 0);
      if (scoreDiff !== 0) return scoreDiff;

      const timeDiff = Number(a.waktu_tercepat ?? Infinity) - Number(b.waktu_tercepat ?? Infinity);
      if (timeDiff !== 0) return timeDiff;

      const attemptDiff = Number(a.total_attempt || 0) - Number(b.total_attempt || 0);
      if (attemptDiff !== 0) return attemptDiff;

      const aFinished = a.attempt_terbaru ? new Date(a.attempt_terbaru).getTime() : Infinity;
      const bFinished = b.attempt_terbaru ? new Date(b.attempt_terbaru).getTime() : Infinity;
      return aFinished - bFinished;
    });
    ranking.value = rows.map((row, idx) => ({
      ...row,
      rank: idx + 1
    }));
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get('/quizzes/active');
    quizzes.value = data.quizzes || [];
  } catch {
    // ignore
  }
  await fetchRanking();
});
</script>
