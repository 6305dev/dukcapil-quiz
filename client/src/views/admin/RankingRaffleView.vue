<template>
  <div class="relative min-h-dvh overflow-x-hidden bg-[#FFFDF7] text-[#111111]">
    <!-- Confetti Overlay Canvas -->
    <canvas
      ref="confettiCanvas"
      class="pointer-events-none fixed inset-0 z-[70] h-full w-full"
    />

    <!-- Subtle Decorative Background Pattern -->
    <div
      class="pointer-events-none fixed inset-0 opacity-25"
      style="background-image: radial-gradient(#111111 1px, transparent 1px); background-size: 24px 24px;"
    />

    <!-- Compact Tablet-Friendly Header -->
    <header class="sticky top-0 z-30 border-b-2 border-[#111111] bg-[#FFFDF7]/95 backdrop-blur-xs">
      <div class="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-2.5 px-3 py-2 sm:px-5">
        <!-- Left: Title + Event Logos -->
        <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFD84D] shadow-[2px_2px_0px_#111111]"
          >
            <Trophy class="h-5 w-5 text-[#111111]" :stroke-width="2.5" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h1 class="truncate text-sm font-black leading-tight tracking-tight sm:text-base md:text-lg">
                Undian Peserta Kuis
              </h1>
              <span
                class="hidden rounded-md border border-[#111111] bg-[#A3F7BF] px-2 py-0.5 text-[10px] font-black text-[#111111] sm:inline-block"
              >
                {{ poolBadgeLabel }}
              </span>
            </div>
            <p class="hidden truncate text-[11px] font-semibold text-neutral-500 sm:block">
              Kuis Dukcapil &bull; Mode Admin
            </p>
          </div>

          <!-- Compact Event Logos (Tablet & Desktop) -->
          <div
            class="ml-1 hidden items-center gap-2 rounded-xl border-2 border-[#111111] bg-white px-2.5 py-1 shadow-[2px_2px_0px_#111111] md:flex"
          >
            <img :src="hut61Logo" alt="HUT ke-61 Tapin" class="h-7 w-auto object-contain select-none" />
            <span class="h-5 w-0.5 rounded-full bg-[#111111]/20" />
            <img :src="tapinMajuLogo" alt="Tapin Maju" class="h-7 w-auto object-contain select-none" />
          </div>
        </div>

        <!-- Right: Touch-Friendly Action Controls -->
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <!-- Privacy Mask Toggle -->
          <button
            type="button"
            @click="maskSensitive = !maskSensitive"
            :title="maskSensitive ? 'Tampilkan NIK & WA Lengkap' : 'Samarkan NIK & WA'"
            class="nb-btn inline-flex h-10 items-center justify-center gap-1.5 px-2.5 text-xs font-extrabold text-[#111111] sm:px-3"
            :class="maskSensitive ? 'bg-white hover:bg-[#FFFBEB]' : 'bg-[#FDE68A] hover:bg-[#FFD84D]'"
          >
            <EyeOff v-if="maskSensitive" class="h-4 w-4 shrink-0" :stroke-width="2.4" />
            <Eye v-else class="h-4 w-4 shrink-0" :stroke-width="2.4" />
            <span class="hidden md:inline">{{ maskSensitive ? 'Sensor NIK' : 'NIK Tampil' }}</span>
          </button>

          <!-- Mute Toggle -->
          <button
            type="button"
            @click="toggleMute"
            :title="isMuted ? 'Nyalakan Suara' : 'Matikan Suara'"
            class="nb-btn flex h-10 w-10 items-center justify-center bg-white text-[#111111] hover:bg-[#FFFBEB]"
          >
            <VolumeX v-if="isMuted" class="h-4 w-4 text-red-600" :stroke-width="2.5" />
            <Volume2 v-else class="h-4 w-4" :stroke-width="2.5" />
          </button>

          <!-- Refresh -->
          <button
            type="button"
            :disabled="isDrawing || loading"
            @click="fetchRaffleState"
            title="Muat Ulang Data"
            class="nb-btn flex h-10 w-10 items-center justify-center bg-white text-[#111111] hover:bg-[#FFFBEB] disabled:opacity-50"
          >
            <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" :stroke-width="2.5" />
          </button>

          <!-- Manage Prizes -->
          <button
            type="button"
            :disabled="isDrawing"
            @click="openManageModal"
            title="Atur Daftar Hadiah"
            class="nb-btn inline-flex h-10 items-center justify-center gap-1.5 bg-[#93C5FD] px-2.5 text-xs font-extrabold text-[#111111] hover:bg-[#7DD3FC] disabled:opacity-50 sm:px-3"
          >
            <Settings class="h-4 w-4 shrink-0" :stroke-width="2.4" />
            <span class="hidden lg:inline">Hadiah</span>
          </button>

          <!-- Fullscreen Toggle -->
          <button
            type="button"
            @click="toggleBrowserFullscreen"
            :title="isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'"
            class="nb-btn flex h-10 w-10 items-center justify-center text-[#111111]"
            :class="isFullscreen ? 'bg-[#FF6B6B] text-white hover:bg-[#EF4444]' : 'bg-[#FFD84D] hover:bg-[#FCCE2D]'"
          >
            <Minimize2 v-if="isFullscreen" class="h-4 w-4" :stroke-width="2.5" />
            <Maximize2 v-else class="h-4 w-4" :stroke-width="2.5" />
          </button>

          <!-- Back to Admin -->
          <router-link
            to="/admin/ranking"
            class="nb-btn inline-flex h-10 items-center justify-center gap-1 bg-white px-2.5 text-xs font-extrabold text-[#111111] hover:bg-[#FFFBEB] sm:px-3"
          >
            <ArrowLeft class="h-4 w-4 shrink-0" :stroke-width="2.5" />
            <span class="hidden sm:inline">Admin</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- Main Content Optimized for Tablet (Portrait & Landscape) -->
    <main class="relative z-10 mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-5 sm:py-5">
      <!-- Compact 3-Card Status & Filter Bar (1 clean row on Tablet!) -->
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <!-- Box 1: Quiz Source -->
        <div class="nb-card-sm bg-white px-3.5 py-2.5">
          <label
            for="quizSourceSelect"
            class="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-500"
          >
            Sumber Ranking
          </label>
          <select
            id="quizSourceSelect"
            v-model="selectedQuizId"
            :disabled="isDrawing || loading"
            @change="handleQuizChange"
            class="mt-1.5 h-9 w-full truncate rounded-lg border-2 border-[#111111] bg-[#FFFDF7] px-2.5 text-xs font-extrabold text-[#111111] outline-none focus:bg-[#FFFBEB] disabled:opacity-60"
          >
            <option value="">Semua Quiz (Global)</option>
            <option v-for="q in quizzes" :key="q.id" :value="String(q.id)">
              {{ q.judul }}
            </option>
          </select>
        </div>

        <!-- Box 2: Dynamic Participant Pool Limit (50, 100, Semua, Custom) -->
        <div class="nb-card-sm bg-[#FFFBEB] px-3.5 py-2.5">
          <div class="flex items-center justify-between gap-1 text-[11px] font-extrabold uppercase tracking-wider">
            <label for="poolLimitSelect" class="text-neutral-600">Jumlah Peserta</label>
            <span class="text-emerald-700">{{ eligibleCandidates.length }}/{{ candidates.length }} Siap</span>
          </div>
          <div class="mt-1.5 flex items-center gap-1.5">
            <select
              id="poolLimitSelect"
              v-model="poolMode"
              :disabled="isDrawing || loading"
              @change="handlePoolModeChange"
              class="h-9 min-w-0 flex-1 rounded-lg border-2 border-[#111111] bg-white px-2.5 text-xs font-extrabold text-[#111111] outline-none focus:bg-[#FFFDF7] disabled:opacity-60"
            >
              <option value="50">Top 50 Peserta</option>
              <option value="100">Top 100 Peserta</option>
              <option value="all">Semua Peserta ({{ totalRanked }})</option>
              <option value="25">Top 25 Peserta</option>
              <option value="10">Top 10 Peserta</option>
              <option value="custom">Angka Custom...</option>
            </select>
            <input
              v-if="poolMode === 'custom'"
              v-model.number="customLimit"
              type="number"
              min="1"
              :max="Math.max(1, totalRanked || 9999)"
              :disabled="isDrawing || loading"
              @input="scheduleCustomLimitFetch"
              @change="applyCustomLimitNow"
              placeholder="Jml"
              aria-label="Jumlah peserta custom"
              class="h-9 w-20 shrink-0 rounded-lg border-2 border-[#111111] bg-white px-2 text-center text-xs font-black text-[#111111] outline-none focus:bg-[#FFFDF7] disabled:opacity-60"
            />
          </div>
        </div>

        <!-- Box 3: Prize Progress -->
        <div class="nb-card-sm flex flex-col justify-between bg-[#ECFDF5] px-3.5 py-2.5">
          <div class="flex items-center justify-between gap-1 text-[11px] font-extrabold uppercase tracking-wider">
            <span class="text-neutral-600">Hadiah Terundi</span>
            <span class="text-[#111111]">{{ totalWonCount }}/{{ totalPrizeQuota }} Unit</span>
          </div>
          <div class="mt-2 flex items-center gap-2.5">
            <div class="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#111111] bg-white">
              <div
                class="h-full bg-[#10B981] transition-all duration-300"
                :style="{ width: `${Math.min(100, (totalWonCount / Math.max(1, totalPrizeQuota)) * 100)}%` }"
              />
            </div>
            <span class="shrink-0 text-xs font-black text-[#111111]">
              Sisa {{ Math.max(0, totalPrizeQuota - totalWonCount) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading && prizes.length === 0" class="nb-card p-10 text-center">
        <RefreshCw class="mx-auto h-7 w-7 animate-spin text-neutral-500" />
        <p class="mt-2.5 text-sm font-extrabold text-neutral-600">Memuat kandidat &amp; daftar hadiah...</p>
      </div>

      <!-- Responsive Tablet & Desktop Stage Grid -->
      <div v-else class="grid items-start gap-4 sm:gap-5 lg:grid-cols-12">
        <!-- PRIMARY COLUMN (Slot Machine Stage - 7 Cols on Landscape, Full Width on Portrait) -->
        <div class="space-y-3 lg:col-span-7">
          <div class="nb-card overflow-hidden bg-white">
            <!-- Active Prize Header + Quick Manual Switcher -->
            <div
              v-if="selectedPrize"
              class="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
              :style="{ backgroundColor: `${selectedPrize.warna}45` }"
            >
              <div class="flex min-w-0 items-center gap-3">
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] shadow-[2px_2px_0px_#111111]"
                  :style="{ backgroundColor: selectedPrize.warna || '#FFD84D' }"
                >
                  <component :is="getPrizeIcon(selectedPrize.ikon)" class="h-6 w-6 text-[#111111]" :stroke-width="2.4" />
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span
                      class="rounded border border-[#111111] bg-[#111111] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FFD84D]"
                    >
                      Hadiah #{{ selectedPrize.urutan }}
                    </span>
                    <span
                      v-if="selectedPrize.remaining_quota > 0"
                      class="rounded border border-[#111111] bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#111111]"
                    >
                      Undian ke-{{ selectedPrize.won_count + 1 }} dari {{ selectedPrize.kuota }}
                    </span>
                    <span
                      v-else
                      class="rounded border border-[#111111] bg-[#A3F7BF] px-2 py-0.5 text-[11px] font-extrabold text-[#111111]"
                    >
                      Selesai ({{ selectedPrize.kuota }}/{{ selectedPrize.kuota }})
                    </span>
                  </div>
                  <h2 class="mt-0.5 truncate text-xl font-black tracking-tight text-[#111111] sm:text-2xl">
                    {{ selectedPrize.kuota }} Buah {{ selectedPrize.nama }}
                  </h2>
                </div>
              </div>

              <!-- Quick Manual Dropdown Switcher right on the Banner -->
              <div class="flex shrink-0 items-center gap-2">
                <select
                  v-if="prizes.length > 0"
                  :value="selectedPrizeId ?? ''"
                  :disabled="isDrawing"
                  @change="selectPrizeManually(Number($event.target.value))"
                  aria-label="Pilih Hadiah"
                  class="h-10 rounded-xl border-2 border-[#111111] bg-white px-3 text-xs font-extrabold text-[#111111] shadow-[2px_2px_0px_#111111] outline-none focus:bg-[#FFFBEB] disabled:opacity-50"
                >
                  <option v-for="p in prizes" :key="p.id" :value="p.id">
                    #{{ p.urutan }} {{ p.nama }} ({{ p.won_count }}/{{ p.kuota }})
                  </option>
                </select>
              </div>
            </div>

            <!-- ROLLING SLOT DRUM -->
            <div class="border-t-2 border-[#111111] bg-[#1E293B] p-3.5 sm:p-5">
              <!-- Top Rim Lights -->
              <div class="mb-2.5 flex items-center justify-between px-2">
                <span
                  v-for="bulb in 10"
                  :key="'top-' + bulb"
                  class="h-2.5 w-2.5 rounded-full border border-[#111111] transition-colors duration-150"
                  :class="getMarqueeBulbClass(bulb)"
                />
              </div>

              <!-- Drum Window Viewport (3 rows x 84px = 252px) -->
              <div
                class="relative mx-auto h-[252px] overflow-hidden rounded-2xl border-3 border-[#111111] bg-[#FFFDF7] shadow-[inset_0_4px_12px_rgba(0,0,0,0.12)]"
              >
                <div
                  v-if="candidates.length === 0"
                  class="flex h-full flex-col items-center justify-center p-6 text-center"
                >
                  <Trophy class="h-8 w-8 text-neutral-400" />
                  <p class="mt-2 text-sm font-extrabold text-neutral-700">
                    Belum Ada Peserta Berperingkat
                  </p>
                </div>

                <template v-else>
                  <!-- Soft Top & Bottom Masks -->
                  <div
                    class="pointer-events-none absolute inset-x-0 top-0 z-20 h-[82px] bg-gradient-to-b from-[#FFFDF7] via-[#FFFDF7]/75 to-transparent"
                  />
                  <div
                    class="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[82px] bg-gradient-to-t from-[#FFFDF7] via-[#FFFDF7]/75 to-transparent"
                  />

                  <!-- Center Target Frame (y = 84..168) -->
                  <div
                    class="pointer-events-none absolute inset-x-2 top-[84px] z-30 flex h-[84px] items-center justify-between rounded-xl border-3 transition-all duration-200"
                    :class="
                      justLockedWinner
                        ? 'border-[#111111] bg-[#A3F7BF]/25 ring-3 ring-[#FFD84D] shadow-[0_0_20px_rgba(255,216,77,0.8)]'
                        : isDrawing
                          ? 'border-[#FF3B3B] shadow-[0_0_14px_rgba(255,216,77,0.4)]'
                          : 'border-[#111111] shadow-[2px_2px_0px_#111111]'
                    "
                  >
                    <div
                      class="ml-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FF3B3B] text-white"
                    >
                      <ChevronRight class="h-3.5 w-3.5" :stroke-width="3" />
                    </div>
                    <div
                      class="mr-1.5 flex h-6 w-6 rotate-180 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FF3B3B] text-white"
                    >
                      <ChevronRight class="h-3.5 w-3.5" :stroke-width="3" />
                    </div>
                  </div>

                  <!-- Scrolling Reel Strip -->
                  <div
                    class="will-change-transform"
                    :style="{ transform: `translate3d(0, ${reelTranslateY}px, 0)` }"
                  >
                    <div
                      v-for="(item, idx) in displayReelItems"
                      :key="item._reelKey || `${item.user_id}-${idx}`"
                      class="flex h-[84px] items-center justify-between gap-2.5 px-10 sm:px-11"
                    >
                      <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <div
                          class="flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#111111] shadow-[2px_2px_0px_#111111] sm:w-13"
                          :class="getSlotRankBadgeClass(item.rank, idx === activeReelCenterIndex)"
                        >
                          <span class="text-[8px] font-black uppercase leading-none opacity-75">RANK</span>
                          <span class="mt-0.5 text-sm font-black leading-none sm:text-base">#{{ item.rank }}</span>
                        </div>

                        <div class="min-w-0">
                          <p class="truncate text-base font-black tracking-tight text-[#111111] sm:text-xl">
                            {{ item.nama }}
                          </p>
                          <p class="mt-0.5 truncate font-mono text-[11px] font-bold text-neutral-600 sm:text-xs">
                            {{ formatNik(item.nik) }} &bull; {{ formatDuration(item.waktu_tercepat) }}
                          </p>
                        </div>
                      </div>

                      <div class="shrink-0">
                        <span
                          v-if="wonByUserId.has(item.user_id)"
                          class="inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] bg-[#FFD84D] px-2 py-0.5 text-[11px] font-black text-[#111111]"
                        >
                          <Trophy class="h-3 w-3" :stroke-width="2.5" />
                          <span class="hidden sm:inline">{{ wonByUserId.get(item.user_id).prize_nama }}</span>
                        </span>
                        <span
                          v-else
                          class="inline-flex rounded-lg border border-[#111111]/40 bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#111111]"
                        >
                          {{ item.skor_tertinggi }} pts
                        </span>
                      </div>
                    </div>
                  </div>
                </template>
              </div>

              <!-- Bottom Rim Lights -->
              <div class="mt-2.5 flex items-center justify-between px-2">
                <span
                  v-for="bulb in 10"
                  :key="'bot-' + bulb"
                  class="h-2.5 w-2.5 rounded-full border border-[#111111] transition-colors duration-150"
                  :class="getMarqueeBulbClass(bulb + 1)"
                />
              </div>

              <!-- Big Touch-Friendly Spin Button -->
              <div class="mt-3.5 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  :disabled="!canStartDraw"
                  @click="startDraw"
                  class="nb-btn flex h-13 w-full max-w-md items-center justify-center gap-2 text-sm font-black uppercase tracking-wider text-[#111111] sm:h-14 sm:text-base disabled:cursor-not-allowed disabled:opacity-60"
                  :class="
                    canStartDraw
                      ? 'bg-[#FFD84D] hover:bg-[#FCCE2D]'
                      : 'bg-neutral-300 text-neutral-600'
                  "
                >
                  <Dices class="h-5 w-5 shrink-0" :class="{ 'animate-spin': isDrawing }" :stroke-width="2.5" />
                  <span class="truncate">{{ drawButtonLabel }}</span>
                </button>
                <p class="text-center text-[11px] font-semibold text-slate-300 sm:text-xs">
                  {{ drawHelperText }}
                </p>
              </div>
            </div>
          </div>

          <!-- Optional Collapsible Spotlight Board (Hidden by Default) -->
          <div v-if="candidates.length > 0" class="flex flex-col items-stretch">
            <button
              type="button"
              @click="showSpotlight = !showSpotlight"
              class="inline-flex items-center justify-center gap-1.5 self-center rounded-xl border border-neutral-300 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-neutral-600 transition hover:border-[#111111] hover:bg-white hover:text-[#111111]"
            >
              <LayoutGrid class="h-3.5 w-3.5" :stroke-width="2.3" />
              <span>
                {{ showSpotlight ? 'Sembunyikan' : 'Tampilkan' }} Papan Nomor 1–{{ spotlightCellCount }}
              </span>
              <ChevronUp v-if="showSpotlight" class="h-3.5 w-3.5" />
              <ChevronDown v-else class="h-3.5 w-3.5" />
            </button>

            <div v-if="showSpotlight" class="nb-card mt-2.5 bg-white p-3.5 sm:p-4">
              <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                <span class="font-black uppercase tracking-wider text-[#111111]">
                  Papan Ranking 1–{{ spotlightCellCount }}
                </span>
                <div class="flex flex-wrap items-center gap-2.5">
                  <span class="inline-flex items-center gap-1">
                    <span class="h-2.5 w-2.5 rounded border border-[#111111] bg-white" />
                    Siap ({{ eligibleCandidates.length }})
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <span class="h-2.5 w-2.5 rounded border border-[#111111] bg-[#FFD84D]" />
                    Menang ({{ wonInCurrentPoolCount }})
                  </span>
                  <span v-if="forfeitedInCurrentPoolCount > 0" class="inline-flex items-center gap-1">
                    <span class="h-2.5 w-2.5 rounded border border-red-300 bg-red-100" />
                    Gugur ({{ forfeitedInCurrentPoolCount }})
                  </span>
                </div>
              </div>

              <div class="mt-3 grid max-h-72 grid-cols-10 gap-1 overflow-y-auto pr-0.5 sm:gap-1.5">
                <div
                  v-for="num in spotlightCellCount"
                  :key="num"
                  :title="getGridCellTooltip(num)"
                  class="relative flex h-7 items-center justify-center rounded-md border text-[11px] font-extrabold transition-all duration-100 select-none sm:h-8 sm:text-xs"
                  :class="getGridCellClass(num)"
                >
                  <span>{{ num }}</span>
                  <Trophy
                    v-if="isRankWon(num)"
                    class="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#111111] p-0.5 text-[#FFD84D]"
                    :stroke-width="2.5"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SECONDARY COLUMN (Compact Prize Grid + Winners List - 5 Cols on Landscape, Full Width on Portrait) -->
        <div class="space-y-4 lg:col-span-5">
          <!-- Compact Responsive Prize Cards Grid (2-col on mobile/landscape, 3-col on tablet portrait) -->
          <div class="nb-card bg-white p-4">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Gift class="h-4 w-4 text-[#111111]" :stroke-width="2.5" />
                <h2 class="text-sm font-black sm:text-base">Pilih Hadiah</h2>
              </div>
              <span class="text-[11px] font-bold text-neutral-500">Sentuh untuk memilih</span>
            </div>

            <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              <button
                v-for="p in prizes"
                :key="p.id"
                type="button"
                :disabled="isDrawing"
                @click="selectPrizeManually(p.id)"
                class="flex min-h-[60px] items-center gap-2.5 rounded-xl border-2 border-[#111111] p-2.5 text-left transition disabled:cursor-not-allowed"
                :class="
                  selectedPrizeId === p.id
                    ? '-translate-y-0.5 bg-[#FFFBEB] shadow-[3px_3px_0px_#111111] ring-1 ring-[#111111]'
                    : p.remaining_quota === 0
                      ? 'bg-neutral-100/80 opacity-75 hover:opacity-100'
                      : 'bg-white hover:bg-[#FFFDF7]'
                "
              >
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111]"
                  :style="{ backgroundColor: p.warna || '#FFD84D' }"
                >
                  <component :is="getPrizeIcon(p.ikon)" class="h-4 w-4 text-[#111111]" :stroke-width="2.4" />
                </div>

                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-black leading-tight text-[#111111] sm:text-sm">
                    {{ p.nama }}
                  </p>
                  <div class="mt-1 flex items-center justify-between gap-1">
                    <span class="text-[11px] font-bold text-neutral-600">
                      {{ p.won_count }}/{{ p.kuota }}
                    </span>
                    <span
                      v-if="p.remaining_quota === 0"
                      class="rounded bg-[#A3F7BF] px-1.5 py-0.2 text-[10px] font-black text-[#111111]"
                    >
                      Habis
                    </span>
                    <span
                      v-else-if="selectedPrizeId === p.id"
                      class="rounded bg-[#FFD84D] px-1.5 py-0.2 text-[10px] font-black text-[#111111]"
                    >
                      Aktif
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- Winners List Card -->
          <div class="nb-card bg-white p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Award class="h-4 w-4 text-[#111111]" :stroke-width="2.5" />
                <h2 class="text-sm font-black sm:text-base">
                  Pemenang ({{ activeWinners.length }}/{{ totalPrizeQuota }})
                </h2>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  v-if="activeWinners.length > 0"
                  type="button"
                  @click="exportWinnersCsv"
                  class="nb-btn inline-flex h-8 items-center gap-1 bg-[#A3F7BF] px-2.5 text-xs font-extrabold text-[#111111] hover:bg-[#86EFAC]"
                >
                  <Download class="h-3.5 w-3.5" :stroke-width="2.4" />
                  <span>CSV</span>
                </button>
                <button
                  v-if="winners.length > 0"
                  type="button"
                  :disabled="isDrawing"
                  @click="handleResetWinnersOnly"
                  class="nb-btn inline-flex h-8 items-center gap-1 bg-white px-2.5 text-xs font-extrabold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <RotateCcw class="h-3.5 w-3.5" :stroke-width="2.4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div
              v-if="winners.length === 0"
              class="mt-3 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-5 text-center"
            >
              <p class="text-xs font-bold text-neutral-500">
                Belum ada pemenang. Pilih hadiah lalu tekan <strong>Acak Pemenang</strong>.
              </p>
            </div>

            <!-- 2-col on Tablet Portrait (md), 1-col on Landscape Side Panel (lg) -->
            <div
              v-else
              class="mt-3 grid max-h-[340px] grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-1"
            >
              <div
                v-for="w in winners"
                :key="w.id"
                class="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] p-2.5"
                :class="w.status === 'forfeited' ? 'border-red-300 bg-red-50/60 opacity-75' : 'bg-[#FFFDF7]'"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <span
                    class="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] px-1 text-xs font-black"
                    :style="{ backgroundColor: w.status === 'forfeited' ? '#FEE2E2' : w.prize_warna || '#FFD84D' }"
                  >
                    #{{ w.rank_number }}
                  </span>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <p
                        class="truncate text-xs font-black text-[#111111] sm:text-sm"
                        :class="{ 'line-through text-neutral-500': w.status === 'forfeited' }"
                      >
                        {{ w.nama }}
                      </p>
                      <span
                        v-if="w.status === 'forfeited'"
                        class="shrink-0 rounded bg-red-600 px-1.5 py-0.2 text-[9px] font-black uppercase text-white"
                      >
                        Gugur
                      </span>
                    </div>
                    <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        class="inline-flex items-center gap-1 rounded border border-[#111111] px-1.5 py-0.2 font-extrabold text-[#111111]"
                        :style="{ backgroundColor: w.prize_warna || '#FFD84D' }"
                      >
                        {{ w.prize_nama }}
                      </span>
                      <span class="truncate font-mono font-semibold text-neutral-500">
                        {{ formatWa(w.no_whatsapp) }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Touch-friendly 36px Row Buttons -->
                <div class="flex shrink-0 items-center gap-1">
                  <button
                    v-if="w.status === 'won'"
                    type="button"
                    :disabled="isDrawing"
                    @click="handleForfeitWinner(w)"
                    title="Tandai Gugur / Tidak Hadir"
                    class="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <UserX class="h-4 w-4" :stroke-width="2.3" />
                  </button>
                  <button
                    type="button"
                    :disabled="isDrawing"
                    @click="handleDeleteWinner(w)"
                    title="Hapus & Kembalikan ke Undian"
                    class="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 class="h-4 w-4" :stroke-width="2.3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- ==================== WINNER CELEBRATION MODAL (Tablet Safe Scroll) ==================== -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-250 ease-out"
        enter-from-class="opacity-0 scale-90"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="winnerModalOpen && announcedWinner"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-4"
          @click.self="winnerModalOpen = false"
        >
          <div
            class="nb-card relative max-h-[92dvh] w-full max-w-md overflow-y-auto bg-[#FFFDF7] p-5 text-center shadow-[8px_8px_0px_#111111] sm:max-w-lg sm:p-6"
          >
            <div
              class="mx-auto flex h-16 w-16 animate-bounce items-center justify-center rounded-2xl border-3 border-[#111111] shadow-[3px_3px_0px_#111111] sm:h-18 sm:w-18"
              :style="{ backgroundColor: announcedWinner.prize_warna || '#FFD84D' }"
            >
              <PartyPopper class="h-8 w-8 text-[#111111] sm:h-9 sm:w-9" :stroke-width="2.4" />
            </div>

            <p class="mt-3 text-[11px] font-black uppercase tracking-widest text-neutral-500">
              Selamat Kepada Pemenang
            </p>
            <div
              class="mt-1 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] px-3.5 py-1 text-sm font-black text-[#111111] shadow-[2px_2px_0px_#111111] sm:text-base"
              :style="{ backgroundColor: announcedWinner.prize_warna || '#FFD84D' }"
            >
              <component :is="getPrizeIcon(announcedWinner.prize_ikon)" class="h-4 w-4 sm:h-5 sm:w-5" :stroke-width="2.5" />
              <span>1 Unit {{ announcedWinner.prize_nama }}</span>
            </div>

            <div class="mt-3.5 rounded-2xl border-2 border-[#111111] bg-white p-4 shadow-[3px_3px_0px_#111111]">
              <span
                class="inline-flex items-center rounded-lg border border-[#111111] bg-[#111111] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#FFD84D]"
              >
                Peringkat #{{ announcedWinner.rank_number }}
              </span>

              <h2 class="mt-2 text-xl font-black leading-snug tracking-tight text-[#111111] sm:text-2xl">
                {{ announcedWinner.nama }}
              </h2>

              <div class="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-xs font-bold text-neutral-700">
                <span class="rounded-lg border border-neutral-300 bg-neutral-50 px-2.5 py-0.5 font-mono">
                  NIK: {{ formatNik(announcedWinner.nik) }}
                </span>
                <span class="rounded-lg border border-neutral-300 bg-neutral-50 px-2.5 py-0.5 font-mono">
                  WA: {{ formatWa(announcedWinner.no_whatsapp) }}
                </span>
              </div>

              <p class="mt-2 text-xs font-bold text-neutral-500">
                Skor: <strong class="text-[#111111]">{{ announcedWinner.skor_tertinggi }}</strong>
                &bull; Waktu: <strong class="text-[#111111]">{{ formatDuration(announcedWinner.waktu_tercepat) }}</strong>
              </p>
            </div>

            <div class="mt-4 space-y-2.5">
              <button
                v-if="modalPrimaryNextPrize"
                type="button"
                @click="proceedToPrizeFromModal(modalPrimaryNextPrize.id)"
                class="nb-btn flex h-12 w-full items-center justify-center gap-2 bg-[#FFD84D] px-4 text-xs font-black uppercase tracking-wide text-[#111111] hover:bg-[#FCCE2D] sm:text-sm"
              >
                <span>{{ modalPrimaryNextLabel }}</span>
                <ChevronRight class="h-4 w-4 shrink-0" :stroke-width="2.6" />
              </button>
              <div
                v-else
                class="rounded-xl border-2 border-[#111111] bg-[#A3F7BF] px-4 py-2.5 text-xs font-black text-[#111111] sm:text-sm"
              >
                Seluruh Kuota Hadiah Telah Selesai Diundi!
              </div>

              <div v-if="otherRemainingPrizesForModal.length > 0" class="pt-0.5">
                <p class="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                  Atau Pilih Hadiah Lain:
                </p>
                <div class="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    v-for="p in otherRemainingPrizesForModal"
                    :key="'modal-jump-' + p.id"
                    type="button"
                    @click="proceedToPrizeFromModal(p.id)"
                    class="inline-flex min-h-8 items-center gap-1 rounded-lg border-2 border-[#111111] px-2.5 py-1 text-xs font-extrabold text-[#111111] transition hover:-translate-y-0.5"
                    :style="{ backgroundColor: p.warna || '#FFD84D' }"
                  >
                    <span>{{ p.nama }}</span>
                    <span class="text-[10px] opacity-80">({{ p.remaining_quota }})</span>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2 pt-1">
                <button
                  v-if="announcedWinner.id"
                  type="button"
                  @click="handleForfeitFromModal"
                  class="nb-btn flex h-11 items-center justify-center gap-1.5 bg-red-50 text-xs font-extrabold text-red-700 hover:bg-red-100"
                >
                  <UserX class="h-4 w-4" :stroke-width="2.4" />
                  <span>Gugur &amp; Ulang</span>
                </button>
                <button
                  type="button"
                  @click="winnerModalOpen = false"
                  :class="announcedWinner.id ? '' : 'col-span-2'"
                  class="nb-btn flex h-11 items-center justify-center bg-white text-xs font-extrabold text-[#111111] hover:bg-neutral-100"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ==================== MANAGE PRIZES & RESET MODAL ==================== -->
    <ModalDialog
      :open="manageModalOpen"
      title="Atur Daftar Hadiah Undian"
      @close="manageModalOpen = false"
    >
      <div class="space-y-5">
        <div v-if="prizeFormError" class="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          {{ prizeFormError }}
        </div>

        <form @submit.prevent="handleSavePrize" class="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p class="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            {{ editingPrizeId ? 'Edit Hadiah' : 'Tambah Hadiah Baru' }}
          </p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700">Nama Hadiah</label>
              <input
                v-model.trim="prizeForm.nama"
                type="text"
                required
                maxlength="120"
                placeholder="Contoh: TV / Kulkas / Setrika"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Kuota (Unit)</label>
              <input
                v-model.number="prizeForm.kuota"
                type="number"
                min="1"
                max="100"
                required
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Urutan</label>
              <input
                v-model.number="prizeForm.urutan"
                type="number"
                min="1"
                required
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Ikon</label>
              <select
                v-model="prizeForm.ikon"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="tv">TV</option>
                <option value="refrigerator">Kulkas</option>
                <option value="fan">Kipas Angin</option>
                <option value="cup-soda">Blender</option>
                <option value="utensils">Mixer</option>
                <option value="cooking-pot">Rice Cooker</option>
                <option value="sparkles">Setrika / Elektronik</option>
                <option value="gift">Kado Umum</option>
                <option value="trophy">Piala</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Warna Kartu</label>
              <div class="flex items-center gap-2">
                <input
                  v-model="prizeForm.warna"
                  type="color"
                  class="h-9 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
                />
                <span class="font-mono text-xs font-semibold uppercase text-slate-600">{{ prizeForm.warna }}</span>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-1">
            <button
              v-if="editingPrizeId"
              type="button"
              @click="resetPrizeForm"
              class="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700"
            >
              Batal Edit
            </button>
            <button
              type="submit"
              :disabled="prizeSaving"
              class="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus v-if="!editingPrizeId" class="h-3.5 w-3.5" />
              <span>{{ prizeSaving ? 'Menyimpan...' : editingPrizeId ? 'Simpan Perubahan' : 'Tambah Hadiah' }}</span>
            </button>
          </div>
        </form>

        <div class="space-y-2">
          <div
            v-for="p in prizes"
            :key="'manage-' + p.id"
            class="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-900"
                :style="{ backgroundColor: p.warna }"
              >
                <component :is="getPrizeIcon(p.ikon)" class="h-4 w-4 text-slate-900" />
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900">
                  #{{ p.urutan }} &bull; {{ p.nama }}
                </p>
                <p class="text-xs text-slate-500">
                  Kuota: {{ p.kuota }} unit ({{ p.won_count }} terundi)
                </p>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                @click="startEditPrize(p)"
                class="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                title="Edit Hadiah"
              >
                <Pencil class="h-4 w-4" />
              </button>
              <button
                type="button"
                @click="handleDeletePrize(p)"
                class="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                title="Hapus Hadiah"
              >
                <Trash2 class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
          <p class="text-xs text-slate-500">
            Kembalikan ke 7 hadiah bawaan (1 TV, 1 Kulkas, ..., 5 Setrika) &amp; hapus pemenang:
          </p>
          <button
            type="button"
            @click="handleFullResetDefault"
            class="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            Reset ke Setelan Awal
          </button>
        </div>
      </div>
    </ModalDialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/services/api';
import ModalDialog from '@/components/ModalDialog.vue';
import {
  unlockAudio,
  playRaffleSlotTick,
  playRaffleLockChime,
  playDoorprizeTrumpet
} from '@/utils/sound';
import hut61Logo from '@/assets/HUT61.png';
import tapinMajuLogo from '@/assets/TAPINMAJU.png';
import {
  Tv,
  Refrigerator,
  Fan,
  CupSoda,
  Utensils,
  CookingPot,
  Sparkles,
  Gift,
  Trophy,
  Award,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  RefreshCw,
  RotateCcw,
  Eye,
  EyeOff,
  Download,
  Plus,
  Settings,
  PartyPopper,
  Dices,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  UserX,
  Trash2,
  Pencil,
  ArrowLeft
} from 'lucide-vue-next';

const SLOT_ITEM_HEIGHT = 84;

const ICON_MAP = {
  tv: Tv,
  refrigerator: Refrigerator,
  fan: Fan,
  'cup-soda': CupSoda,
  utensils: Utensils,
  'cooking-pot': CookingPot,
  sparkles: Sparkles,
  gift: Gift,
  trophy: Trophy,
  award: Award
};

const route = useRoute();
const router = useRouter();

const loading = ref(true);
const candidates = ref([]);
const totalRanked = ref(0);
const prizes = ref([]);
const winners = ref([]);
const quizzes = ref([]);

const selectedQuizId = ref(route.query.quiz_id ? String(route.query.quiz_id) : '');
const selectedPrizeId = ref(null);

const POOL_PRESETS = new Set(['10', '25', '50', '100', 'all']);
const initialRawLimit = String(
  route.query.limit || localStorage.getItem('raffle_pool_limit') || '100'
)
  .trim()
  .toLowerCase();

const poolMode = ref(
  POOL_PRESETS.has(initialRawLimit)
    ? initialRawLimit
    : /^\d+$/.test(initialRawLimit) && Number(initialRawLimit) >= 1
      ? 'custom'
      : '100'
);
const customLimit = ref(
  /^\d+$/.test(initialRawLimit) && Number(initialRawLimit) >= 1 ? Number(initialRawLimit) : 50
);

// Default hidden sesuai kebutuhan tampilan tablet yang ringkas
const showSpotlight = ref(false);
const isFullscreen = ref(false);
const maskSensitive = ref(true);
const isMuted = ref(localStorage.getItem('doorprize_muted') === '1');

// Slot & Spotlight Animation State
const isDrawing = ref(false);
const justLockedWinner = ref(false);
const reelItems = ref([]);
const reelPosition = ref(1);
const spotlightRank = ref(null);
const trailRanks = ref([]);
const bulbPhase = ref(0);

// Winner Modal State
const winnerModalOpen = ref(false);
const announcedWinner = ref(null);
const confettiCanvas = ref(null);

// Manage Prizes Modal State
const manageModalOpen = ref(false);
const editingPrizeId = ref(null);
const prizeSaving = ref(false);
const prizeFormError = ref('');
const prizeForm = reactive({
  nama: '',
  kuota: 1,
  urutan: 1,
  warna: '#FFD84D',
  ikon: 'gift'
});

let drawRafId = null;
let confettiRafId = null;
let bulbIntervalId = null;
let revealTimeoutId = null;
let customLimitTimeoutId = null;

// ==================== COMPUTED ====================
const effectiveLimitParam = computed(() => {
  if (poolMode.value === 'all') return 'all';
  if (poolMode.value === 'custom') {
    const n = Math.floor(Number(customLimit.value) || 0);
    return String(Math.max(1, n));
  }
  return poolMode.value;
});

const poolLabel = computed(() =>
  effectiveLimitParam.value === 'all' ? 'Semua Peserta' : `Top ${effectiveLimitParam.value}`
);

const poolBadgeLabel = computed(() =>
  effectiveLimitParam.value === 'all'
    ? `Semua (${candidates.value.length})`
    : `Top ${effectiveLimitParam.value}`
);

const spotlightCellCount = computed(() => {
  if (effectiveLimitParam.value === 'all') {
    return Math.min(500, Math.max(candidates.value.length, 10));
  }
  const num = Number(effectiveLimitParam.value) || 100;
  return Math.min(500, Math.max(1, num));
});
const candidateByRank = computed(() => {
  const map = new Map();
  for (const c of candidates.value) {
    map.set(Number(c.rank), c);
  }
  return map;
});

const wonByUserId = computed(() => {
  const map = new Map();
  for (const w of winners.value) {
    if (w.status === 'won') {
      map.set(Number(w.user_id), w);
    }
  }
  return map;
});

const forfeitedByUserId = computed(() => {
  const map = new Map();
  for (const w of winners.value) {
    if (w.status === 'forfeited') {
      map.set(Number(w.user_id), w);
    }
  }
  return map;
});

const excludedUserIds = computed(() => {
  const set = new Set();
  for (const w of winners.value) {
    set.add(Number(w.user_id));
  }
  return set;
});

const eligibleCandidates = computed(() =>
  candidates.value.filter((c) => !excludedUserIds.value.has(Number(c.user_id)))
);

const activeWinners = computed(() => winners.value.filter((w) => w.status === 'won'));

const wonInCurrentPoolCount = computed(
  () => candidates.value.filter((c) => wonByUserId.value.has(Number(c.user_id))).length
);

const forfeitedInCurrentPoolCount = computed(
  () => candidates.value.filter((c) => forfeitedByUserId.value.has(Number(c.user_id))).length
);

const totalPrizeQuota = computed(() =>
  prizes.value.reduce((acc, p) => acc + Number(p.kuota || 0), 0)
);

const totalWonCount = computed(() =>
  prizes.value.reduce((acc, p) => acc + Number(p.won_count || 0), 0)
);

const selectedPrize = computed(
  () => prizes.value.find((p) => p.id === selectedPrizeId.value) || null
);

const nextAvailablePrize = computed(() => {
  if (prizes.value.length === 0) return null;
  const currentIdx = prizes.value.findIndex((p) => p.id === selectedPrizeId.value);
  if (currentIdx >= 0) {
    for (let i = currentIdx + 1; i < prizes.value.length; i++) {
      if (prizes.value[i].remaining_quota > 0) return prizes.value[i];
    }
  }
  return prizes.value.find((p) => p.remaining_quota > 0) || null;
});

const modalPrimaryNextPrize = computed(() => {
  if (selectedPrize.value && selectedPrize.value.remaining_quota > 0) {
    return selectedPrize.value;
  }
  return nextAvailablePrize.value;
});

const modalPrimaryNextLabel = computed(() => {
  const next = modalPrimaryNextPrize.value;
  if (!next) return '';
  if (selectedPrize.value && next.id === selectedPrize.value.id) {
    return `Siapkan ${next.nama} Berikutnya (${next.won_count + 1}/${next.kuota})`;
  }
  return `Lanjut ke Hadiah Berikutnya: ${next.nama}`;
});

const otherRemainingPrizesForModal = computed(() => {
  const primaryId = modalPrimaryNextPrize.value?.id;
  return prizes.value.filter((p) => p.remaining_quota > 0 && p.id !== primaryId);
});

const displayReelItems = computed(() => {
  if (reelItems.value.length >= 3) return reelItems.value;
  const source = eligibleCandidates.value.length > 0 ? eligibleCandidates.value : candidates.value;
  if (source.length === 0) return [];
  const shuffled = shufflePool(source);
  const a = shuffled[0];
  const b = shuffled[1 % shuffled.length];
  const c = shuffled[2 % shuffled.length];
  return [
    { ...a, _reelKey: 'idle-0' },
    { ...b, _reelKey: 'idle-1' },
    { ...c, _reelKey: 'idle-2' }
  ];
});

const activeReelCenterIndex = computed(() => Math.round(reelPosition.value));

const reelTranslateY = computed(() => (1 - reelPosition.value) * SLOT_ITEM_HEIGHT);

const canStartDraw = computed(() => {
  return (
    !isDrawing.value &&
    !loading.value &&
    Boolean(selectedPrize.value) &&
    selectedPrize.value.remaining_quota > 0 &&
    eligibleCandidates.value.length > 0
  );
});

const drawButtonLabel = computed(() => {
  if (isDrawing.value) return 'Mengacak Pemenang...';
  if (!selectedPrize.value) return 'Pilih Hadiah Dahulu';
  if (selectedPrize.value.remaining_quota <= 0) return `Kuota ${selectedPrize.value.nama} Habis`;
  if (eligibleCandidates.value.length === 0) return 'Kandidat Habis';
  return `Acak Pemenang ${selectedPrize.value.nama}!`;
});

const drawHelperText = computed(() => {
  if (isDrawing.value) return `Mengacak peserta dari daftar ${poolLabel.value}...`;
  if (selectedPrize.value && selectedPrize.value.remaining_quota <= 0) {
    return nextAvailablePrize.value
      ? `Pilih "${nextAvailablePrize.value.nama}" atau hadiah lain untuk melanjutkan.`
      : 'Seluruh hadiah telah selesai diundi.';
  }
  if (eligibleCandidates.value.length === 0) {
    return `Semua peserta pada ${poolLabel.value} sudah terpilih atau belum ada data ranking.`;
  }
  return `Diacak dari ${eligibleCandidates.value.length} kandidat (${poolLabel.value}) yang belum pernah menang`;
});

// ==================== HELPERS ====================
function getPrizeIcon(iconName) {
  return ICON_MAP[iconName] || Gift;
}

function formatNik(nik) {
  if (!nik) return '-';
  if (!maskSensitive.value || nik.length < 10) return nik;
  return `${nik.slice(0, 6)}******${nik.slice(-4)}`;
}

function formatWa(wa) {
  if (!wa) return '-';
  if (!maskSensitive.value || wa.length < 7) return wa;
  return `${wa.slice(0, 4)}****${wa.slice(-3)}`;
}

function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return '-';
  const s = Math.max(0, Number(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${String(rem).padStart(2, '0')}d`;
}

function secureRandomInt(maxExclusive) {
  if (maxExclusive <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function toggleMute() {
  isMuted.value = !isMuted.value;
  localStorage.setItem('doorprize_muted', isMuted.value ? '1' : '0');
  if (!isMuted.value) unlockAudio();
}

async function toggleBrowserFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      isFullscreen.value = true;
    } else if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
      isFullscreen.value = false;
    }
  } catch (_) {}
}

function handleFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

function getMarqueeBulbClass(index) {
  const active = (index + bulbPhase.value) % 2 === 0;
  if (isDrawing.value || justLockedWinner.value || winnerModalOpen.value) {
    return active ? 'bg-[#FFD84D] shadow-[0_0_8px_#FFD84D]' : 'bg-white';
  }
  return index % 2 === 0 ? 'bg-[#FFD84D]' : 'bg-slate-600';
}

function getSlotRankBadgeClass(rank, isCenter) {
  if (isCenter && justLockedWinner.value) return 'bg-[#FFD84D] text-[#111111]';
  if (rank === 1) return 'bg-[#FFD84D] text-[#111111]';
  if (rank === 2) return 'bg-[#E2E8F0] text-[#111111]';
  if (rank === 3) return 'bg-[#FDBA74] text-[#111111]';
  return isCenter ? 'bg-[#93C5FD] text-[#111111]' : 'bg-neutral-100 text-neutral-700';
}

function isRankWon(rankNum) {
  const c = candidateByRank.value.get(rankNum);
  return Boolean(c && wonByUserId.value.has(Number(c.user_id)));
}

function getGridCellClass(rankNum) {
  const candidate = candidateByRank.value.get(rankNum);
  if (!candidate) {
    return 'border-neutral-200 bg-neutral-100 text-neutral-300';
  }

  if (spotlightRank.value === rankNum) {
    return justLockedWinner.value
      ? 'z-20 scale-110 border-2 border-[#111111] bg-[#A3F7BF] text-[#111111] ring-2 ring-[#FFD84D]'
      : 'z-20 scale-110 border-2 border-[#111111] bg-[#FF3B3B] text-white ring-2 ring-[#FFD84D]';
  }

  if (isDrawing.value && trailRanks.value.includes(rankNum)) {
    return 'z-10 border-2 border-[#111111] bg-[#FDE68A] text-[#111111]';
  }

  const uid = Number(candidate.user_id);
  if (wonByUserId.value.has(uid)) {
    return 'border-2 border-[#111111] bg-[#FFD84D] text-[#111111]';
  }
  if (forfeitedByUserId.value.has(uid)) {
    return 'border border-red-300 bg-red-50 text-red-400 line-through';
  }

  return 'border border-[#111111]/60 bg-white text-[#111111] hover:bg-[#FFFBEB]';
}

function getGridCellTooltip(rankNum) {
  const candidate = candidateByRank.value.get(rankNum);
  if (!candidate) return `Peringkat #${rankNum}: Kosong`;
  const uid = Number(candidate.user_id);
  if (wonByUserId.value.has(uid)) {
    const win = wonByUserId.value.get(uid);
    return `#${rankNum} ${candidate.nama} — Pemenang ${win.prize_nama}`;
  }
  if (forfeitedByUserId.value.has(uid)) {
    return `#${rankNum} ${candidate.nama} — Gugur / Tidak Hadir`;
  }
  return `#${rankNum} ${candidate.nama} (Skor: ${candidate.skor_tertinggi})`;
}

function shufflePool(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function takeNonSequentialCard(deckRef, sourcePool, prevCard = null, nextCard = null) {
  if (sourcePool.length === 0) return null;
  if (sourcePool.length === 1) return sourcePool[0];

  if (deckRef.items.length === 0) {
    deckRef.items = shufflePool(sourcePool);
  }

  const enforceRankGap = sourcePool.length >= 4;

  // Prioritas 1: beda user DAN tidak berurutan nomor ranking-nya (selisih rank > 1)
  let idx = deckRef.items.findIndex((c) => {
    if (prevCard && c.user_id === prevCard.user_id) return false;
    if (nextCard && c.user_id === nextCard.user_id) return false;
    if (enforceRankGap) {
      if (prevCard && Math.abs(Number(c.rank) - Number(prevCard.rank)) <= 1) return false;
      if (nextCard && Math.abs(Number(c.rank) - Number(nextCard.rank)) <= 1) return false;
    }
    return true;
  });

  //Jika sisa kartu di dek kebetulan berdekatan, kocok ulang dek baru terlebih dahulu
  if (idx === -1) {
    deckRef.items = shufflePool(sourcePool);
    idx = deckRef.items.findIndex((c) => {
      if (prevCard && c.user_id === prevCard.user_id) return false;
      if (nextCard && c.user_id === nextCard.user_id) return false;
      if (enforceRankGap) {
        if (prevCard && Math.abs(Number(c.rank) - Number(prevCard.rank)) <= 1) return false;
        if (nextCard && Math.abs(Number(c.rank) - Number(nextCard.rank)) <= 1) return false;
      }
      return true;
    });
  }

  // Fallback untuk pool kecil (2-3 peserta): cukup pastikan tidak sama dengan kartu sebelah
  if (idx === -1) {
    idx = deckRef.items.findIndex(
      (c) => (!prevCard || c.user_id !== prevCard.user_id) && (!nextCard || c.user_id !== nextCard.user_id)
    );
  }

  if (idx === -1) idx = 0;
  const [picked] = deckRef.items.splice(idx, 1);
  return picked;
}

function refreshIdleReel() {
  if (isDrawing.value) return;
  const pool = eligibleCandidates.value.length > 0 ? eligibleCandidates.value : candidates.value;
  if (pool.length === 0) {
    reelItems.value = [];
    reelPosition.value = 1;
    return;
  }

  const deck = { items: shufflePool(pool) };
  const top = takeNonSequentialCard(deck, pool, null, null);
  const mid = takeNonSequentialCard(deck, pool, top, null);
  const bot = takeNonSequentialCard(deck, pool, mid, null);

  reelItems.value = [
    { ...top, _reelKey: `idle-top-${top.user_id}-${Date.now()}` },
    { ...mid, _reelKey: `idle-mid-${mid.user_id}-${Date.now()}` },
    { ...bot, _reelKey: `idle-bot-${bot.user_id}-${Date.now()}` }
  ];
  reelPosition.value = 1;
}

function ensureValidSelectedPrize({ preferAvailable = false } = {}) {
  if (prizes.value.length === 0) {
    selectedPrizeId.value = null;
    return;
  }

  const current = prizes.value.find((p) => p.id === selectedPrizeId.value);
  if (current && (!preferAvailable || current.remaining_quota > 0)) {
    return;
  }

  const firstAvailable = prizes.value.find((p) => p.remaining_quota > 0);
  selectedPrizeId.value = firstAvailable ? firstAvailable.id : prizes.value[0].id;
}

function selectPrizeManually(prizeId) {
  if (isDrawing.value) return;
  const found = prizes.value.find((p) => p.id === Number(prizeId));
  if (!found) return;
  selectedPrizeId.value = found.id;
  justLockedWinner.value = false;
}

// ==================== API ACTIONS ====================
function syncPoolAndQuizQuery() {
  localStorage.setItem('raffle_pool_limit', effectiveLimitParam.value);
  const query = {};
  if (selectedQuizId.value) query.quiz_id = selectedQuizId.value;
  if (effectiveLimitParam.value !== '100') query.limit = effectiveLimitParam.value;
  router.replace({ path: '/undian', query });
}

async function fetchRaffleState() {
  loading.value = true;
  try {
    const params = { limit: effectiveLimitParam.value };
    if (selectedQuizId.value) params.quiz_id = selectedQuizId.value;
    const { data } = await api.get('/admin/ranking-raffle', { params });
    candidates.value = Array.isArray(data.candidates) ? data.candidates : [];
    totalRanked.value = Number(data.total_ranked || candidates.value.length);
    prizes.value = Array.isArray(data.prizes) ? data.prizes : [];
    winners.value = Array.isArray(data.winners) ? data.winners : [];
    quizzes.value = Array.isArray(data.quizzes) ? data.quizzes : [];

    ensureValidSelectedPrize({ preferAvailable: selectedPrizeId.value === null });
    refreshIdleReel();
  } catch (err) {
    console.error('Gagal memuat data undian:', err);
    alert(err.response?.data?.message || 'Gagal memuat data undian peserta.');
  } finally {
    loading.value = false;
  }
}

async function handleQuizChange() {
  syncPoolAndQuizQuery();
  spotlightRank.value = null;
  justLockedWinner.value = false;
  await fetchRaffleState();
}

async function handlePoolModeChange() {
  if (customLimitTimeoutId) clearTimeout(customLimitTimeoutId);
  if (poolMode.value === 'custom' && (!customLimit.value || customLimit.value < 1)) {
    customLimit.value = candidates.value.length || 50;
  }
  syncPoolAndQuizQuery();
  spotlightRank.value = null;
  justLockedWinner.value = false;
  await fetchRaffleState();
}

function scheduleCustomLimitFetch() {
  if (customLimitTimeoutId) clearTimeout(customLimitTimeoutId);
  if (!customLimit.value || Number(customLimit.value) < 1) return;
  customLimitTimeoutId = setTimeout(() => {
    applyCustomLimitNow();
  }, 400);
}

async function applyCustomLimitNow() {
  if (customLimitTimeoutId) {
    clearTimeout(customLimitTimeoutId);
    customLimitTimeoutId = null;
  }
  if (!customLimit.value || Number(customLimit.value) < 1) {
    customLimit.value = 1;
  }
  syncPoolAndQuizQuery();
  spotlightRank.value = null;
  justLockedWinner.value = false;
  await fetchRaffleState();
}

// ==================== DRAW ANIMATION ====================
function startDraw() {
  if (!canStartDraw.value) return;

  const pool = eligibleCandidates.value;
  const activePrize = selectedPrize.value;
  if (!activePrize || pool.length === 0) return;

  unlockAudio();
  winnerModalOpen.value = false;
  justLockedWinner.value = false;
  isDrawing.value = true;
  trailRanks.value = [];

  const winnerIdx = secureRandomInt(pool.length);
  const chosenWinner = pool[winnerIdx];

  const TARGET_INDEX = 56;
  const TOTAL_CARDS = TARGET_INDEX + 2;
  const currentVisible = displayReelItems.value;
  const fillerPool = pool.length >= 2 ? pool : candidates.value;
  const deck = { items: shufflePool(fillerPool) };
  const stamp = Date.now();

  // Pertahankan 3 kartu awal yang sedang tampil agar transisi frame ke-0 mulus tanpa loncatan visual
  const strip = [];
  const startTop = currentVisible[0] || takeNonSequentialCard(deck, fillerPool);
  const startMid = currentVisible[1] || takeNonSequentialCard(deck, fillerPool, startTop);
  const startBot = currentVisible[2] || takeNonSequentialCard(deck, fillerPool, startMid);

  strip.push({ ...startTop, _reelKey: `r-0-${stamp}` });
  strip.push({ ...startMid, _reelKey: `r-1-${stamp}` });
  strip.push({ ...startBot, _reelKey: `r-2-${stamp}` });

  let prevCard = startBot;
  for (let i = 3; i < TOTAL_CARDS; i++) {
    if (i === TARGET_INDEX) {
      strip.push({ ...chosenWinner, _reelKey: `r-win-${i}-${stamp}` });
      prevCard = chosenWinner;
      continue;
    }

    // Untuk kartu tepat sebelum pemenang (TARGET_INDEX - 1), pastikan juga tidak berurutan dengan pemenang
    const upcomingConstraint = i === TARGET_INDEX - 1 ? chosenWinner : null;
    const pick = takeNonSequentialCard(deck, fillerPool, prevCard, upcomingConstraint);
    strip.push({ ...pick, _reelKey: `r-${i}-${stamp}` });
    prevCard = pick;
  }

  reelItems.value = strip;
  reelPosition.value = 1;

  const startPos = 1;
  const totalDelta = TARGET_INDEX - startPos;
  const durationMs = 5600 + Math.random() * 600;
  const startTime = performance.now();

  let lastCenterIdx = 1;
  spotlightRank.value = strip[1].rank;

  const easeOutDramatic = (t) => 1 - Math.pow(1 - t, 4.8);

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const eased = easeOutDramatic(progress);

    const currentPos = startPos + totalDelta * eased;
    reelPosition.value = currentPos;

    const centerIdx = Math.round(currentPos);
    if (centerIdx !== lastCenterIdx && strip[centerIdx]) {
      const prevRank = strip[lastCenterIdx]?.rank;
      if (prevRank) {
        trailRanks.value = [prevRank, ...trailRanks.value.filter((r) => r !== prevRank)].slice(0, 3);
      }

      spotlightRank.value = strip[centerIdx].rank;
      const speedRatio = Math.max(0, 1 - progress);
      playRaffleSlotTick(speedRatio, isMuted.value);
      lastCenterIdx = centerIdx;
    }

    if (progress < 1) {
      drawRafId = requestAnimationFrame(step);
    } else {
      drawRafId = null;
      reelPosition.value = TARGET_INDEX;
      spotlightRank.value = chosenWinner.rank;
      trailRanks.value = [];
      justLockedWinner.value = true;
      playRaffleLockChime(isMuted.value);

      revealTimeoutId = setTimeout(() => {
        finalizeDrawWinner(chosenWinner, activePrize);
      }, 480);
    }
  };

  drawRafId = requestAnimationFrame(step);
}

async function finalizeDrawWinner(chosenWinner, activePrize) {
  try {
    const { data } = await api.post('/admin/ranking-raffle/winners', {
      prize_id: activePrize.id,
      quiz_id: selectedQuizId.value ? Number(selectedQuizId.value) : null,
      user_id: chosenWinner.user_id,
      rank_number: chosenWinner.rank,
      skor_tertinggi: chosenWinner.skor_tertinggi,
      waktu_tercepat: chosenWinner.waktu_tercepat
    });

    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;

    announcedWinner.value = data.winner || {
      id: null,
      prize_id: activePrize.id,
      prize_nama: activePrize.nama,
      prize_warna: activePrize.warna,
      prize_ikon: activePrize.ikon,
      user_id: chosenWinner.user_id,
      rank_number: chosenWinner.rank,
      nik: chosenWinner.nik,
      nama: chosenWinner.nama,
      no_whatsapp: chosenWinner.no_whatsapp,
      skor_tertinggi: chosenWinner.skor_tertinggi,
      waktu_tercepat: chosenWinner.waktu_tercepat
    };

    winnerModalOpen.value = true;
    playDoorprizeTrumpet(isMuted.value);
    launchConfetti();
  } catch (err) {
    console.error('Gagal menyimpan pemenang undian:', err);
    alert(err.response?.data?.message || 'Gagal menyimpan pemenang ke database.');
    await fetchRaffleState();
  } finally {
    isDrawing.value = false;
  }
}

function proceedToPrizeFromModal(targetPrizeId) {
  winnerModalOpen.value = false;
  selectPrizeManually(targetPrizeId);
}

async function handleForfeitFromModal() {
  if (!announcedWinner.value?.id) return;
  const w = announcedWinner.value;
  if (
    !window.confirm(
      `Tandai "${w.nama}" (Rank #${w.rank_number}) sebagai GUGUR / TIDAK HADIR?\n\nKuota hadiah ${w.prize_nama} akan dikembalikan untuk diundi ulang.`
    )
  ) {
    return;
  }

  try {
    const { data } = await api.patch(`/admin/ranking-raffle/winners/${w.id}/forfeit`);
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    selectedPrizeId.value = w.prize_id;
    winnerModalOpen.value = false;
    justLockedWinner.value = false;
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal memproses status gugur.');
  }
}

async function handleForfeitWinner(w) {
  if (
    !window.confirm(
      `Tandai "${w.nama}" (Rank #${w.rank_number}) sebagai GUGUR / TIDAK HADIR?\nKuota hadiah "${w.prize_nama}" akan terbuka kembali.`
    )
  ) {
    return;
  }
  try {
    const { data } = await api.patch(`/admin/ranking-raffle/winners/${w.id}/forfeit`);
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    selectedPrizeId.value = w.prize_id;
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal memperbarui status gugur.');
  }
}

async function handleDeleteWinner(w) {
  if (
    !window.confirm(
      `Hapus catatan "${w.nama}" dari daftar pemenang?\nKuota hadiah "${w.prize_nama}" akan kembali dan peserta ini dapat terpilih lagi.`
    )
  ) {
    return;
  }
  try {
    const { data } = await api.delete(`/admin/ranking-raffle/winners/${w.id}`);
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    ensureValidSelectedPrize();
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal menghapus catatan pemenang.');
  }
}

async function handleResetWinnersOnly() {
  if (!window.confirm('Reset seluruh daftar pemenang undian? Semua kuota hadiah akan kembali penuh.')) {
    return;
  }
  try {
    const { data } = await api.delete('/admin/ranking-raffle/reset');
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    spotlightRank.value = null;
    justLockedWinner.value = false;
    selectedPrizeId.value = prizes.value[0]?.id ?? null;
    refreshIdleReel();
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal mereset undian.');
  }
}

// ==================== PRIZE MANAGEMENT ====================
function resetPrizeForm() {
  editingPrizeId.value = null;
  prizeFormError.value = '';
  const nextOrder =
    prizes.value.length > 0 ? Math.max(...prizes.value.map((p) => Number(p.urutan || 0))) + 1 : 1;
  Object.assign(prizeForm, {
    nama: '',
    kuota: 1,
    urutan: nextOrder,
    warna: '#FFD84D',
    ikon: 'gift'
  });
}

function openManageModal() {
  resetPrizeForm();
  manageModalOpen.value = true;
}

function startEditPrize(p) {
  editingPrizeId.value = p.id;
  prizeFormError.value = '';
  Object.assign(prizeForm, {
    nama: p.nama,
    kuota: p.kuota,
    urutan: p.urutan,
    warna: p.warna || '#FFD84D',
    ikon: p.ikon || 'gift'
  });
}

async function handleSavePrize() {
  prizeSaving.value = true;
  prizeFormError.value = '';
  const payload = {
    nama: prizeForm.nama,
    kuota: Number(prizeForm.kuota || 1),
    urutan: Number(prizeForm.urutan || 1),
    warna: prizeForm.warna,
    ikon: prizeForm.ikon
  };

  try {
    if (editingPrizeId.value) {
      const { data } = await api.put(`/admin/ranking-raffle/prizes/${editingPrizeId.value}`, payload);
      if (Array.isArray(data.prizes)) prizes.value = data.prizes;
      if (Array.isArray(data.winners)) winners.value = data.winners;
    } else {
      const { data } = await api.post('/admin/ranking-raffle/prizes', payload);
      if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    }
    resetPrizeForm();
    ensureValidSelectedPrize();
  } catch (err) {
    prizeFormError.value = err.response?.data?.message || 'Gagal menyimpan hadiah.';
  } finally {
    prizeSaving.value = false;
  }
}

async function handleDeletePrize(p) {
  if (!window.confirm(`Hapus hadiah "${p.nama}" beserta riwayat pemenang pada hadiah ini?`)) return;
  try {
    const { data } = await api.delete(`/admin/ranking-raffle/prizes/${p.id}`);
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    ensureValidSelectedPrize({ preferAvailable: true });
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal menghapus hadiah.');
  }
}

async function handleFullResetDefault() {
  if (
    !window.confirm(
      'Kembalikan ke 7 daftar hadiah awal (1 TV, 1 Kulkas, 1 Kipas Angin, 1 Blender, 1 Mixer, 1 Rice Cooker, 5 Setrika) dan hapus semua pemenang?'
    )
  ) {
    return;
  }
  try {
    const { data } = await api.delete('/admin/ranking-raffle/reset', {
      params: { reset_prizes: '1' }
    });
    if (Array.isArray(data.prizes)) prizes.value = data.prizes;
    if (Array.isArray(data.winners)) winners.value = data.winners;
    selectedPrizeId.value = prizes.value[0]?.id ?? null;
    spotlightRank.value = null;
    justLockedWinner.value = false;
    resetPrizeForm();
    manageModalOpen.value = false;
    refreshIdleReel();
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal mereset setelan awal.');
  }
}

// ==================== CSV EXPORT ====================
function exportWinnersCsv() {
  if (activeWinners.value.length === 0) return;

  const headers = ['No', 'Hadiah', 'Peringkat', 'Nama Peserta', 'NIK', 'No WhatsApp', 'Skor', 'Waktu (Detik)', 'Jam Undian (WITA)'];
  const ordered = [...activeWinners.value].reverse();
  const rows = ordered.map((w, idx) => [
    idx + 1,
    `"${String(w.prize_nama || '').replace(/"/g, '""')}"`,
    w.rank_number,
    `"${String(w.nama || '').replace(/"/g, '""')}"`,
    `'${w.nik}`,
    `'${w.no_whatsapp}`,
    w.skor_tertinggi,
    w.waktu_tercepat ?? '',
    w.time_label || ''
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const poolSlug = effectiveLimitParam.value === 'all' ? 'semua' : `top${effectiveLimitParam.value}`;
  link.download = `pemenang-undian-${poolSlug}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==================== CONFETTI BURST ====================
const CONFETTI_COLORS = ['#FFD84D', '#A3F7BF', '#FF6B6B', '#93C5FD', '#C4B5FD', '#FF9F68', '#67E8F9'];

function launchConfetti() {
  const canvas = confettiCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (confettiRafId) cancelAnimationFrame(confettiRafId);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const particles = [];
  const spawnBurst = (originX, originY, count, spreadAngle, baseAngle, minSpeed = 8, maxSpeed = 19) => {
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        w: 8 + Math.random() * 7,
        h: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.28,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.08 + Math.random() * 0.12,
        alpha: 1
      });
    }
  };

  spawnBurst(width * 0.1, height * 0.78, 55, 0.95, -Math.PI / 3);
  spawnBurst(width * 0.9, height * 0.78, 55, 0.95, (-2 * Math.PI) / 3);
  spawnBurst(width * 0.5, height * 0.28, 65, Math.PI * 1.6, -Math.PI / 2, 6, 15);

  const render = () => {
    ctx.clearRect(0, 0, width, height);
    let alive = 0;

    for (const p of particles) {
      p.vy += 0.3;
      p.vx *= 0.986;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.tilt += p.tiltSpeed;

      if (p.y > height * 0.86) {
        p.alpha = Math.max(0, p.alpha - 0.028);
      }
      if (p.alpha <= 0 || p.y > height + 50) continue;

      alive++;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, Math.cos(p.tilt));
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (alive > 0) {
      confettiRafId = requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, width, height);
      confettiRafId = null;
    }
  };

  confettiRafId = requestAnimationFrame(render);
}

onMounted(async () => {
  await fetchRaffleState();
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  bulbIntervalId = setInterval(() => {
    bulbPhase.value = (bulbPhase.value + 1) % 2;
  }, 260);
});

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
  if (drawRafId) cancelAnimationFrame(drawRafId);
  if (confettiRafId) cancelAnimationFrame(confettiRafId);
  if (bulbIntervalId) clearInterval(bulbIntervalId);
  if (revealTimeoutId) clearTimeout(revealTimeoutId);
  if (customLimitTimeoutId) clearTimeout(customLimitTimeoutId);
});
</script>
