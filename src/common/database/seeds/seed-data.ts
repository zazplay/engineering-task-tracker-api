import { ProjectRole } from '../../../modules/projects/enums/project-role.enum.js';
import { TaskPriority } from '../../../modules/tasks/enums/task-priority.enum.js';
import { TaskStatus } from '../../../modules/tasks/enums/task-status.enum.js';

// Fixed ids so the docs and the frontend can rely on them.
export const SEED_PASSWORD = 'Password123!';

export const USERS = {
  olena: '11111111-1111-4111-8111-000000000001',
  andrii: '11111111-1111-4111-8111-000000000002',
  iryna: '11111111-1111-4111-8111-000000000003',
  taras: '11111111-1111-4111-8111-000000000004',
};

export const PROJECTS = {
  bridge: '22222222-2222-4222-8222-000000000001',
  tunnel: '22222222-2222-4222-8222-000000000002',
  warehouse: '22222222-2222-4222-8222-000000000003',
};

const task = (n: number) =>
  `33333333-3333-4333-8333-${String(n).padStart(12, '0')}`;
const comment = (n: number) =>
  `44444444-4444-4444-8444-${String(n).padStart(12, '0')}`;
const attachment = (n: number) =>
  `55555555-5555-4555-8555-${String(n).padStart(12, '0')}`;

const DAY = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY);

export const userRows = [
  {
    id: USERS.olena,
    email: 'olena.kovalenko@example.com',
    fullName: 'Olena Kovalenko',
  },
  {
    id: USERS.andrii,
    email: 'andrii.melnyk@example.com',
    fullName: 'Andrii Melnyk',
  },
  {
    id: USERS.iryna,
    email: 'iryna.shevchenko@example.com',
    fullName: 'Iryna Shevchenko',
  },
  {
    id: USERS.taras,
    email: 'taras.bondar@example.com',
    fullName: 'Taras Bondar',
  },
];

export const projectRows = [
  {
    id: PROJECTS.bridge,
    name: 'Dnipro pedestrian bridge',
    description: 'Cable-stayed pedestrian bridge, 320 m span.',
    ownerId: USERS.olena,
    archivedAt: null,
    createdAt: inDays(-60),
  },
  {
    id: PROJECTS.tunnel,
    name: 'Metro tunnel ventilation',
    description: 'Ventilation shafts for the new metro line.',
    ownerId: USERS.andrii,
    archivedAt: null,
    createdAt: inDays(-45),
  },
  {
    id: PROJECTS.warehouse,
    name: 'Warehouse roof reinforcement',
    description: null,
    ownerId: USERS.olena,
    archivedAt: inDays(-30),
    createdAt: inDays(-200),
  },
];

export const memberRows = [
  {
    projectId: PROJECTS.bridge,
    userId: USERS.olena,
    role: ProjectRole.Manager,
  },
  {
    projectId: PROJECTS.bridge,
    userId: USERS.andrii,
    role: ProjectRole.Member,
  },
  { projectId: PROJECTS.bridge, userId: USERS.iryna, role: ProjectRole.Member },
  { projectId: PROJECTS.bridge, userId: USERS.taras, role: ProjectRole.Viewer },
  {
    projectId: PROJECTS.tunnel,
    userId: USERS.andrii,
    role: ProjectRole.Manager,
  },
  { projectId: PROJECTS.tunnel, userId: USERS.iryna, role: ProjectRole.Member },
  {
    projectId: PROJECTS.warehouse,
    userId: USERS.olena,
    role: ProjectRole.Manager,
  },
];

