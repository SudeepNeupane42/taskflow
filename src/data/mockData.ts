import { Task, TaskStatus, TaskPriority, Attachment } from '@/types/task';
import { User as AuthUser } from '@/types/auth';

export const mockUsers: AuthUser[] = [
  { id: '1', name: 'John Admin', email: 'admin@taskflow.com', role: 'admin' },
  { id: '2', name: 'Sarah Manager', email: 'manager@taskflow.com', role: 'manager' },
  { id: '3', name: 'Mike Employee', email: 'employee@taskflow.com', role: 'employee' },
  { id: '4', name: 'Anna Developer', email: 'anna@taskflow.com', role: 'employee' },
  { id: '5', name: 'Tom Designer', email: 'tom@taskflow.com', role: 'employee' },
];

export const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Implement User Authentication',
    description: 'Set up JWT-based authentication system with role-based access control',
    status: 'in_progress',
    priority: 'high',
    assigneeId: '3',
    assigneeName: 'Mike Employee',
    createdBy: 'Sarah Manager',
    deadline: new Date('2024-12-25'),
    createdAt: new Date('2024-12-10'),
    updatedAt: new Date('2024-12-15'),
    completionPercentage: 65,
    estimatedHours: 40,
    actualHours: 26,
    tags: ['authentication', 'security', 'backend'],
    attachments: [
      {
        id: 'att-1',
        name: 'authentication-spec.pdf',
        url: '/mock/auth-spec.pdf',
        size: 1024000,
        type: 'application/pdf',
        uploadedBy: 'Sarah Manager',
        uploadedAt: new Date('2024-12-11'),
      },
      {
        id: 'att-2',
        name: 'user-flow-diagram.png',
        url: '/mock/user-flow.png',
        size: 512000,
        type: 'image/png',
        uploadedBy: 'Mike Employee',
        uploadedAt: new Date('2024-12-14'),
      }
    ],
    subtasks: [
      { id: '1-1', title: 'Set up JWT library', completed: true },
      { id: '1-2', title: 'Create login endpoint', completed: true },
      { id: '1-3', title: 'Implement role middleware', completed: false },
      { id: '1-4', title: 'Add logout functionality', completed: false },
    ],
    comments: [
      {
        id: '1-c1',
        content: 'Good progress on the authentication. Let me know if you need help with the middleware.',
        author: 'Sarah Manager',
        createdAt: new Date('2024-12-14'),
      },
    ],
  },
  {
    id: '2',
    title: 'Design System Implementation',
    description: 'Create a comprehensive design system with reusable components',
    status: 'completed',
    priority: 'medium',
    assigneeId: '5',
    assigneeName: 'Tom Designer',
    createdBy: 'Sarah Manager',
    deadline: new Date('2024-12-20'),
    createdAt: new Date('2024-12-08'),
    updatedAt: new Date('2024-12-18'),
    completionPercentage: 100,
    estimatedHours: 30,
    actualHours: 28,
    tags: ['design', 'ui', 'components'],
    attachments: [
      {
        id: 'att-3',
        name: 'design-system-guide.figma',
        url: '/mock/design-system.figma',
        size: 2048000,
        type: 'application/figma',
        uploadedBy: 'Tom Designer',
        uploadedAt: new Date('2024-12-18'),
      }
    ],
    subtasks: [
      { id: '2-1', title: 'Define color palette', completed: true },
      { id: '2-2', title: 'Create typography system', completed: true },
      { id: '2-3', title: 'Build component library', completed: true },
    ],
    comments: [],
  },
  {
    id: '3',
    title: 'Database Migration',
    description: 'Migrate from SQLite to PostgreSQL for production',
    status: 'todo',
    priority: 'high',
    assigneeId: '4',
    assigneeName: 'Anna Developer',
    createdBy: 'Sarah Manager',
    deadline: new Date('2024-12-30'),
    createdAt: new Date('2024-12-12'),
    updatedAt: new Date('2024-12-12'),
    completionPercentage: 0,
    estimatedHours: 24,
    actualHours: 0,
    tags: ['database', 'migration', 'postgresql'],
    subtasks: [
      { id: '3-1', title: 'Set up PostgreSQL instance', completed: false },
      { id: '3-2', title: 'Create migration scripts', completed: false },
      { id: '3-3', title: 'Test data integrity', completed: false },
    ],
    comments: [],
  },
  {
    id: '4',
    title: 'API Documentation',
    description: 'Document all REST API endpoints with examples',
    status: 'in_progress',
    priority: 'low',
    assigneeId: '3',
    assigneeName: 'Mike Employee',
    createdBy: 'Sarah Manager',
    deadline: new Date('2024-12-28'),
    createdAt: new Date('2024-12-11'),
    updatedAt: new Date('2024-12-16'),
    completionPercentage: 30,
    estimatedHours: 16,
    actualHours: 5,
    tags: ['documentation', 'api', 'openapi'],
    attachments: [
      {
        id: 'att-4',
        name: 'api-endpoints.xlsx',
        url: '/mock/api-endpoints.xlsx',
        size: 256000,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        uploadedBy: 'Mike Employee',
        uploadedAt: new Date('2024-12-16'),
      }
    ],
    subtasks: [
      { id: '4-1', title: 'Document auth endpoints', completed: true },
      { id: '4-2', title: 'Document task endpoints', completed: false },
      { id: '4-3', title: 'Add request/response examples', completed: false },
    ],
    comments: [
      {
        id: '4-c1',
        content: 'Please use OpenAPI format for consistency.',
        author: 'Sarah Manager',
        createdAt: new Date('2024-12-13'),
      },
    ],
  },
  {
    id: '5',
    title: 'Mobile Responsiveness',
    description: 'Ensure all pages work perfectly on mobile devices',
    status: 'todo',
    priority: 'medium',
    assigneeId: '5',
    assigneeName: 'Tom Designer',
    createdBy: 'Sarah Manager',
    deadline: new Date('2025-01-05'),
    createdAt: new Date('2024-12-15'),
    updatedAt: new Date('2024-12-15'),
    completionPercentage: 0,
    estimatedHours: 20,
    actualHours: 0,
    tags: ['responsive', 'mobile', 'css'],
    subtasks: [
      { id: '5-1', title: 'Audit current mobile experience', completed: false },
      { id: '5-2', title: 'Fix dashboard layouts', completed: false },
      { id: '5-3', title: 'Optimize touch interactions', completed: false },
    ],
    comments: [],
  },
  {
    id: '6',
    title: 'Performance Optimization',
    description: 'Optimize application performance and loading times',
    status: 'completed',
    priority: 'medium',
    assigneeId: '4',
    assigneeName: 'Anna Developer',
    createdBy: 'Sarah Manager',
    deadline: new Date('2024-12-22'),
    createdAt: new Date('2024-12-05'),
    updatedAt: new Date('2024-12-20'),
    completionPercentage: 100,
    estimatedHours: 32,
    actualHours: 30,
    tags: ['performance', 'optimization', 'caching'],
    attachments: [
      {
        id: 'att-5',
        name: 'performance-report.pdf',
        url: '/mock/performance-report.pdf',
        size: 1536000,
        type: 'application/pdf',
        uploadedBy: 'Anna Developer',
        uploadedAt: new Date('2024-12-20'),
      },
      {
        id: 'att-6',
        name: 'lighthouse-scores.json',
        url: '/mock/lighthouse.json',
        size: 45000,
        type: 'application/json',
        uploadedBy: 'Anna Developer',
        uploadedAt: new Date('2024-12-20'),
      }
    ],
    subtasks: [
      { id: '6-1', title: 'Implement lazy loading', completed: true },
      { id: '6-2', title: 'Optimize bundle size', completed: true },
      { id: '6-3', title: 'Add caching strategies', completed: true },
    ],
    comments: [
      {
        id: '6-c1',
        content: 'Great work! Page load times improved by 40%.',
        author: 'Sarah Manager',
        createdAt: new Date('2024-12-21'),
      },
    ],
  },
];

