<script setup lang="ts">
import { Calendar, GripVertical, MessageSquare, Tag } from 'lucide-vue-next';

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
});

const priorityClass = computed(() => {
  switch (props.task.priority) {
    case 'high': return 'badge-error';
    case 'medium': return 'badge-warning';
    default: return 'badge-success';
  }
});

defineEmits(['click']);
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
            <span>{{ new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }}</span>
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
