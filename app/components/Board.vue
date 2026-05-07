<script setup lang="ts">
import draggable from 'vuedraggable';
import { useBoardStore } from '~/stores/boardStore';
import { useToastStore } from '~/stores/toastStore';
import { Plus, MoreHorizontal, X, Trash2 } from 'lucide-vue-next';
import TaskCreateModal from './TaskCreateModal.vue';

const boardStore = useBoardStore();
const toastStore = useToastStore();

const isCreateModalOpen = ref(false);
const activeBoardId = ref<number | string | null>(null);

const isAddingColumn = ref(false);
const newColumnName = ref('');

const handleCreateColumn = async () => {
  if (!newColumnName.value.trim()) return;
  try {
    await boardStore.createColumn(newColumnName.value.trim());
    newColumnName.value = '';
    isAddingColumn.value = false;
  } catch (error) {
    console.error('Failed to create column', error);
  }
};

const openCreateModal = (boardId?: number | string) => {
  // If no boardId provided, use the first column's ID
  if (!boardId) {
    boardId = boardStore.columns[0]?.id;
  }
  
  if (boardId) {
    activeBoardId.value = boardId;
    isCreateModalOpen.value = true;
  } else {
    // If we still don't have a boardId, it means there are no columns
    toastStore.warn('Please create at least one list (column) before adding tasks.');
  }
};

const emit = defineEmits(['edit-task']);

defineExpose({
  openCreateModal
});

const onTaskMove = (evt: any, columnId: number | string) => {
  const taskId = evt.added?.element.id || evt.moved?.element.id;
  const newIndex = evt.added?.newIndex || evt.moved?.newIndex;
  
  if (taskId !== undefined && newIndex !== undefined) {
    boardStore.moveTask(taskId, columnId, columnId, newIndex);
  }
};

const handleDeleteColumn = async (column: any) => {
  if (column.tasks.length > 0) {
    toastStore.error(`Cannot delete list "${column.name}" because it contains tasks.`);
    return;
  }

  if (!confirm(`Are you sure you want to delete the list "${column.name}"?`)) return;

  try {
    await boardStore.deleteColumn(column.id);
    toastStore.success(`List "${column.name}" deleted successfully.`);
  } catch (error) {
    toastStore.error('Failed to delete list.');
  }
};
</script>

<template>
  <div class="flex gap-6 overflow-x-auto pb-4 h-[calc(100vh-12rem)] min-h-[500px]">
    <div 
      v-for="column in boardStore.columns" 
      :key="column.id" 
      class="flex-none w-80 flex flex-col bg-base-300/50 rounded-2xl border border-base-300 p-3"
    >
      <!-- Column Header -->
      <div class="flex items-center justify-between mb-4 px-2">
        <div class="flex items-center gap-2">
          <h2 class="font-bold text-sm uppercase tracking-wider text-base-content/70">{{ column.name }}</h2>
          <div class="badge badge-sm bg-base-300 border-none text-base-content/50">{{ column.tasks.length }}</div>
        </div>
        <div class="dropdown dropdown-end">
          <button tabindex="0" class="btn btn-ghost btn-xs btn-square">
            <MoreHorizontal :size="16" />
          </button>
          <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow-xl bg-base-100 rounded-box w-44 mt-1 border border-base-300">
            <li>
              <a @click="handleDeleteColumn(column)" class="text-error flex items-center gap-2">
                <Trash2 :size="14" />
                Delete List
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Draggable Area -->
      <draggable
        v-model="column.tasks"
        group="tasks"
        item-key="id"
        class="flex-1 space-y-3 overflow-y-auto pr-1"
        ghost-class="opacity-50"
        drag-class="rotate-2"
        animation="200"
        @change="(evt: any) => onTaskMove(evt, column.id)"
      >
        <template #item="{ element }">
          <TaskCard :task="element" @click="$emit('edit-task', element)" />
        </template>
      </draggable>

      <!-- Add Task Button -->
      <button 
        @click="openCreateModal(column.id)"
        class="btn btn-ghost btn-sm w-full mt-3 gap-2 justify-start opacity-60 hover:opacity-100 border-dashed border-2 border-base-300"
      >
        <Plus :size="16" />
        Add Task
      </button>
    </div>

    <!-- Add Column Placeholder / Form -->
    <div class="flex-none w-80">
      <div v-if="!isAddingColumn" 
        @click="isAddingColumn = true"
        class="h-12 rounded-2xl border-2 border-dashed border-base-300 flex items-center justify-center cursor-pointer hover:bg-base-300/30 transition-colors group"
      >
        <div class="flex items-center gap-2 text-base-content/40 group-hover:text-base-content/60 font-semibold">
          <Plus :size="18" />
          Add another list
        </div>
      </div>
      
      <div v-else class="bg-base-200/50 p-4 rounded-2xl border border-base-300 space-y-3 animate-in slide-in-from-top-2 duration-200">
        <input 
          v-model="newColumnName"
          type="text" 
          placeholder="Enter list title..." 
          class="input input-sm input-bordered w-full bg-base-100/50 border-base-300 focus:border-primary focus:ring-0"
          autofocus
          @keyup.enter="handleCreateColumn"
          @keyup.esc="isAddingColumn = false"
        />
        <div class="flex gap-2">
          <button @click="handleCreateColumn" class="btn btn-primary btn-sm rounded-xl px-4" :disabled="!newColumnName.trim()">
            Add list
          </button>
          <button @click="isAddingColumn = false" class="btn btn-ghost btn-sm btn-square rounded-xl">
            <X :size="18" />
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Task Creation Modal -->
  <TaskCreateModal 
    v-if="activeBoardId"
    :is-open="isCreateModalOpen" 
    :board-id="activeBoardId" 
    @close="isCreateModalOpen = false"
  />
</template>

<style scoped>
/* Custom scrollbar for columns */
::-webkit-scrollbar {
  width: 5px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: hsl(var(--bc) / 0.1);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: hsl(var(--bc) / 0.2);
}
</style>
