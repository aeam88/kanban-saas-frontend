<script setup lang="ts">
import { useBoardStore } from '~/stores/boardStore';
import { Calendar, User, Tag, ChevronRight, MessageSquare } from 'lucide-vue-next';

const boardStore = useBoardStore();
defineEmits(['edit-task']);

const priorityClass = (priority?: string) => {
  if (!priority) return 'text-success';
  
  switch (priority.toLowerCase()) {
    case 'high': return 'text-error';
    case 'medium': return 'text-warning';
    default: return 'text-success';
  }
};

const formatDate = (dateString: string | undefined) => {
  if (!dateString) return 'No date';
  try {
    const cleanDate = dateString.trim().split('T')[0];
    if (!cleanDate) return 'No date';
    const parts = cleanDate.includes('-') ? cleanDate.split('-') : cleanDate.split('/');
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const day = Number(parts[2]);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        const date = new Date(year, month - 1, day);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
      }
    }
    const fallbackDate = new Date(dateString);
    if (!isNaN(fallbackDate.getTime())) {
      return fallbackDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  } catch (e) {}
  return 'No date';
};
</script>

<template>
  <div class="bg-base-100 rounded-3xl border border-base-300 overflow-hidden shadow-sm">
    <table class="table w-full">
      <thead class="bg-base-200/50">
        <tr class="border-b border-base-300">
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6">Task Title</th>
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6">Status</th>
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6">Priority</th>
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6">Assignee</th>
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6">Due Date</th>
          <th class="text-[10px] font-black uppercase tracking-widest text-base-content/40 py-4 px-6"></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-base-200">
        <template v-for="column in boardStore.filteredColumns" :key="column.id">
          <tr class="bg-base-200/20">
            <td colspan="6" class="py-2 px-6">
              <div class="flex items-center gap-2">
                <span class="text-xs font-black uppercase tracking-widest text-base-content/60">{{ column.name }}</span>
                <span class="badge badge-sm badge-ghost opacity-50">{{ column.tasks.length }}</span>
              </div>
            </td>
          </tr>
          <tr 
            v-for="task in column.tasks" 
            :key="task.id" 
            class="hover:bg-base-200/40 cursor-pointer transition-colors group"
            @click="$emit('edit-task', task)"
          >
            <td class="px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 rounded-full" :class="[task.priority === 'high' ? 'bg-error' : task.priority === 'medium' ? 'bg-warning' : 'bg-success']"></div>
                <span class="font-bold text-sm text-base-content/80">{{ task.title }}</span>
                <div v-if="task.comments_count" class="flex items-center gap-1 text-[10px] text-base-content/30 ml-2">
                  <MessageSquare :size="10" /> {{ task.comments_count }}
                </div>
              </div>
            </td>
            <td class="px-6 py-4">
              <div class="badge badge-ghost badge-sm font-bold text-[10px] uppercase tracking-wider opacity-60">
                {{ column.name }}
              </div>
            </td>
            <td class="px-6 py-4">
              <span class="text-xs font-black uppercase tracking-widest" :class="priorityClass(task.priority)">
                {{ task.priority }}
              </span>
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center">
                <div v-if="task.assignee" class="avatar border-2 border-base-100 w-6 h-6 rounded-full overflow-hidden" :title="task.assignee.name">
                  <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.name}`" />
                </div>
                <span v-else class="text-xs text-base-content/30 italic">Unassigned</span>
              </div>
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center gap-2 text-xs text-base-content/60">
                <Calendar :size="14" />
                {{ formatDate(task.due_date) }}
              </div>
            </td>
            <td class="px-6 py-4 text-right">
              <ChevronRight :size="18" class="text-base-content/20 group-hover:text-base-content/60 transition-colors" />
            </td>
          </tr>
        </template>
        <tr v-if="boardStore.filteredColumns.every(c => c.tasks.length === 0)">
          <td colspan="6" class="py-20 text-center">
            <div class="flex flex-col items-center gap-2 opacity-30">
              <Tag :size="48" />
              <p class="font-bold">No tasks found matching your criteria</p>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table :where(thead, tfoot) :where(th, td) {
  background-color: transparent;
}
</style>
