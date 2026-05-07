<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspaceStore';
import { Plus, Users, Layout, ChevronRight, Search } from 'lucide-vue-next';

const workspaceStore = useWorkspaceStore();
const searchQuery = ref('');
const isModalOpen = ref(false);
const newWorkspaceName = ref('');
const isCreating = ref(false);

onMounted(() => {
  workspaceStore.fetchWorkspaces();
});

const filteredWorkspaces = computed(() => {
  return workspaceStore.workspaces.filter(ws => 
    ws.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

async function handleCreate() {
  if (!newWorkspaceName.value.trim()) return;
  
  isCreating.value = true;
  try {
    await workspaceStore.createWorkspace(newWorkspaceName.value);
    isModalOpen.value = false;
    newWorkspaceName.value = '';
  } catch (error) {
    console.error('Failed to create workspace', error);
  } finally {
    isCreating.value = false;
  }
}
</script>

<template>
  <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div class="space-y-1">
        <h1 class="text-4xl font-black tracking-tight">Your Workspaces</h1>
        <p class="text-base-content/60 font-medium">Select a workspace to manage your projects and teams</p>
      </div>
      <button 
        @click="isModalOpen = true"
        class="btn btn-primary shadow-lg shadow-primary/20 gap-2"
      >
        <Plus :size="20" />
        New Workspace
      </button>
    </div>

    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row gap-4 items-center justify-between bg-base-100 p-4 rounded-2xl border border-base-300 shadow-sm">
      <div class="relative w-full sm:w-96">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" :size="18" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Search workspaces..." 
          class="input input-bordered w-full pl-12 bg-base-200/50 border-base-300 focus:border-primary"
        />
      </div>
      <div class="flex gap-2">
        <button class="btn btn-ghost btn-sm btn-square"><Layout :size="18" /></button>
        <button class="btn btn-ghost btn-sm btn-square opacity-40"><Users :size="18" /></button>
      </div>
    </div>

    <!-- Workspaces Grid -->
    <div v-if="workspaceStore.isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 3" :key="i" class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body gap-4">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 bg-base-300 rounded-2xl animate-pulse"></div>
            <div class="space-y-2 flex-1">
              <div class="h-4 bg-base-300 rounded w-3/4 animate-pulse"></div>
              <div class="h-3 bg-base-300 rounded w-1/2 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <NuxtLink 
        v-for="ws in filteredWorkspaces" 
        :key="ws.id"
        :to="`/workspace/${ws.id}`"
        class="card bg-base-100 border border-base-300 shadow-sm hover:shadow-2xl hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
      >
        <div class="card-body p-6">
          <div class="flex items-start justify-between">
            <div class="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-2xl group-hover:bg-primary group-hover:text-primary-content transition-all duration-500 shadow-inner">
              {{ ws.name.charAt(0) }}
            </div>
            <div class="bg-base-200 p-2 rounded-xl text-base-content/30 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
              <ChevronRight :size="20" />
            </div>
          </div>
          
          <div class="mt-6">
            <h3 class="text-xl font-black tracking-tight group-hover:text-primary transition-colors">{{ ws.name }}</h3>
            <p class="text-sm text-base-content/60 mt-1 line-clamp-1 font-medium">{{ ws.description || 'Collaborative workspace for your team.' }}</p>
          </div>

          <div class="flex items-center justify-between mt-8 pt-4 border-t border-base-200">
            <div class="flex items-center gap-4 text-[10px] font-black text-base-content/40 uppercase tracking-widest">
              <div class="flex items-center gap-1.5 group-hover:text-base-content transition-colors">
                <Layout :size="14" />
                {{ ws.projects_count || 0 }} Projects
              </div>
              <div class="flex items-center gap-1.5 group-hover:text-base-content transition-colors">
                <Users :size="14" />
                {{ ws.members_count || 1 }} Members
              </div>
            </div>
            
            <div class="avatar-group -space-x-3 rtl:space-x-reverse opacity-70 group-hover:opacity-100 transition-opacity">
              <div v-for="i in 3" :key="i" class="avatar border-2 border-base-100 w-7 h-7">
                <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${ws.id}-${i}`" />
              </div>
            </div>
          </div>
        </div>
      </NuxtLink>

      <!-- Empty State / Add New -->
      <div v-if="filteredWorkspaces.length === 0" class="col-span-full py-20 flex flex-col items-center text-center">
        <div class="w-20 h-20 bg-base-300/30 rounded-full flex items-center justify-center text-base-content/20 mb-4">
          <Search :size="40" />
        </div>
        <h3 class="text-xl font-bold">No workspaces found</h3>
        <p class="text-base-content/50">Try adjusting your search or create a new workspace.</p>
        <button @click="isModalOpen = true" class="btn btn-primary btn-outline mt-6">Create your first workspace</button>
      </div>
    </div>

    <!-- Create Workspace Modal -->
    <ClientOnly>
      <div class="modal" :class="{ 'modal-open': isModalOpen }">
        <div class="modal-box bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden">
          <div class="bg-primary p-6 text-primary-content">
            <h3 class="font-black text-2xl tracking-tight">Create Workspace</h3>
            <p class="text-primary-content/70 text-sm font-medium">Define a new space for your team and projects.</p>
          </div>
          
          <form @submit.prevent="handleCreate" class="p-8 space-y-6">
            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Workspace Name</span>
              </label>
              <input 
                v-model="newWorkspaceName"
                type="text" 
                placeholder="e.g. Marketing Team, Product Development" 
                class="input input-bordered w-full bg-base-200 border-base-300 focus:border-primary"
                required
                autofocus
              />
            </div>

            <div class="modal-action flex gap-3 mt-8">
              <button 
                type="button" 
                @click="isModalOpen = false" 
                class="btn btn-ghost flex-1 font-bold"
                :disabled="isCreating"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                class="btn btn-primary flex-1 shadow-lg shadow-primary/20 font-bold"
                :disabled="isCreating || !newWorkspaceName.trim()"
              >
                <span v-if="isCreating" class="loading loading-spinner loading-sm"></span>
                <span v-else>Create Space</span>
              </button>
            </div>
          </form>
        </div>
        <div class="modal-backdrop bg-base-900/40 backdrop-blur-sm" @click="isModalOpen = false"></div>
      </div>
    </ClientOnly>
  </div>
</template>
