export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  pivot?: {
    role: string;
    [key: string]: any;
  };
}

export interface Workspace {
  id: number;
  name: string;
  owner_id: number;
  description?: string;
  projects?: Project[];
  users?: User[];
  projects_count?: number;
  members_count?: number;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  workspace_id: number;
  workspace?: Workspace;
  boards?: Board[];
  tasks_count?: number;
}

export interface Board {
  id: number;
  name: string;
  position: number;
  project_id: number;
  tasks: Task[];
}

export interface Task {
  id: number;
  board_id: number;
  title: string;
  description?: string;
  position: number;
  priority?: 'low' | 'medium' | 'high';
  assigned_to?: number;
  due_date?: string;
  status?: string;
  assignee?: User;
  comments?: any[];
  tags?: string[]; // Although not in backend model, often useful or stored in json
  comments_count?: number;
}