export const taskRows = [
  {
    id: task(1),
    createdAt: inDays(-47),
    projectId: PROJECTS.bridge,
    title: 'Calculate deck load',
    description: 'Live and wind loads for the main span.',
    status: TaskStatus.InProgress,
    priority: TaskPriority.High,
    reporterId: USERS.olena,
    assigneeId: USERS.andrii,
    dueDate: inDays(5),
  },
  {
    id: task(2),
    createdAt: inDays(-44),
    projectId: PROJECTS.bridge,
    title: 'Draw pier foundations',
    description: null,
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    reporterId: USERS.olena,
    assigneeId: USERS.iryna,
    dueDate: inDays(-2),
  },
  {
    id: task(3),
    createdAt: inDays(-41),
    projectId: PROJECTS.bridge,
    title: 'Review cable anchorage design',
    description: 'Check against the updated wind tunnel results.',
    status: TaskStatus.InReview,
    priority: TaskPriority.Critical,
    reporterId: USERS.andrii,
    assigneeId: USERS.olena,
    dueDate: inDays(1),
  },
  {
    id: task(4),
    createdAt: inDays(-38),
    projectId: PROJECTS.bridge,
    title: 'Prepare material specification',
    description: null,
    status: TaskStatus.Todo,
    priority: TaskPriority.Low,
    reporterId: USERS.olena,
    assigneeId: null,
    dueDate: null,
  },
  {
    id: task(5),
    createdAt: inDays(-35),
    projectId: PROJECTS.bridge,
    title: 'Site survey report',
    description: null,
    status: TaskStatus.Done,
    priority: TaskPriority.Medium,
    reporterId: USERS.olena,
    assigneeId: USERS.andrii,
    dueDate: inDays(-10),
  },
  {
    id: task(6),
    createdAt: inDays(-32),
    projectId: PROJECTS.bridge,
    title: 'Decorative lighting layout',
    description: 'Dropped by the client.',
    status: TaskStatus.Cancelled,
    priority: TaskPriority.Low,
    reporterId: USERS.iryna,
    assigneeId: null,
    dueDate: inDays(-5),
  },
  {
    id: task(7),
    createdAt: inDays(-29),
    projectId: PROJECTS.tunnel,
    title: 'Airflow simulation',
    description: 'CFD model for peak hours.',
    status: TaskStatus.InProgress,
    priority: TaskPriority.High,
    reporterId: USERS.andrii,
    assigneeId: USERS.andrii,
    dueDate: inDays(14),
  },
  {
    id: task(8),
    createdAt: inDays(-26),
    projectId: PROJECTS.tunnel,
    title: 'Fan room drawings',
    description: null,
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    reporterId: USERS.andrii,
    assigneeId: USERS.iryna,
    dueDate: inDays(-1),
  },
  {
    id: task(9),
    createdAt: inDays(-150),
    projectId: PROJECTS.warehouse,
    title: 'Roof load assessment',
    description: null,
    status: TaskStatus.Done,
    priority: TaskPriority.High,
    reporterId: USERS.olena,
    assigneeId: USERS.olena,
    dueDate: inDays(-40),
  },
];

export const commentRows = [
  {
    id: comment(1),
    createdAt: inDays(-9),
    taskId: task(1),
    authorId: USERS.andrii,
    body: 'Wind loads are done, working on pedestrian crowd loading.',
  },
  {
    id: comment(2),
    createdAt: inDays(-8),
    taskId: task(1),
    authorId: USERS.olena,
    body: 'Use the 5 kN/m² crowd load from the updated code.',
  },
  {
    id: comment(3),
    createdAt: inDays(-7),
    taskId: task(2),
    authorId: USERS.iryna,
    body: 'Waiting for the geotechnical report before finishing pier P3.',
  },
  {
    id: comment(4),
    createdAt: inDays(-6),
    taskId: task(3),
    authorId: USERS.olena,
    body: 'Anchorage plates look fine, please double-check the weld sizes.',
  },
  {
    id: comment(5),
    createdAt: inDays(-5),
    taskId: task(8),
    authorId: USERS.iryna,
    body: 'Fan models confirmed with the supplier.',
  },
];

export const attachmentRows = [
  {
    id: attachment(1),
    createdAt: inDays(-11),
    taskId: task(1),
    uploadedById: USERS.andrii,
    fileName: 'deck-load-calculation.xlsx',
    contentType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    sizeBytes: 482_113,
    storageKey: `tasks/${task(1)}/deck-load-calculation.xlsx`,
  },
  {
    id: attachment(2),
    createdAt: inDays(-10),
    taskId: task(2),
    uploadedById: USERS.iryna,
    fileName: 'pier-foundations-v2.dwg',
    contentType: 'image/vnd.dwg',
    sizeBytes: 18_734_592,
    storageKey: `tasks/${task(2)}/pier-foundations-v2.dwg`,
  },
  {
    id: attachment(3),
    createdAt: inDays(-9),
    taskId: task(5),
    uploadedById: USERS.andrii,
    fileName: 'site-point-cloud.e57',
    contentType: 'application/octet-stream',
    sizeBytes: 3_221_225_472,
    storageKey: `tasks/${task(5)}/site-point-cloud.e57`,
  },
  {
    id: attachment(4),
    createdAt: inDays(-8),
    taskId: task(3),
    uploadedById: USERS.olena,
    fileName: 'anchorage-detail.pdf',
    contentType: 'application/pdf',
    sizeBytes: 2_097_152,
    storageKey: `tasks/${task(3)}/anchorage-detail.pdf`,
  },
];
