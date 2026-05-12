<script setup lang="ts">
import { X, Type, AlignLeft, Flag, Loader2, User, ChevronDown, Calendar } from 'lucide-vue-next';
import { useBoardStore } from '~/stores/boardStore';
import { useWorkspaceStore } from '~/stores/workspaceStore';

const props = defineProps({
  isOpen: Boolean,
  boardId: {
    type: [Number, String],
    required: true
  }
});

const emit = defineEmits(['close', 'created']);
const boardStore = useBoardStore();
const workspaceStore = useWorkspaceStore();

const form = ref({
  title: '',
  description: '',
  priority: 'medium' as 'low' | 'medium' | 'high',
  assigned_to: null as number | null,
  due_date: new Date().toISOString().split('T')[0]
});

const selectedAssignee = computed(() => {
  if (!form.value.assigned_to) return null;
  return workspaceStore.activeWorkspace?.users?.find(u => u.id === form.value.assigned_to);
});

const isSubmitting = ref(false);
const error = ref('');

const resetForm = () => {
  form.value = {
    title: '',
    description: '',
    priority: 'medium',
    assigned_to: null,
    due_date: new Date().toISOString().split('T')[0]
  };
  error.value = '';
};

const handleClose = () => {
  resetForm();
  emit('close');
};

const handleSubmit = async () => {
  if (!form.value.title.trim()) {
    error.value = 'Title is required';
    return;
  }

  isSubmitting.value = true;
  error.value = '';

  try {
    const newTask = await boardStore.createTask(props.boardId, form.value);
    emit('created', newTask);
    handleClose();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to create task. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div v-if="isOpen" class="modal modal-open">
    <div class="modal-box max-w-lg p-0 bg-base-100 border border-base-300 shadow-2xl rounded-3xl animate-in zoom-in duration-300">
      <div class="bg-base-200/50 px-8 py-6 border-b border-base-300 flex justify-between items-center rounded-t-3xl">
        <h2 class="text-xl font-black tracking-tight flex items-center gap-2">
          <div class="w-2 h-6 bg-primary rounded-full"></div>
          Create New Task
        </h2>
        <button @click="handleClose" class="btn btn-ghost btn-sm btn-square hover:bg-base-300 rounded-xl transition-colors">
          <X :size="20" />
        </button>
      </div>
      <div class="p-8 space-y-6">
        <BaseAlert v-if="error" type="error">
          {{ error }}
        </BaseAlert>

        <div class="space-y-2">
          <label class="text-[10px] font-black text-base-content/40 uppercase tracking-widest flex items-center gap-2 px-1">
            <Type :size="12" /> Task Title
          </label>
          <input 
            v-model="form.title"
            type="text" 
            placeholder="What needs to be done?" 
            class="input input-bordered w-full bg-base-200/30 border-base-300 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl transition-all font-medium"
            autofocus
            @keyup.enter="handleSubmit"
          />
        </div>

        <div class="space-y-2">
          <label class="text-[10px] font-black text-base-content/40 uppercase tracking-widest flex items-center gap-2 px-1">
            <AlignLeft :size="12" /> Description (Optional)
          </label>
          <textarea 
            v-model="form.description"
            class="textarea textarea-bordered w-full h-32 bg-base-200/30 border-base-300 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl transition-all resize-none"
            placeholder="Add some details..."
          ></textarea>
        </div>

        <div class="space-y-2">
          <label class="text-[10px] font-black text-base-content/40 uppercase tracking-widest flex items-center gap-2 px-1">
            <Flag :size="12" /> Priority
          </label>
          <div class="flex gap-2">
            <button 
              v-for="p in (['low', 'medium', 'high'] as const)" 
              :key="p"
              type="button"
              @click="form.priority = p"
              :class="[
                'flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2',
                form.priority === p 
                  ? (p === 'high' ? 'bg-error border-error text-error-content' : p === 'medium' ? 'bg-warning border-warning text-warning-content' : 'bg-info border-info text-info-content')
                  : 'bg-transparent border-base-300 text-base-content/40 hover:border-base-content/20'
              ]"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-[10px] font-black text-base-content/40 uppercase tracking-widest flex items-center gap-2 px-1">
            <Calendar :size="12" /> Due Date
          </label>
          <input 
            v-model="form.due_date"
            type="date" 
            class="input input-bordered w-full bg-base-200/30 border-base-300 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-2xl transition-all font-medium"
          />
        </div>

        <div class="space-y-2">
          <label class="text-[10px] font-black text-base-content/40 uppercase tracking-widest flex items-center gap-2 px-1">
            <User :size="12" /> Assignee
          </label>
          <div class="dropdown w-full">
            <div tabindex="0" class="flex items-center justify-between w-full p-3 rounded-2xl bg-base-200/30 border border-base-300 cursor-pointer hover:border-primary/50 transition-all">
              <div class="flex items-center gap-3">
                <div v-if="selectedAssignee" class="avatar w-6 h-6 rounded-full overflow-hidden">
                  <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedAssignee.name}`" />
                </div>
                <div v-else class="w-6 h-6 rounded-full bg-base-300 flex items-center justify-center">
                  <User :size="12" class="opacity-40" />
                </div>
                <span :class="['text-sm font-medium', selectedAssignee ? '' : 'text-base-content/40']">
                  {{ selectedAssignee?.name || 'Select an assignee...' }}
                </span>
              </div>
              <ChevronDown :size="16" class="opacity-40" />
            </div>
            <ul tabindex="0" class="dropdown-content z-[60] menu p-2 shadow-xl bg-base-100 rounded-2xl w-full mt-1 border border-base-300">
              <li>
                <a @click="form.assigned_to = null" class="flex items-center gap-3 py-2">
                  <div class="w-6 h-6 rounded-full bg-base-300 flex items-center justify-center">
                    <User :size="12" class="opacity-40" />
                  </div>
                  <span class="text-xs font-medium">Unassigned</span>
                </a>
              </li>
              <div class="divider my-1 opacity-10"></div>
              <li v-for="member in workspaceStore.activeWorkspace?.users" :key="member.id">
                <a @click="form.assigned_to = member.id" class="flex items-center gap-3 py-2">
                  <div class="avatar w-6 h-6 rounded-full overflow-hidden">
                    <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`" />
                  </div>
                  <span class="text-xs font-medium">{{ member.name }}</span>
                  <div v-if="form.assigned_to === member.id" class="ml-auto w-2 h-2 bg-primary rounded-full"></div>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="bg-base-200/50 px-8 py-6 border-t border-base-300 flex justify-end gap-3 rounded-b-3xl">
        <button @click="handleClose" class="btn btn-ghost rounded-2xl font-bold">Cancel</button>
        <button 
          @click="handleSubmit" 
          class="btn btn-primary px-8 rounded-2xl font-black shadow-lg shadow-primary/20"
          :disabled="isSubmitting"
        >
          <Loader2 v-if="isSubmitting" class="animate-spin" :size="18" />
          {{ isSubmitting ? 'Creating...' : 'Create Task' }}
        </button>
      </div>
    </div>
    <div class="modal-backdrop bg-base-content/20 backdrop-blur-sm" @click="handleClose"></div>
  </div>
</template>