export const getTasksByAssignee = (assigneeId: string): Task[] => {
  return mockTasks.filter(task => task.assigneeId === assigneeId);
};

export const getTaskStats = () => {
  const total = mockTasks.length;
  const completed = mockTasks.filter(task => task.status === 'completed').length;
  const inProgress = mockTasks.filter(task => task.status === 'in_progress').length;
  const todo = mockTasks.filter(task => task.status === 'todo').length;
  const overdue = mockTasks.filter(task => 
    new Date(task.deadline) < new Date() && task.status !== 'completed'
  ).length;

  return { total, completed, inProgress, todo, overdue };
};

export const getPriorityStats = () => {
  const high = mockTasks.filter(task => task.priority === 'high').length;
  const medium = mockTasks.filter(task => task.priority === 'medium').length;
  const low = mockTasks.filter(task => task.priority === 'low').length;

  return { high, medium, low };
};

export const getTopPerformers = () => {
  const performers = mockUsers
    .filter(user => user.role === 'employee')
    .map(user => {
      const userTasks = getTasksByAssignee(user.id);
      const completedTasks = userTasks.filter(task => task.status === 'completed').length;
      return {
        id: user.id,
        name: user.name,
        completedTasks,
        totalTasks: userTasks.length,
        completionRate: userTasks.length ? Math.round((completedTasks / userTasks.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.completedTasks - a.completedTasks);

  return performers;
};