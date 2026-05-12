<script setup lang="ts">
import { useBoardStore } from '~/stores/boardStore';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-vue-next';

const boardStore = useBoardStore();
defineEmits(['edit-task']);

const today = new Date();
const currentMonth = ref(today.getMonth());
const currentYear = ref(today.getFullYear());

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const daysInMonth = computed(() => {
  const date = new Date(currentYear.value, currentMonth.value + 1, 0);
  return date.getDate();
});

const dates = computed(() => {
  const result = [];
  for (let i = 1; i <= daysInMonth.value; i++) {
    const date = new Date(currentYear.value, currentMonth.value, i);
    result.push({
      day: i,
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      isToday: date.toDateString() === today.toDateString(),
      fullDate: date
    });
  }
  return result;
});

const allTasks = computed(() => {
  return boardStore.columns.flatMap(c => c.tasks.map(t => ({ ...t, columnName: c.name })));
});

const getTaskPosition = (task: any) => {
  if (!task.due_date) return null;
  
  try {
    const cleanDate = task.due_date.trim().split('T')[0];
    if (!cleanDate) return null;
    
    const parts = cleanDate.includes('-') ? cleanDate.split('-') : cleanDate.split('/');
    let dueDate: Date | null = null;

    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const dayNum = Number(parts[2]);
      if (!isNaN(year) && !isNaN(month) && !isNaN(dayNum)) {
        dueDate = new Date(year, month - 1, dayNum);
      }
    }

    if (!dueDate || isNaN(dueDate.getTime())) {
      dueDate = new Date(task.due_date);
    }

    if (isNaN(dueDate.getTime())) return null;

    if (dueDate.getMonth() !== currentMonth.value || dueDate.getFullYear() !== currentYear.value) return null;
    
    const day = dueDate.getDate();
    const left = (day - 1) * 120; 
    return { left: `${left}px`, width: '110px' };
  } catch (e) {
    return null;
  }
};

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value++;
  } else {
    currentMonth.value++;
  }
};

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value--;
  } else {
    currentMonth.value--;
  }
};
</script>

<template>
  <div class="flex flex-col h-full bg-base-100 rounded-3xl border border-base-300 overflow-hidden shadow-sm">
    <div class="bg-base-200/50 p-4 border-b border-base-300 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <h3 class="font-black text-lg tracking-tight">{{ monthNames[currentMonth] }} {{ currentYear }}</h3>
        <div class="flex gap-1">
          <button @click="prevMonth" class="btn btn-ghost btn-xs btn-square border border-base-300"><ChevronLeft :size="14" /></button>
          <button @click="prevMonth" class="btn btn-ghost btn-xs border border-base-300 px-2 font-bold text-[10px] uppercase">Today</button>
          <button @click="nextMonth" class="btn btn-ghost btn-xs btn-square border border-base-300"><ChevronRight :size="14" /></button>
        </div>
      </div>
      <div class="flex items-center gap-2 text-xs font-bold text-base-content/40">
        <CalendarIcon :size="14" />
        All project tasks
      </div>
    </div>
    <div class="flex-1 overflow-auto relative bg-base-100 scrollbar-thin">
      <div class="flex sticky top-0 z-20 bg-base-100 border-b border-base-300">
        <div 
          v-for="date in dates" 
          :key="date.day" 
          :class="['flex-none w-[120px] py-3 text-center border-r border-base-300 flex flex-col items-center gap-1', date.isToday ? 'bg-primary/5' : '']"
        >
          <span class="text-[10px] font-black uppercase tracking-widest text-base-content/30">{{ date.name }}</span>
          <span :class="['w-7 h-7 flex items-center justify-center rounded-lg text-sm font-bold', date.isToday ? 'bg-primary text-primary-content' : 'text-base-content/70']">
            {{ date.day }}
          </span>
        </div>
      </div>
      <div class="relative py-8 min-h-[400px]">
        <div class="absolute inset-0 flex pointer-events-none">
          <div v-for="i in dates.length" :key="i" class="flex-none w-[120px] h-full border-r border-base-200/50"></div>
        </div>
        <div class="space-y-4 relative z-10">
          <template v-for="task in allTasks" :key="task.id">
            <div 
              v-if="getTaskPosition(task)"
              @click="$emit('edit-task', task)"
              class="absolute h-14 rounded-2xl p-3 border border-base-300 shadow-sm hover:shadow-md transition-all cursor-pointer group bg-base-100 flex flex-col justify-center overflow-hidden"
              :style="getTaskPosition(task)"
            >
              <div class="flex items-center gap-2 mb-1">
                <div class="w-1.5 h-1.5 rounded-full" :class="[task.priority === 'high' ? 'bg-error' : task.priority === 'medium' ? 'bg-warning' : 'bg-success']"></div>
                <span class="text-[9px] font-black uppercase tracking-widest text-base-content/40 truncate">{{ task.columnName }}</span>
              </div>
              <h4 class="text-xs font-bold truncate">{{ task.title }}</h4>

              <div class="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors"></div>
            </div>
          </template>
          
          <div v-for="(task, index) in allTasks.filter(t => !!getTaskPosition(t))" 
               :key="task.id"
               @click="$emit('edit-task', task)"
               class="h-16 group relative"
               :style="{ marginLeft: getTaskPosition(task)?.left, width: getTaskPosition(task)?.width }"
          >
             <div class="absolute inset-0 bg-base-100 border border-base-300 rounded-2xl p-3 shadow-sm hover:shadow-md hover:border-primary transition-all cursor-pointer">
                <div class="flex items-center gap-2 mb-1">
                  <div class="w-1.5 h-1.5 rounded-full" :class="[task.priority === 'high' ? 'bg-error' : task.priority === 'medium' ? 'bg-warning' : 'bg-success']"></div>
                  <span class="text-[9px] font-black uppercase tracking-widest text-base-content/40 truncate">{{ task.columnName }}</span>
                </div>
                <h4 class="text-xs font-bold truncate">{{ task.title }}</h4>
             </div>
          </div>
        </div>
        <div v-if="allTasks.every(t => !t.due_date)" class="flex flex-col items-center justify-center py-20 text-base-content/30 italic">
          No tasks with due dates in this month.
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-thin::-webkit-scrollbar {
  height: 6px;
  width: 6px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: var(--color-base-300);
  border-radius: 10px;
}
</style>
