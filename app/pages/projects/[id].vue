<script setup lang="ts">
import { useBoardStore } from '~/stores/boardStore';
import { useWorkspaceStore } from '~/stores/workspaceStore';
import { 
  Plus, 
  Settings, 
  Share2, 
  Search, 
  Filter, 
  ChevronRight, 
  MoreHorizontal,
  LayoutDashboard,
  Trash2,
  Loader2
} from 'lucide-vue-next';
import { useAuthStore } from '~/stores/authStore';
import { useToastStore } from '~/stores/toastStore';
import TaskListView from '~/components/TaskListView.vue';
import TimelineView from '~/components/TimelineView.vue';
import { useConfirm } from '~/composables/useConfirm';

const route = useRoute();
const boardStore = useBoardStore();
const workspaceStore = useWorkspaceStore();
const toastStore = useToastStore();
const router = useRouter();
const { confirm } = useConfirm();
const authStore = useAuthStore();

onMounted(() => {
  const id = route.params.id as string;
  if (id) {
    boardStore.fetchProjectBoard(id);
  }
});

watch(() => boardStore.currentProject, (newProject) => {
  if (newProject?.workspace_id) {
    workspaceStore.setActiveWorkspace(newProject.workspace_id);
  }
}, { immediate: true });

const project = computed(() => boardStore.currentProject);
const boardRef = ref();
const isTaskModalOpen = ref(false);
const selectedTask = ref<any>(null);
const viewMode = ref<'board' | 'list' | 'timeline'>('board');

const isEditModalOpen = ref(false);
const isUpdating = ref(false);
const editProjectForm = ref({
  name: '',
  description: ''
});

const isAdmin = computed(() => {
  if (!project.value?.workspace || !authStore.user) return false;
  const userId = Number(authStore.user.id);
  const ownerId = Number(project.value.workspace.owner_id);
  if (ownerId === userId) return true;
  
  const member = project.value.workspace.users?.find(u => u.id === userId);
  return member?.pivot?.role === 'admin';
});

const openEditModal = () => {
  if (!project.value) return;
  editProjectForm.value = {
    name: project.value.name,
    description: project.value.description || ''
  };
  isEditModalOpen.value = true;
};

const handleUpdateProject = async () => {
  if (!project.value || !editProjectForm.value.name.trim()) return;
  
  isUpdating.value = true;
  try {
    await boardStore.updateProject(project.value.id, {
      name: editProjectForm.value.name,
      description: editProjectForm.value.description
    });
    toastStore.success('Project updated successfully');
    isEditModalOpen.value = false;
  } catch (error: any) {
    toastStore.error(error.response?.data?.message || 'Failed to update project');
  } finally {
    isUpdating.value = false;
  }
};

const handleEditTask = (task: any) => {
  selectedTask.value = task;
  isTaskModalOpen.value = true;
};

const createNewTask = () => {
  if (boardRef.value) {
    boardRef.value.openCreateModal();
  }
};

const handleDeleteProject = async () => {
  if (!project.value) return;
  
  if (boardStore.columns.length > 0) {
    toastStore.error('Cannot delete project because it still has lists. Please delete all lists first.');
    return;
  }

  const confirmed = await confirm({
    title: 'Delete Project',
    message: `Are you sure you want to delete the project "${project.value.name}"? This action cannot be undone.`,
    confirmText: 'Delete Project',
    type: 'danger'
  });

  if (!confirmed) return;

  try {
    await boardStore.deleteProject(project.value.id);
    toastStore.success('Project deleted successfully.');
    if (project.value.workspace_id) {
      router.push(`/workspace/${project.value.workspace_id}`);
    } else {
      router.push('/workspaces');
    }
  } catch (error) {
    toastStore.error('Failed to delete project.');
  }
};
</script>

