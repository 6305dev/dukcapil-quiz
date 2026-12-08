<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-2xl font-extrabold text-slate-900">Ranking Global Peserta</h1>
          <span
            v-if="!loading && ranking.length > 0"
            class="inline-flex items-center rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900"
          >
            {{ ranking.length }} Peserta Berperingkat
          </span>
        </div>
        <p class="mt-1 text-sm text-slate-500">
          Kriteria peringkat: 1x Percobaan Didahulukan (Skor Tertinggi &rarr; Waktu Tercepat), peserta &gt;1x percobaan di urutan paling bawah.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <select
          v-model="selectedQuizId"
          @change="fetchRanking"
          class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="">Semua Quiz (Global)</option>
          <option v-for="q in quizzes" :key="q.id" :value="q.id">{{ q.judul }}</option>
        </select>

        <router-link
          :to="selectedQuizId ? { path: '/undian', query: { quiz_id: selectedQuizId } } : '/undian'"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-900 shadow-xs ring-1 ring-inset ring-slate-900/15 transition hover:bg-amber-300"
        >
          <Sparkles class="h-4 w-4" />
          Menu Undian
        </router-link>
      </div>
    </div>

    <RankingTable :items="ranking" :loading="loading" :mask-nik="false" :show-whatsapp="true" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/api';
import RankingTable from '@/components/RankingTable.vue';
import { Sparkles } from 'lucide-vue-next';

const ranking = ref([]);
const quizzes = ref([]);
const selectedQuizId = ref('');
const loading = ref(true);

async function fetchRanking() {
  loading.value = true;
  try {
    const params = selectedQuizId.value ? { quiz_id: selectedQuizId.value } : {};
    const { data } = await api.get('/admin/ranking', { params });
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
  const { data } = await api.get('/admin/quizzes');
  quizzes.value = data.quizzes || [];
  await fetchRanking();
});
</script>
