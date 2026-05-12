<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspaceStore';
import { useAuthStore } from '~/stores/authStore';
import { useConfirmStore } from '~/stores/confirmStore';
import { useToastStore } from '~/stores/toastStore';
import { Plus, FolderKanban, Users, Settings, MoreVertical, Calendar, Trash2 } from 'lucide-vue-next';
import { useTimeAgo } from '@vueuse/core';

const route = useRoute();
const router = useRouter();
const workspaceStore = useWorkspaceStore();
const authStore = useAuthStore();
const confirmStore = useConfirmStore();
const toast = useToastStore();

const isModalOpen = ref(false);
const isCreating = ref(false);
const newProject = ref({
  name: '',
  description: ''
});

const isInviteModalOpen = ref(false);
const isInviting = ref(false);
const inviteForm = ref({
  email: '',
  role: 'member'
});

const isEditModalOpen = ref(false);
const isUpdating = ref(false);
const editWorkspaceForm = ref({
  name: '',
  description: ''
});

function formatTimeAgo(dateString: string | undefined) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

onMounted(() => {
  const id = route.params.id as string;
  if (id) {
    workspaceStore.setActiveWorkspace(id);
  }
});

async function handleCreateProject() {
  if (!newProject.value.name.trim() || !workspace.value) return;
  
  isCreating.value = true;
  try {
    await workspaceStore.createProject(workspace.value.id, {
      name: newProject.value.name,
      description: newProject.value.description
    });
    isModalOpen.value = false;
    newProject.value = { name: '', description: '' };
  } catch (error) {
    console.error('Failed to create project', error);
  } finally {
    isCreating.value = false;
  }
}

const workspace = computed(() => workspaceStore.activeWorkspace);

const currentUserMember = computed(() => {
  if (!workspace.value || !authStore.user) return null;
  return workspace.value.users?.find(u => u.id === authStore.user?.id);
});

const isAdmin = computed(() => {
  if (!workspace.value || !authStore.user) return false;
  const userId = Number(authStore.user.id);
  const ownerId = Number(workspace.value.owner_id);
  if (ownerId === userId) return true;
  return currentUserMember.value?.pivot?.role === 'admin';
});

const isOwner = computed(() => {
  if (!workspace.value || !authStore.user) return false;
  const userId = Number(authStore.user.id);
  const ownerId = Number(workspace.value.owner_id);
  return ownerId === userId;
});

const canDelete = computed(() => {
  if (!isAdmin.value) return false;
  return workspace.value && (workspace.value.projects_count || 0) === 0 && (!workspace.value.projects || workspace.value.projects.length === 0);
});

async function handleDeleteWorkspace() {
  if (!workspace.value) return;
  
  if (!canDelete.value) {
    toast.error('Cannot delete workspace with associated projects');
    return;
  }

  const confirmed = await confirmStore.confirm({
    title: 'Delete Workspace',
    message: `Are you sure you want to delete "${workspace.value.name}"? This action cannot be undone.`,
    confirmText: 'Delete',
    type: 'danger'
  });

  if (confirmed) {
    try {
      await workspaceStore.deleteWorkspace(workspace.value.id);
      toast.success('Workspace deleted successfully');
      router.push('/workspaces');
    } catch (error) {
      toast.error('Failed to delete workspace');
    }
  }
}

async function handleInviteMember() {
  if (!inviteForm.value.email.trim() || !workspace.value) return;
  
  isInviting.value = true;
  try {
    await workspaceStore.inviteMember(
      workspace.value.id, 
      inviteForm.value.email, 
      inviteForm.value.role
    );
    toast.success('Invitation sent successfully');
    isInviteModalOpen.value = false;
    inviteForm.value = { email: '', role: 'member' };
  } catch (error: any) {
    console.error('Failed to invite member', error);
    toast.error(error.response?.data?.message || 'Failed to send invitation');
  } finally {
    isInviting.value = false;
  }
}

function openEditModal() {
  if (!workspace.value) return;
  editWorkspaceForm.value = {
    name: workspace.value.name,
    description: workspace.value.description || ''
  };
  isEditModalOpen.value = true;
}

async function handleUpdateWorkspace() {
  if (!isOwner.value || !editWorkspaceForm.value.name.trim() || !workspace.value) return;
  
  isUpdating.value = true;
  try {
    await workspaceStore.updateWorkspace(workspace.value.id, {
      name: editWorkspaceForm.value.name,
      description: editWorkspaceForm.value.description
    });
    toast.success('Workspace updated successfully');
    isEditModalOpen.value = false;
  } catch (error: any) {
    console.error('Failed to update workspace', error);
    toast.error(error.response?.data?.message || 'Failed to update workspace');
  } finally {
    isUpdating.value = false;
  }
}
</script>

