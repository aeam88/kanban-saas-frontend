import { defineStore } from 'pinia';
import { useApi } from '~/composables/useApi';
import type { Workspace } from '~/types/kanban';

export const useWorkspaceStore = defineStore('workspace', () => {
  const workspaces = ref<Workspace[]>([]);
  const activeWorkspace = ref<Workspace | null>(null);
  const isLoading = ref(false);

  async function fetchWorkspaces() {
    isLoading.value = true;
    const api = useApi();
    try {
      const response = await api.get('/workspaces');
      console.log('Workspaces response:', response.data);

      if (Array.isArray(response.data)) {
        workspaces.value = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        workspaces.value = response.data.data;
      } else if (response.data && Array.isArray(response.data.workspaces)) {
        workspaces.value = response.data.workspaces;
      } else {
        console.warn('Unexpected workspaces response format', response.data);
      }
    } catch (error) {
      console.error('Failed to fetch workspaces', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function createWorkspace(name: string) {
    const api = useApi();
    try {
      const response = await api.post('/workspaces', { name });
      const newWS = response.data?.data || response.data?.workspace || response.data;
      workspaces.value.push(newWS);
      return newWS;
    } catch (error) {
      console.error('Failed to create workspace', error);
      throw error;
    }
  }

  async function createProject(workspaceId: number | string, data: { name: string, description?: string }) {
    const api = useApi();
    try {
      const response = await api.post('/projects', {
        workspace_id: workspaceId,
        ...data
      });

      const newProject = response.data?.data || response.data?.project || response.data;

      if (activeWorkspace.value && activeWorkspace.value.id === workspaceId) {
        if (!activeWorkspace.value.projects) activeWorkspace.value.projects = [];
        activeWorkspace.value.projects.push(newProject);
      }

      return newProject;
    } catch (error) {
      console.error('Failed to create project', error);
      throw error;
    }
  }

  async function setActiveWorkspace(id: number | string) {
    const api = useApi();
    try {
      const response = await api.get(`/workspaces/${id}`);
      activeWorkspace.value = response.data?.data || response.data?.workspace || response.data;
    } catch (error) {
      console.error('Failed to set active workspace', error);
    }
  }

  async function deleteWorkspace(id: number | string) {
    const api = useApi();
    try {
      await api.delete(`/workspaces/${id}`);
      workspaces.value = workspaces.value.filter(ws => ws.id !== (typeof id === 'string' ? parseInt(id) : id));
      if (activeWorkspace.value && activeWorkspace.value.id === (typeof id === 'string' ? parseInt(id) : id)) {
        activeWorkspace.value = null;
      }
    } catch (error) {
      console.error('Failed to delete workspace', error);
      throw error;
    }
  }

  async function inviteMember(workspaceId: number | string, email: string, role: string = 'member') {
    const api = useApi();
    try {
      const response = await api.post(`/workspaces/${workspaceId}/invite`, {
        email,
        role
      });
      return response.data;
    } catch (error) {
      console.error('Failed to invite member', error);
      throw error;
    }
  }

  async function updateWorkspace(id: number | string, data: { name: string, description?: string }) {
    const api = useApi();
    try {
      const response = await api.put(`/workspaces/${id}`, data);
      const updatedWorkspace = response.data?.data || response.data;
      
      // Re-fetch the full workspace to ensure all relations and counts are up to date
      await setActiveWorkspace(id);
      
      // Update the list too
      const index = workspaces.value.findIndex(ws => ws.id === (typeof id === 'string' ? parseInt(id) : id));
      if (index !== -1 && activeWorkspace.value) {
        workspaces.value[index] = { ...activeWorkspace.value };
      }
      
      return updatedWorkspace;
    } catch (error) {
      console.error('Failed to update workspace', error);
      throw error;
    }
  }

  return {
    workspaces,
    activeWorkspace,
    isLoading,
    fetchWorkspaces,
    createWorkspace,
    createProject,
    setActiveWorkspace,
    deleteWorkspace,
    inviteMember,
    updateWorkspace,
  };
});
