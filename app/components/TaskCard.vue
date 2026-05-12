<script setup lang="ts">
import { Calendar, GripVertical, MessageSquare, Tag } from 'lucide-vue-next';
import type { Task } from '~/types/kanban';

const props = defineProps<{
  task: Task
}>();

const priorityClass = computed(() => {
  switch (props.task.priority) {
    case 'high': return 'badge-error';
    case 'medium': return 'badge-warning';
    default: return 'badge-success';
  }
});

defineEmits(['click']);

const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '';
  try {
    const cleanDate = dateString.trim().split('T')[0];
    if (!cleanDate) return '';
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
  return '';
};
</script>


<template>
  <div 
    @click="$emit('click', task)"
    class="card bg-base-100 shadow-sm hover:shadow-md transition-shadow border border-base-300 group cursor-pointer active:cursor-grabbing"
  >
    <div class="card-body p-4 gap-3">
      <div class="flex justify-between items-start">
        <div :class="['badge badge-sm uppercase font-bold text-[10px]', priorityClass]">
          {{ task.priority }}
        </div>
        <button class="btn btn-ghost btn-xs opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical :size="14" />
        </button>
      </div>

      <h3 class="font-semibold text-sm leading-tight text-base-content/90">{{ task.title }}</h3>
      
      <p v-if="task.description" class="text-xs text-base-content/60 line-clamp-2">
        {{ task.description }}
      </p>

      <div class="flex flex-wrap gap-1 mt-1">
        <div v-for="tag in task.tags" :key="tag" class="badge badge-outline badge-xs text-xs opacity-70">
          {{ tag }}
        </div>
      </div>

      <div class="flex items-center justify-between mt-2 pt-2 border-t border-base-200">
        <div class="flex items-center gap-3 text-base-content/40">
          <div class="flex items-center gap-1 text-[10px]">
            <Calendar :size="12" />
            <span>{{ formatDate(task.due_date) }}</span>
          </div>
          <div v-if="task.comments_count" class="flex items-center gap-1 text-[10px]">
            <MessageSquare :size="12" />
            <span>{{ task.comments_count }}</span>
          </div>
        </div>
        
        <div v-if="task.assignee" class="avatar border-2 border-base-100 w-6 h-6 rounded-full overflow-hidden" :title="task.assignee.name">
          <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee.name}`" />
        </div>
      </div>
    </div>
  </div>
</template>