<template>
  <div v-if="workspace" class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div class="text-sm breadcrumbs text-base-content/50 font-medium">
      <ul>
        <li><NuxtLink to="/workspaces">Workspaces</NuxtLink></li>
        <li class="text-base-content font-bold">{{ workspace.name }}</li>
      </ul>
    </div>
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-base-100 p-8 rounded-3xl border border-base-300 shadow-sm relative">
      <div class="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
        <div class="absolute top-0 right-0 p-4 opacity-5">
          <FolderKanban :size="120" />
        </div>
      </div>
      
      <div class="flex items-center gap-6 relative z-10">
        <div class="w-20 h-20 rounded-2xl bg-primary text-primary-content flex items-center justify-center font-black text-3xl shadow-xl shadow-primary/20">
          {{ workspace.name.charAt(0) }}
        </div>
        <div>
          <h1 class="text-4xl font-black tracking-tight">{{ workspace.name }}</h1>
          <div class="flex items-center gap-4 mt-2">
            <span class="flex items-center gap-1.5 text-sm font-semibold text-base-content/60">
              <Users :size="16" /> {{ workspace.members_count || 1 }} Members
            </span>
            <div class="badge badge-outline border-base-300 font-bold uppercase tracking-wider text-[10px] px-2 py-3">Team Plan</div>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 relative z-10">
        <div v-if="isAdmin" class="dropdown dropdown-end">
          <label tabindex="0" class="btn btn-ghost btn-square">
            <Settings :size="20" />
          </label>
          <ul tabindex="0" class="dropdown-content z-[20] menu p-2 shadow-2xl bg-base-100 rounded-box w-52 border border-base-300 mt-2">
            <li class="menu-title opacity-50">Workspace Settings</li>
            <li v-if="isOwner"><a @click="openEditModal"><Settings :size="16" /> Edit Details</a></li>
            <div class="divider my-1"></div>
            <li :class="{ 'disabled': !canDelete }">
              <a 
                @click="canDelete ? handleDeleteWorkspace() : null" 
                class="text-error flex flex-col items-start"
                :class="{ 'opacity-50 pointer-events-none': !canDelete }"
              >
              <span class="flex items-center gap-2">
                <Trash2 :size="16" /> 
                Delete Workspace
              </span>
                <span v-if="!canDelete" class="block text-[10px] opacity-70 font-medium leading-tight">Remove projects first</span>
              </a>
            </li>
          </ul>
        </div>
        <button @click="isModalOpen = true" class="btn btn-primary shadow-lg shadow-primary/20 gap-2">
          <Plus :size="20" />
          Create Project
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-2xl font-black tracking-tight">Active Projects</h2>
          <button class="btn btn-ghost btn-sm text-primary no-animation">View Archive</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NuxtLink 
            v-for="project in workspace.projects" 
            :key="project.id"
            :to="`/projects/${project.id}`"
            class="card bg-base-100 border border-base-300 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group"
          >
            <div class="card-body p-5">
              <div class="flex items-start justify-between">
                <div class="bg-base-200 p-2.5 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-content transition-colors">
                  <FolderKanban :size="20" />
                </div>
                <button class="btn btn-ghost btn-xs btn-square"><MoreVertical :size="16" /></button>
              </div>
              <h3 class="text-lg font-bold mt-4 tracking-tight group-hover:text-primary transition-colors">{{ project.name }}</h3>
              <p class="text-xs text-base-content/50 line-clamp-1 mt-1">{{ project.description || 'No description provided.' }}</p>
              
              <div class="flex items-center justify-between mt-6 pt-4 border-t border-base-200">
                <div class="flex items-center gap-3">
                  <div class="flex -space-x-2">
                    <div v-for="i in 3" :key="i" class="avatar border-2 border-base-100 w-6 h-6">
                      <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=proj-${project.id}-${i}`" />
                    </div>
                  </div>
                  <span class="text-[10px] font-bold text-base-content/30 uppercase">+{{ project.tasks_count || 0 }} Tasks</span>
                </div>
                <div class="text-[10px] font-bold text-base-content/40 flex items-center gap-1">
                  <Calendar :size="12" /> Updated {{ formatTimeAgo(project.updated_at) }}
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
      <div class="space-y-6">
        <h2 class="text-2xl font-black tracking-tight">Team Members</h2>
        <div class="bg-base-100 rounded-3xl border border-base-300 overflow-hidden">
          <div class="p-6 space-y-4">
            <div v-for="member in workspace.users" :key="member.id" class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="avatar online">
                  <div class="w-10 h-10 rounded-xl border border-base-300">
                    <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`" />
                  </div>
                </div>
                <div>
                  <div class="text-sm font-bold">{{ member.name }}</div>
                  <div class="text-[10px] text-base-content/50 uppercase tracking-widest font-bold">{{ member.pivot?.role || 'Member' }}</div>
                </div>
              </div>
              <button class="btn btn-ghost btn-xs btn-square"><MoreVertical :size="16" /></button>
            </div>
          </div>
          <div v-if="isAdmin" class="p-4 bg-base-200/50 border-t border-base-300">
            <button @click="isInviteModalOpen = true" class="btn btn-ghost btn-sm w-full gap-2">
              <Plus :size="16" />
              Invite Member
            </button>
          </div>
        </div>
      </div>
    </div>
    <ClientOnly>
      <div class="modal" :class="{ 'modal-open': isModalOpen }">
        <div class="modal-box bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden">
          <div class="bg-primary p-6 text-primary-content">
            <h3 class="font-black text-2xl tracking-tight">New Project</h3>
            <p class="text-primary-content/70 text-sm font-medium">Create a new board to organize your tasks.</p>
          </div>
          
          <form @submit.prevent="handleCreateProject" class="p-8 space-y-4">
            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Project Name</span>
              </label>
              <input 
                v-model="newProject.name"
                type="text" 
                placeholder="e.g. Q4 Marketing Campaign" 
                class="input input-bordered w-full bg-base-200 border-base-300 focus:border-primary"
                required
                autofocus
              />
            </div>

            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Description (Optional)</span>
              </label>
              <textarea 
                v-model="newProject.description"
                placeholder="What is this project about?" 
                class="textarea textarea-bordered w-full bg-base-200 border-base-300 focus:border-primary h-24"
              ></textarea>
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
                :disabled="isCreating || !newProject.name.trim()"
              >
                <span v-if="isCreating" class="loading loading-spinner loading-sm"></span>
                <span v-else>Create Project</span>
              </button>
            </div>
          </form>
        </div>
        <div class="modal-backdrop bg-base-900/40 backdrop-blur-sm" @click="isModalOpen = false"></div>
      </div>

      <div class="modal" :class="{ 'modal-open': isInviteModalOpen }">
        <div class="modal-box bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden">
          <div class="bg-primary p-6 text-primary-content">
            <h3 class="font-black text-2xl tracking-tight">Invite Member</h3>
            <p class="text-primary-content/70 text-sm font-medium">Add someone to your team to collaborate on projects.</p>
          </div>
          
          <form @submit.prevent="handleInviteMember" class="p-8 space-y-4">
            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Email Address</span>
              </label>
              <input 
                v-model="inviteForm.email"
                type="email" 
                placeholder="colleague@example.com" 
                class="input input-bordered w-full bg-base-200 border-base-300 focus:border-primary"
                required
              />
            </div>

            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Role</span>
              </label>
              <select v-model="inviteForm.role" class="select select-bordered w-full bg-base-200 border-base-300 focus:border-primary">
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>

            <div class="modal-action flex gap-3 mt-8">
              <button 
                type="button" 
                @click="isInviteModalOpen = false" 
                class="btn btn-ghost flex-1 font-bold"
                :disabled="isInviting"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                class="btn btn-primary flex-1 shadow-lg shadow-primary/20 font-bold"
                :disabled="isInviting || !inviteForm.email.trim()"
              >
                <span v-if="isInviting" class="loading loading-spinner loading-sm"></span>
                <span v-else>Send Invitation</span>
              </button>
            </div>
          </form>
        </div>
        <div class="modal-backdrop bg-base-900/40 backdrop-blur-sm" @click="isInviteModalOpen = false"></div>
      </div>

      <!-- Edit Workspace Modal -->
      <div class="modal" :class="{ 'modal-open': isEditModalOpen }">
        <div class="modal-box bg-base-100 border border-base-300 shadow-2xl p-0 overflow-hidden">
          <div class="bg-primary p-6 text-primary-content">
            <h3 class="font-black text-2xl tracking-tight">Edit Workspace</h3>
            <p class="text-primary-content/70 text-sm font-medium">Update the details for this workspace.</p>
          </div>
          
          <form @submit.prevent="handleUpdateWorkspace" class="p-8 space-y-4">
            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Workspace Name</span>
              </label>
              <input 
                v-model="editWorkspaceForm.name"
                type="text" 
                placeholder="Workspace Name" 
                class="input input-bordered w-full bg-base-200 border-base-300 focus:border-primary"
                required
              />
            </div>

            <div class="form-control">
              <label class="label">
                <span class="label-text font-bold">Description (Optional)</span>
              </label>
              <textarea 
                v-model="editWorkspaceForm.description"
                placeholder="What is this workspace for?" 
                class="textarea textarea-bordered w-full bg-base-200 border-base-300 focus:border-primary h-24"
              ></textarea>
            </div>

            <div class="modal-action flex gap-3 mt-8">
              <button 
                type="button" 
                @click="isEditModalOpen = false" 
                class="btn btn-ghost flex-1 font-bold"
                :disabled="isUpdating"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                class="btn btn-primary flex-1 shadow-lg shadow-primary/20 font-bold"
                :disabled="isUpdating || !editWorkspaceForm.name.trim()"
              >
                <span v-if="isUpdating" class="loading loading-spinner loading-sm"></span>
                <span v-else>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
        <div class="modal-backdrop bg-base-900/40 backdrop-blur-sm" @click="isEditModalOpen = false"></div>
      </div>
    </ClientOnly>
  </div>

  <div v-else class="flex items-center justify-center min-h-[60vh]">
    <span class="loading loading-spinner loading-lg text-primary"></span>
  </div>
</template>
