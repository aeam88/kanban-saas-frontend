import { defineStore } from 'pinia';
import { useApi } from '~/composables/useApi';
import { useWorkspaceStore } from './workspaceStore';
import type { Project, Board, Task } from '~/types/kanban';

export const useBoardStore = defineStore('board', () => {
  const currentProject = ref<Project | null>(null);
  const columns = ref<Board[]>([]);
  const isLoading = ref(false);

  async function fetchProjectBoard(projectId: number | string) {
    isLoading.value = true;
    const api = useApi();
    try {
      const response = await api.get(`/projects/${projectId}/board`);
      currentProject.value = response.data.project;
      columns.value = response.data.columns;
    } catch (error) {
      console.error('Failed to fetch board', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function moveTask(taskId: number | string, fromColumnId: number | string, toColumnId: number | string, newIndex: number) {
    const originalColumns = JSON.parse(JSON.stringify(columns.value));
    const fromCol = columns.value.find(c => c.id == fromColumnId);
    const toCol = columns.value.find(c => c.id == toColumnId);

    if (!fromCol || !toCol) return;

    const taskIndex = fromCol.tasks.findIndex(t => t.id == taskId);
    if (taskIndex !== -1) {
      const [task] = fromCol.tasks.splice(taskIndex, 1);
      if (task) {
        toCol.tasks.splice(newIndex, 0, task);

        toCol.tasks.forEach((t, index) => {
          t.position = index;
        });

        if (fromColumnId !== toColumnId) {
          fromCol.tasks.forEach((t, index) => {
            t.position = index;
          });
        }
      }
    }

    const api = useApi();
    try {
      await api.patch(`/tasks/${taskId}/move`, {
        board_id: toColumnId,
        position: newIndex,
      });
    } catch (error) {
      console.error('Move task failed, rolling back...', error);
      columns.value = originalColumns;
      throw error;
    }
  }

  async function createTask(boardId: number | string, taskData: Partial<Task>) {
    const api = useApi();
    try {
      console.log('Creating task in board:', boardId, taskData);
      const response = await api.post('/tasks', {
        board_id: boardId,
        workspace_id: currentProject.value?.workspace_id,
        ...taskData
      });

      const newTask = response.data?.data || response.data;
      console.log('Task created successfully:', newTask);

      const column = columns.value.find(c => c.id == boardId);
      if (column) {
        if (!column.tasks) column.tasks = [];
        column.tasks.push(newTask);
        console.log('Local state updated for column:', column.name);
      } else {
        console.warn('Could not find column to update locally:', boardId);
      }

      return newTask;
    } catch (error) {
      console.error('Failed to create task', error);
      throw error;
    }
  }

  async function createColumn(name: string) {
    const api = useApi();
    const projectId = currentProject.value?.id;
    if (!projectId) return;

    try {
      const response = await api.post('/boards', {
        name,
        project_id: projectId
      });
      const newColumn = response.data?.data || response.data;

      if (!newColumn.tasks) newColumn.tasks = [];

      columns.value.push(newColumn);
      return newColumn;
    } catch (error) {
      console.error('Failed to create column', error);
      throw error;
    }
  }

  async function deleteTask(taskId: number | string, boardId: number | string) {
    const api = useApi();

    const column = columns.value.find(c => c.id == boardId);
    if (!column) return;

    const originalTasks = [...column.tasks];
    column.tasks = column.tasks.filter(t => t.id != taskId);

    try {
      await api.delete(`/tasks/${taskId}`);
      console.log('Task deleted successfully:', taskId);
    } catch (error) {
      console.error('Failed to delete task, rolling back...', error);
      column.tasks = originalTasks;
      throw error;
    }
  }

  async function updateTask(taskId: number | string, boardId: number | string, data: Partial<Task>) {
    const api = useApi();

    const column = columns.value.find(c => c.id == boardId);
    if (!column) return;

    const taskIndex = column.tasks.findIndex(t => t.id == taskId);
    if (taskIndex === -1) return;

    const originalTask = { ...column.tasks[taskIndex] } as Task;
    const updatedTask = { ...originalTask, ...data } as Task;

    // If assigned_to changed, update the assignee object locally
    if (data.assigned_to !== undefined) {
      if (data.assigned_to === null) {
        updatedTask.assignee = undefined;
      } else {
        const workspaceStore = useWorkspaceStore();
        const user = workspaceStore.activeWorkspace?.users?.find(u => u.id === data.assigned_to);
        if (user) {
          updatedTask.assignee = user;
        }
      }
    }

    column.tasks[taskIndex] = updatedTask;

    try {
      await api.put(`/tasks/${taskId}`, data);
      console.log('Task updated successfully:', taskId);
    } catch (error) {
      console.error('Failed to update task, rolling back...', error);
      column.tasks[taskIndex] = originalTask;
      throw error;
    }
  }

  async function deleteColumn(columnId: number | string) {
    if (!columnId) return;

    const api = useApi();
    const originalColumns = [...columns.value];
    columns.value = columns.value.filter(c => c.id != columnId);

    try {
      await api.delete(`/boards/${columnId}`);
      console.log('Column deleted successfully:', columnId);
    } catch (error) {
      console.error('Failed to delete column, rolling back...', error);
      columns.value = originalColumns;
      throw error;
    }
  }

  async function deleteProject(projectId: number | string) {
    const api = useApi();
    try {
      await api.delete(`/projects/${projectId}`);
      console.log('Project deleted successfully:', projectId);
    } catch (error) {
      console.error('Failed to delete project', error);
      throw error;
    }
  }

  async function updateProject(projectId: number | string, data: { name: string, description?: string }) {
    const api = useApi();
    try {
      const response = await api.put(`/projects/${projectId}`, data);
      const updatedProject = response.data?.data || response.data?.project || response.data;
      
      if (currentProject.value && currentProject.value.id === projectId) {
        currentProject.value = { ...currentProject.value, ...updatedProject };
      }
      
      return updatedProject;
    } catch (error) {
      console.error('Failed to update project', error);
      throw error;
    }
  }

  const searchQuery = ref('');
  const filterPriority = ref<string | null>(null);
  const sortBy = ref<'position' | 'priority' | 'due_date' | 'title'>('position');

  const isFiltering = computed(() => {
    return searchQuery.value !== '' || filterPriority.value !== null || sortBy.value !== 'position';
  });

  const filteredColumns = computed(() => {
    return columns.value.map(column => ({
      ...column,
      tasks: [...column.tasks]
        .filter(task => {
          const matchesSearch = task.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            (task.description?.toLowerCase().includes(searchQuery.value.toLowerCase()) ?? false);
          const matchesPriority = !filterPriority.value || task.priority === filterPriority.value;
          return matchesSearch && matchesPriority;
        })
        .sort((a, b) => {
          if (sortBy.value === 'title') return a.title.localeCompare(b.title);

          if (sortBy.value === 'priority') {
            const priorities: Record<string, number> = { high: 3, medium: 2, low: 1 };
            const pA = a.priority ? priorities[a.priority.toLowerCase()] || 0 : 0;
            const pB = b.priority ? priorities[b.priority.toLowerCase()] || 0 : 0;
            return pB - pA;
          }

          if (sortBy.value === 'due_date') {
            if (!a.due_date) return 1;
            if (!b.due_date) return -1;
            return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
          }

          return a.position - b.position;
        })
    }));
  });

  return {
    currentProject,
    columns,
    isLoading,
    searchQuery,
    filterPriority,
    sortBy,
    isFiltering,
    filteredColumns,
    fetchProjectBoard,
    moveTask,
    createTask,
    createColumn,
    deleteTask,
    updateTask,
    deleteColumn,
    deleteProject,
    updateProject,
  };
});

