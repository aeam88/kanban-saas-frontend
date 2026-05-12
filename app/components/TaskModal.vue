<script setup lang="ts">
import { X, Calendar, Tag, User, AlignLeft, MessageSquare, Paperclip, Trash2, Loader2, ChevronDown } from 'lucide-vue-next';
import { useBoardStore } from '~/stores/boardStore';
import { useWorkspaceStore } from '~/stores/workspaceStore';
import { useToastStore } from '~/stores/toastStore';
import { useConfirm } from '~/composables/useConfirm';

const props = defineProps({
  task: {
    type: Object,
    required: true
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'update']);
const boardStore = useBoardStore();
const workspaceStore = useWorkspaceStore();
const toastStore = useToastStore();
const { confirm } = useConfirm();
const isDeleting = ref(false);
const isSaving = ref(false);

const formattedDueDate = computed({
  get: () => {
    if (!props.task.due_date) return '';
    return props.task.due_date.split('T')[0];
  },
  set: (val) => {
    props.task.due_date = val;
  }
});

const closeModal = () => emit('close');

const handleSave = async () => {
  isSaving.value = true;
  try {
    await boardStore.updateTask(props.task.id, props.task.board_id, {
      title: props.task.title,
      description: props.task.description,
      priority: props.task.priority,
      due_date: props.task.due_date,
      assigned_to: props.task.assigned_to,
    });
    closeModal();
  } catch (error) {
    toastStore.error('Failed to save changes');
  } finally {
    isSaving.value = false;
  }
};

const handleDelete = async () => {
  const confirmed = await confirm({
    title: 'Delete Task',
    message: 'Are you sure you want to delete this task? This action cannot be undone.',
    confirmText: 'Delete Task',
    type: 'danger'
  });

  if (!confirmed) return;
  
  isDeleting.value = true;
  try {
    await boardStore.deleteTask(props.task.id, props.task.board_id);
    closeModal();
  } catch (error) {
    toastStore.error('Failed to delete task');
  } finally {
    isDeleting.value = false;
  }
};
</script>

<template>
  <div v-if="isOpen" class="modal modal-open">
    <div class="modal-box max-w-3xl p-0 bg-base-100 border border-base-300 shadow-2xl rounded-3xl">
      <div class="bg-base-200/50 px-8 py-6 border-b border-base-300 flex justify-between items-start rounded-t-3xl">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <div class="dropdown dropdown-bottom">
              <label tabindex="0" :class="['badge badge-sm font-bold uppercase tracking-widest text-[10px] cursor-pointer gap-1', task.priority === 'high' ? 'badge-error' : task.priority === 'medium' ? 'badge-warning' : 'badge-success']">
                {{ task.priority || 'No priority' }}
                <ChevronDown :size="10" />
              </label>
              <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow-xl bg-base-200 rounded-2xl w-40 mt-2 border border-base-300">
                <li><a @click="task.priority = 'low'" class="text-success font-bold text-xs uppercase tracking-widest">Low</a></li>
                <li><a @click="task.priority = 'medium'" class="text-warning font-bold text-xs uppercase tracking-widest">Medium</a></li>
                <li><a @click="task.priority = 'high'" class="text-error font-bold text-xs uppercase tracking-widest">High</a></li>
              </ul>
            </div>
            <span class="text-[10px] font-bold text-base-content/40 uppercase tracking-widest">IN {{ task.column_name || 'Project' }}</span>
          </div>
          <h2 class="text-2xl font-black tracking-tight">{{ task.title }}</h2>
        </div>
        <button @click="closeModal" class="btn btn-ghost btn-sm btn-square">
          <X :size="20" />
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3">
        <div class="md:col-span-2 p-8 space-y-8 h-[60vh] overflow-y-auto">
          <section class="space-y-3">
            <div class="flex items-center gap-2 text-sm font-bold text-base-content/70">
              <AlignLeft :size="18" /> Description
            </div>
            <textarea 
              v-model="task.description" 
              class="textarea textarea-bordered w-full h-32 bg-base-200/50 border-base-300 focus:border-primary resize-none"
              placeholder="Add a more detailed description..."
            ></textarea>
          </section>
          <section class="space-y-4">
            <div class="flex items-center gap-2 text-sm font-bold text-base-content/70">
              <MessageSquare :size="18" /> Activity
            </div>
            <div class="flex gap-4">
              <div class="avatar">
                <div class="w-8 h-8 rounded-lg">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=me" />
                </div>
              </div>
              <div class="flex-1">
                <input type="text" placeholder="Write a comment..." class="input input-bordered w-full input-sm bg-base-200/50 border-base-300" />
              </div>
            </div>
            <div v-for="i in 2" :key="i" class="flex gap-4 group">
              <div class="avatar">
                <div class="w-8 h-8 rounded-lg">
                  <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=user-${i}`" />
                </div>
              </div>
              <div class="flex-1 space-y-1">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-black">User {{ i }}</span>
                  <span class="text-[10px] text-base-content/40 font-bold uppercase">2h ago</span>
                </div>
                <div class="bg-base-200/50 p-3 rounded-2xl text-sm border border-base-300">
                  This task is progressing well. I've finished the initial draft.
                </div>
              </div>
            </div>
          </section>
        </div>
        <div class="bg-base-200/30 p-8 border-l border-base-300 space-y-6 rounded-br-3xl">
          <div class="space-y-4">
            <h3 class="text-[10px] font-black text-base-content/40 uppercase tracking-widest">Details</h3>
            
            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs">
                <span class="text-base-content/60 flex items-center gap-2"><User :size="14" /> Assignee</span>
                <div class="dropdown dropdown-end">
                  <div tabindex="0" class="flex items-center gap-2 cursor-pointer hover:bg-base-300/50 p-1 rounded-lg transition-colors">
                    <div v-if="task.assignee" class="avatar border-2 border-base-100 w-6 h-6 rounded-full overflow-hidden" :title="task.assignee.name">
                      <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.name}`" />
                    </div>
                    <span :class="['font-bold', task.assignee ? '' : 'text-base-content/30 italic']">
                      {{ task.assignee?.name || 'Unassigned' }}
                    </span>
                    <ChevronDown :size="12" class="opacity-40" />
                  </div>
                  <ul tabindex="0" class="dropdown-content z-[50] menu p-2 shadow-xl bg-base-100 rounded-2xl w-56 mt-1 border border-base-300">
                    <li class="menu-title px-4 py-2 opacity-50 text-[10px] font-black uppercase tracking-widest">Assign to</li>
                    <li>
                      <a @click="task.assigned_to = null; task.assignee = undefined" class="flex items-center gap-3 py-2">
                        <div class="w-6 h-6 rounded-full bg-base-300 flex items-center justify-center">
                          <User :size="12" class="opacity-40" />
                        </div>
                        <span class="text-xs font-medium">Unassigned</span>
                      </a>
                    </li>
                    <div class="divider my-1 opacity-10"></div>
                    <li v-for="member in workspaceStore.activeWorkspace?.users" :key="member.id">
                      <a @click="task.assigned_to = member.id; task.assignee = member" class="flex items-center gap-3 py-2">
                        <div class="avatar w-6 h-6 rounded-full overflow-hidden">
                          <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`" />
                        </div>
                        <span class="text-xs font-medium">{{ member.name }}</span>
                        <div v-if="task.assigned_to === member.id" class="ml-auto w-2 h-2 bg-primary rounded-full"></div>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              <div class="flex items-center justify-between text-xs">
                <span class="text-base-content/60 flex items-center gap-2"><Calendar :size="14" /> Due Date</span>
                <input 
                  type="date" 
                  v-model="formattedDueDate"
                  class="input input-ghost input-xs font-bold text-right focus:bg-base-100 focus:border-base-300"
                />
              </div>

              <div class="flex items-center justify-between text-xs">
                <span class="text-base-content/60 flex items-center gap-2"><Tag :size="14" /> Labels</span>
                <div class="flex gap-1">
                  <div v-for="tag in task.tags" :key="tag" class="badge badge-outline badge-xs opacity-70">{{ tag }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="divider opacity-50"></div>

          <div class="space-y-2">
            <h3 class="text-[10px] font-black text-base-content/40 uppercase tracking-widest">Actions</h3>
            <button class="btn btn-ghost btn-sm w-full justify-start gap-3 border border-base-300 bg-base-100">
              <Paperclip :size="14" /> Attachments
            </button>
            <button 
              @click="handleDelete"
              class="btn btn-ghost btn-sm w-full justify-start gap-3 border border-error/20 bg-error/5 text-error hover:bg-error hover:text-error-content transition-colors"
              :disabled="isDeleting"
            >
              <Trash2 v-if="!isDeleting" :size="14" />
              <Loader2 v-else class="animate-spin" :size="14" />
              {{ isDeleting ? 'Deleting...' : 'Delete Task' }}
            </button>
            <button 
              @click="handleSave"
              class="btn btn-primary btn-sm w-full gap-2 mt-4"
              :disabled="isSaving"
            >
              <Loader2 v-if="isSaving" class="animate-spin" :size="14" />
              {{ isSaving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop bg-base-content/20 backdrop-blur-sm" @click="closeModal"></div>
  </div>
</template>
