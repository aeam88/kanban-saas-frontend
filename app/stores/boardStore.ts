import { defineStore } from 'pinia';
import { useApi } from '~/composables/useApi';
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

  // Optimistic Move Task
  async function moveTask(taskId: number | string, fromColumnId: number | string, toColumnId: number | string, newIndex: number) {
    // 1. Save original state for rollback
    const originalColumns = JSON.parse(JSON.stringify(columns.value));

    // 2. Perform optimistic update
    const fromCol = columns.value.find(c => c.id == fromColumnId);
    const toCol = columns.value.find(c => c.id == toColumnId);
    
    if (!fromCol || !toCol) return;

    const taskIndex = fromCol.tasks.findIndex(t => t.id == taskId);
    if (taskIndex === -1) return;

    // Destructure with safety check
    const removedTasks = fromCol.tasks.splice(taskIndex, 1);
    const task = removedTasks[0];
    
    if (!task) return;

    toCol.tasks.splice(newIndex, 0, task);

    // 3. Sync with backend
    const api = useApi();
    try {
      await api.patch(`/tasks/${taskId}/move`, {
        board_id: toColumnId,
        position: newIndex,
      });
    } catch (error) {
      // 4. Rollback on failure
      console.error('Move task failed, rolling back...', error);
      columns.value = originalColumns;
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
      
      // Handle responses where the task might be in response.data.data
      const newTask = response.data?.data || response.data;
      console.log('Task created successfully:', newTask);
      
      // Update local state - Use loose comparison == to handle string/number IDs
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
      
      // Ensure tasks array exists for the new column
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
    
    // Optimistic update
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
    
    // Optimistic update
    const column = columns.value.find(c => c.id == boardId);
    if (!column) return;
    
    const taskIndex = column.tasks.findIndex(t => t.id == taskId);
    if (taskIndex === -1) return;
    
    const originalTask = { ...column.tasks[taskIndex] } as Task;
    column.tasks[taskIndex] = { ...originalTask, ...data } as Task;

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
    
    // Optimistic update
    const originalColumns = [...columns.value];
    columns.value = columns.value.filter(c => c.id != columnId);

    try {
      // NOTE: According to route:list, DELETE /api/boards/{board} is currently missing on the backend.
      // This will return 404 until the destroy method is added to BoardController.
      await api.delete(`/boards/${columnId}`);
      console.log('Column deleted successfully:', columnId);
    } catch (error) {
      console.error('Failed to delete column, rolling back...', error);
      columns.value = originalColumns;
      throw error;
    }
  }

  return {
    currentProject,
    columns,
    isLoading,
    fetchProjectBoard,
    moveTask,
    createTask,
    createColumn,
    deleteTask,
    updateTask,
    deleteColumn,
  };
});