<template>
  <div class="h-[calc(100vh-8rem)] flex flex-col gap-6 animate-in fade-in duration-500">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="bg-primary/10 text-primary p-3 rounded-2xl">
          <LayoutDashboard :size="24" />
        </div>
        <div>
          <div class="text-sm breadcrumbs text-base-content/40 p-0 mb-1">
            <ul class="min-h-0">
              <li class="font-medium"><NuxtLink to="/workspaces">Workspaces</NuxtLink></li>
              <li v-if="project?.workspace" class="font-medium">
                <NuxtLink :to="`/workspace/${project.workspace.id}`">{{ project.workspace.name }}</NuxtLink>
              </li>
            </ul>
          </div>
          <h1 class="text-3xl font-black tracking-tight flex items-center gap-2">
            {{ project?.name || 'Loading Project...' }}
            <button class="btn btn-ghost btn-xs btn-square"><ChevronRight :size="16" class="rotate-90" /></button>
          </h1>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="avatar-group -space-x-4 rtl:space-x-reverse mr-4">
          <div v-for="i in 4" :key="i" class="avatar border-2 border-base-100 w-8 h-8">
            <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=user-${i}`" />
          </div>
          <div class="avatar placeholder border-2 border-base-100 w-8 h-8">
            <div class="bg-neutral text-neutral-content rounded-full text-xs">
              <span>+3</span>
            </div>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm gap-2 border border-base-300">
          <Share2 :size="16" /> Share
        </button>
        <div class="dropdown dropdown-end">
          <button tabindex="0" class="btn btn-ghost btn-sm btn-square border border-base-300">
            <Settings :size="16" />
          </button>
          <ul tabindex="0" class="dropdown-content z-[30] menu p-2 shadow-xl bg-base-100 rounded-box w-56 mt-2 border border-base-300">
            <li class="menu-title px-4 py-2 opacity-50 text-[10px] font-black uppercase tracking-widest">Project Settings</li>
            <li v-if="isAdmin">
              <button @click="openEditModal" class="flex items-center gap-2">
                <Settings :size="14" />
                Edit Details
              </button>
            </li>
            <div v-if="isAdmin" class="divider my-1 opacity-10"></div>
            <li v-if="isAdmin">
              <button 
                @click="handleDeleteProject" 
                class="text-error flex items-center gap-2 hover:bg-error/10"
                :class="{ 'opacity-50 cursor-not-allowed': boardStore.columns.length > 0 }"
              >
                <Trash2 :size="14" />
                Delete Project
              </button>
              <div v-if="boardStore.columns.length > 0" class="px-4 py-1 text-[10px] text-error font-medium italic">
                (Empty all lists to delete)
              </div>
            </li>
            <li v-if="!isAdmin" class="px-4 py-2 text-xs opacity-50 italic">
              You don't have permission to modify this project.
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" :size="16" />
          <input 
            v-model="boardStore.searchQuery"
            type="text" 
            placeholder="Search tasks..." 
            class="input input-sm input-bordered w-64 pl-10 bg-base-100/50 border-base-300 focus:border-primary" 
          />
        </div>
        <div class="divider divider-horizontal mx-0"></div>
        <div class="dropdown">
          <label tabindex="0" :class="['btn btn-ghost btn-sm gap-2', boardStore.filterPriority ? 'text-primary' : '']">
            <Filter :size="14" /> {{ boardStore.filterPriority ? `Priority: ${boardStore.filterPriority}` : 'Filter' }}
          </label>
          <ul tabindex="0" class="dropdown-content z-[20] menu p-2 shadow-xl bg-base-100 rounded-box w-44 mt-1 border border-base-300">
            <li><a @click="boardStore.filterPriority = null" :class="{ 'bg-base-200': boardStore.filterPriority === null }">All Priorities</a></li>
            <li><a @click="boardStore.filterPriority = 'high'" :class="{ 'bg-base-200': boardStore.filterPriority === 'high' }" class="text-error">High Priority</a></li>
            <li><a @click="boardStore.filterPriority = 'medium'" :class="{ 'bg-base-200': boardStore.filterPriority === 'medium' }" class="text-warning">Medium Priority</a></li>
            <li><a @click="boardStore.filterPriority = 'low'" :class="{ 'bg-base-200': boardStore.filterPriority === 'low' }" class="text-success">Low Priority</a></li>
          </ul>
        </div>
        <div class="dropdown">
          <label tabindex="0" class="btn btn-ghost btn-sm gap-2">
            Sort by: <span class="capitalize">{{ boardStore.sortBy }}</span> <ChevronRight :size="14" class="rotate-90" />
          </label>
          <ul tabindex="0" class="dropdown-content z-[20] menu p-2 shadow-xl bg-base-100 rounded-box w-44 mt-1 border border-base-300">
            <li><a @click="boardStore.sortBy = 'position'" :class="{ 'bg-base-200': boardStore.sortBy === 'position' }">Default Position</a></li>
            <li><a @click="boardStore.sortBy = 'priority'" :class="{ 'bg-base-200': boardStore.sortBy === 'priority' }">Priority</a></li>
            <li><a @click="boardStore.sortBy = 'due_date'" :class="{ 'bg-base-200': boardStore.sortBy === 'due_date' }">Due Date</a></li>
            <li><a @click="boardStore.sortBy = 'title'" :class="{ 'bg-base-200': boardStore.sortBy === 'title' }">Title</a></li>
          </ul>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex bg-base-300/30 p-1 rounded-xl">
          <button 
            @click="viewMode = 'board'"
            :class="['btn btn-sm border-none', viewMode === 'board' ? 'btn-primary shadow-none' : 'btn-ghost']"
          >
            Board
          </button>
          <button 
            @click="viewMode = 'timeline'"
            :class="['btn btn-sm border-none', viewMode === 'timeline' ? 'btn-primary shadow-none' : 'btn-ghost']"
          >
            Timeline
          </button>
          <button 
            @click="viewMode = 'list'"
            :class="['btn btn-sm border-none', viewMode === 'list' ? 'btn-primary shadow-none' : 'btn-ghost']"
          >
            List
          </button>
        </div>
        <button 
          @click="createNewTask"
          class="btn btn-primary btn-sm gap-2 shadow-lg shadow-primary/20"
        >
          <Plus :size="16" /> New Task
        </button>
      </div>
    </div>
    <div class="flex-1 overflow-hidden">
      <template v-if="!boardStore.isLoading">
        <Board 
          v-if="viewMode === 'board'"
          ref="boardRef" 
          @edit-task="handleEditTask"
        />
        <TaskListView 
          v-else-if="viewMode === 'list'"
          @edit-task="handleEditTask"
        />
        <TimelineView 
          v-else-if="viewMode === 'timeline'"
          @edit-task="handleEditTask"
        />
        <div v-else class="flex items-center justify-center h-full text-base-content/40 italic">
          Timeline view coming soon...
        </div>
      </template>
      <div v-else class="flex gap-6 overflow-x-auto pb-4 h-full">
        <div v-for="i in 3" :key="i" class="flex-none w-80 bg-base-300/30 rounded-2xl p-4 space-y-4 animate-pulse">
          <div class="h-4 bg-base-300 rounded w-1/2"></div>
          <div v-for="j in 3" :key="j" class="h-32 bg-base-100 rounded-xl"></div>
        </div>
      </div>
    </div>
    <TaskModal 
      v-if="selectedTask"
      :task="selectedTask"
      :is-open="isTaskModalOpen"
      @close="isTaskModalOpen = false"
    />

    <ClientOnly>
      <div class="modal" :class="{ 'modal-open': isEditModalOpen }">
        <div class="modal-box bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden">
          <div class="bg-primary p-6 text-primary-content">
            <h3 class="font-black text-2xl tracking-tight">Edit Project</h3>
            <p class="text-primary-content/70 text-sm font-medium">Update the details for this board.</p>
          </div>
          
          <form @submit.prevent="handleUpdateProject" class="p-8 space-y-4">
            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold text-[10px] uppercase tracking-widest text-base-content/40">Project Name</span>
              </label>
              <input 
                v-model="editProjectForm.name"
                type="text" 
                placeholder="Project Name" 
                class="input input-bordered w-full bg-base-200 border-base-300 focus:border-primary rounded-2xl"
                required
              />
            </div>

            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold text-[10px] uppercase tracking-widest text-base-content/40">Description (Optional)</span>
              </label>
              <textarea 
                v-model="editProjectForm.description"
                placeholder="What is this project about?" 
                class="textarea textarea-bordered w-full bg-base-200 border-base-300 focus:border-primary h-24 rounded-2xl"
              ></textarea>
            </div>

            <div class="modal-action flex gap-3 mt-8">
              <button 
                type="button" 
                @click="isEditModalOpen = false" 
                class="btn btn-ghost flex-1 font-bold rounded-2xl"
                :disabled="isUpdating"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                class="btn btn-primary flex-1 shadow-lg shadow-primary/20 font-bold rounded-2xl"
                :disabled="isUpdating || !editProjectForm.name.trim()"
              >
                <Loader2 v-if="isUpdating" class="animate-spin" :size="18" />
                <span v-else>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
        <div class="modal-backdrop bg-base-900/40 backdrop-blur-sm" @click="isEditModalOpen = false"></div>
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped>
:deep(.max-w-7xl) {
  max-width: 100% !important;
  padding-left: 2rem;
  padding-right: 2rem;
}
</style>
