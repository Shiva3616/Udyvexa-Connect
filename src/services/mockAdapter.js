import {
  initialClients,
  initialClientConversations,
  initialProjects,
  initialTeamMembers,
  initialProjectAssignments,
  initialProjectMetrics,
  initialNotifications,
  getDashboardSnapshot,
} from '@/utils/seedData';
import { createDemoJwt, isTokenExpired, decodeJwtPayload } from '@/utils/token';
import { hashPasswordValue } from '@/utils/crypto';
import { getCurrentTimeLabel, getTodayIso } from '@/utils/date';
import { STORAGE_KEYS, readJsonStorage, writeJsonStorage, readStorage, writeStorage, removeStorage } from '@/utils/storage';

const resetTokens = new Map();
const DEMO_ACCOUNT_ROLES = {
  'admin@udyvexa.com': 'admin',
  'employee@udyvexa.com': 'employee',
  'customer@acme.com': 'customer',
};
const DEMO_ACCOUNT_NAMES = {
  'customer@acme.com': 'Rahul Kumar',
};
const VALID_ROLES = new Set(['admin', 'employee', 'customer']);

function cloneSeedState() {
  return {
    clients: JSON.parse(JSON.stringify(initialClients)),
    conversations: JSON.parse(JSON.stringify(initialClientConversations)),
    projects: JSON.parse(JSON.stringify(initialProjects)),
    teamMembers: JSON.parse(JSON.stringify(initialTeamMembers)),
    assignments: JSON.parse(JSON.stringify(initialProjectAssignments)),
    projectMetrics: JSON.parse(JSON.stringify(initialProjectMetrics)),
    notifications: JSON.parse(JSON.stringify(initialNotifications)),
    projectRequests: [],
  };
}

let memoryDb = null;

function getDb() {
  const saved = readJsonStorage(STORAGE_KEYS.MOCK_DB, null);
  if (saved && Array.isArray(saved.clients)) {
    memoryDb = saved;
    if (!Array.isArray(memoryDb.projectRequests)) memoryDb.projectRequests = [];
    const sampleProjects = initialProjects.filter((project) => ['PR007', 'PR008'].includes(project.id));
    const existingProjectIds = new Set((memoryDb.projects || []).map((project) => project.id));
    memoryDb.projects = [...(memoryDb.projects || []), ...sampleProjects.filter((project) => !existingProjectIds.has(project.id))];
  } else if (!memoryDb) {
    memoryDb = cloneSeedState();
  }
  return memoryDb;
}

function canReadNotification(notification, authPayload) {
  if (!notification.recipientRole) return authPayload.role !== 'customer';
  return (
    notification.recipientRole === authPayload.role &&
    (!notification.recipientName ||
      String(notification.recipientName).trim().toLowerCase() ===
        String(authPayload.name || '').trim().toLowerCase())
  );
}

function getClientConversationsForRole(conversations, role) {
  return Object.fromEntries(
    Object.entries(conversations).map(([clientName, messages]) => [
      clientName,
      messages.map((message) => ({
        ...message,
        type: message.senderRole ? (message.senderRole === role ? 'sent' : 'received') : message.type,
      })),
    ])
  );
}

function saveDb() {
  if (memoryDb) {
    writeJsonStorage(STORAGE_KEYS.MOCK_DB, memoryDb);
  }
}

export function resetMockDb() {
  memoryDb = cloneSeedState();
  removeStorage(STORAGE_KEYS.MOCK_DB);
  resetTokens.clear();
}

function cloneValue(value) {
  if (value === undefined || value === null) return value;
  return JSON.parse(JSON.stringify(value));
}

function makeResponse(config, status, data) {
  return {
    data: cloneValue(data),
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    headers: { 'x-mock-adapter': 'true' },
    config,
  };
}

function makeError(config, status, message) {
  const error = new Error(message);
  error.config = config;
  error.response = makeResponse(config, status, { message });
  error.isAxiosError = true;
  return error;
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function getBearerToken(config) {
  const headers = config.headers || {};
  const raw = headers.Authorization || headers.authorization || '';
  if (typeof raw === 'string' && raw.startsWith('Bearer ')) {
    return raw.slice(7).trim();
  }
  return null;
}

function requireValidAuth(config) {
  const token = getBearerToken(config);
  if (!token || isTokenExpired(token)) {
    throw makeError(config, 401, 'Session expired. Please sign in again.');
  }
  return decodeJwtPayload(token);
}

function deriveUserName(email, role) {
  const demoName = DEMO_ACCOUNT_NAMES[String(email || '').toLowerCase()];
  if (demoName) return demoName;
  const registered = readJsonStorage(STORAGE_KEYS.REGISTERED_USERS, []) || [];
  const matched = registered.find((u) => u.email?.toLowerCase() === String(email).toLowerCase());
  if (matched?.username) return matched.username;
  if (role === 'admin') return 'Admin';
  const local = String(email || 'user').split('@')[0];
  return local.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function getAccountRole(email) {
  const registered = readJsonStorage(STORAGE_KEYS.REGISTERED_USERS, []) || [];
  const account = registered.find((user) => user.email?.toLowerCase() === email);
  const role = account?.role || DEMO_ACCOUNT_ROLES[email];
  return VALID_ROLES.has(role) ? role : null;
}

export function createMockAdapter() {
  return async function mockAdapter(config) {
    const method = (config.method || 'get').toLowerCase();
    const rawUrl = config.url || '/';
    const cleanPath = rawUrl.split('?')[0].replace(/^\/+/, '/');
    const body = parseBody(config.data);
    const params = config.params || {};

    // --- PUBLIC AUTH ENDPOINTS ---
    if (method === 'post' && cleanPath === '/auth/login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const role = getAccountRole(email);

      if (!email || !password.trim()) {
        throw makeError(config, 400, 'Please enter your email and password.');
      }
      if (!role) {
        throw makeError(config, 401, 'No account was found for this email address.');
      }

      const savedHash = readStorage(STORAGE_KEYS.PASSWORD_HASH, null);
      if (savedHash) {
        const enteredHash = await hashPasswordValue(password);
        if (enteredHash !== savedHash) {
          throw makeError(config, 401, 'Incorrect password. Please use your updated password.');
        }
      }

      const name = deriveUserName(email, role);
      const token = createDemoJwt({
        sub: `usr-${role}-${email}`,
        email,
        name,
        role,
        expiresInMinutes: null,
      });
      const payload = decodeJwtPayload(token);

      return makeResponse(config, 200, {
        token,
        expiresAt: payload.exp ? payload.exp * 1000 : null,
        user: {
          id: payload.sub,
          name,
          email,
          role,
          avatarUrl: readStorage(STORAGE_KEYS.PROFILE_IMAGE, null),
          passwordUpdatedAt: readStorage(STORAGE_KEYS.PASSWORD_UPDATED_AT, null),
        },
      });
    }

    if (method === 'post' && cleanPath === '/auth/register') {
      const username = String(body.username || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const password = String(body.password || '');
      if (!username || !email || !phone || password.length < 6) {
        throw makeError(config, 400, 'Please complete all required registration fields.');
      }

      const existing = readJsonStorage(STORAGE_KEYS.REGISTERED_USERS, []) || [];
      const userRecord = {
        id: `usr-${Date.now()}`,
        username,
        email,
        phone,
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      existing.push(userRecord);
      writeJsonStorage(STORAGE_KEYS.REGISTERED_USERS, existing);

      return makeResponse(config, 201, {
        message: `Registration successful for ${username}! Please sign in to continue.`,
        user: userRecord,
      });
    }

    if (method === 'post' && cleanPath === '/auth/forgot-password') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!email) {
        throw makeError(config, 400, 'Please provide your email address.');
      }
      const token = `rst-${Math.random().toString(36).slice(2, 10)}`;
      resetTokens.set(token, { email, exp: Date.now() + 15 * 60 * 1000 });
      return makeResponse(config, 200, {
        message: 'Password reset link generated. Use the demo reset token below to set a new password.',
        demoResetToken: token,
        expiresInMinutes: 15,
      });
    }

    if (method === 'post' && cleanPath === '/auth/reset-password') {
      const token = String(body.token || '').trim();
      const newPassword = String(body.newPassword || '');
      const record = resetTokens.get(token);
      if (!record || record.exp < Date.now()) {
        throw makeError(config, 400, 'Invalid or expired reset token.');
      }
      if (newPassword.length < 6) {
        throw makeError(config, 400, 'Password must be at least 6 characters long.');
      }
      const digest = await hashPasswordValue(newPassword);
      writeStorage(STORAGE_KEYS.PASSWORD_HASH, digest);
      writeStorage(STORAGE_KEYS.PASSWORD_UPDATED_AT, new Date().toISOString());
      resetTokens.delete(token);
      return makeResponse(config, 200, {
        message: 'Password reset successfully. You can now sign in with your new password.',
      });
    }

    if (method === 'post' && cleanPath === '/auth/logout') {
      return makeResponse(config, 200, { message: 'Logged out.' });
    }

    // --- PROTECTED ENDPOINTS ---
    const authPayload = requireValidAuth(config);
    const db = getDb();

    if (method === 'post' && cleanPath === '/auth/change-password') {
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      const savedHash = readStorage(STORAGE_KEYS.PASSWORD_HASH, null);
      if (savedHash) {
        const currentHash = await hashPasswordValue(currentPassword);
        if (currentHash !== savedHash) {
          throw makeError(config, 400, 'Current password does not match your saved password.');
        }
      } else if (!currentPassword.trim()) {
        throw makeError(config, 400, 'Please enter your current password.');
      }
      if (newPassword.length < 6) {
        throw makeError(config, 400, 'New password must be at least 6 characters.');
      }
      const newHash = await hashPasswordValue(newPassword);
      const updatedAt = new Date().toISOString();
      writeStorage(STORAGE_KEYS.PASSWORD_HASH, newHash);
      writeStorage(STORAGE_KEYS.PASSWORD_UPDATED_AT, updatedAt);
      return makeResponse(config, 200, {
        message: 'Password updated automatically. Use it on your next sign in.',
        passwordUpdatedAt: updatedAt,
      });
    }

    if (method === 'get' && cleanPath === '/dashboard') {
      const year = Number(params.year) || 2026;
      const month = Number(params.month) || 12;
      const metrics = getDashboardSnapshot(year, month);
      const series = Array.from({ length: 12 }, (_, idx) => {
        let m = month - (11 - idx);
        let y = year;
        while (m <= 0) {
          m += 12;
          y -= 1;
        }
        const snap = getDashboardSnapshot(y, m);
        const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
        return {
          period: `${monthShort} ${String(y).slice(2)}`,
          completed: snap.completed,
          active: snap.active,
          pending: snap.pending,
        };
      });
      return makeResponse(config, 200, { year, month, metrics, trend: series });
    }

    // --- CLIENTS ---
    if (method === 'get' && cleanPath === '/clients') {
      return makeResponse(config, 200, {
        clients: db.clients,
        conversations: getClientConversationsForRole(db.conversations, authPayload.role),
      });
    }

    if (method === 'post' && cleanPath === '/clients') {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can add new clients.');
      }
      const nextId = `CL${String(db.clients.length + 1).padStart(3, '0')}`;
      const newClient = {
        id: nextId,
        clientName: body.clientName,
        organization: body.organization,
        projectName: body.projectName,
        budget: body.budget.startsWith('₹') ? body.budget : `₹${body.budget}`,
        description: body.description,
        shortDescription: body.description,
        deadline: body.deadline,
        progress: body.status === 'Active' ? 20 : 0,
        status: body.status || 'Pending',
        approval: 'Waiting for review',
        overviewStatus: body.status === 'Active' ? 'In Progress' : 'Pending',
      };
      db.clients.push(newClient);
      if (!db.conversations[newClient.clientName]) {
        db.conversations[newClient.clientName] = [];
      }
      saveDb();
      return makeResponse(config, 201, newClient);
    }

    const approvalMatch = cleanPath.match(/^\/clients\/([^/]+)\/approval$/);
    if (method === 'patch' && approvalMatch) {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can approve or reject client projects.');
      }
      const clientId = decodeURIComponent(approvalMatch[1]);
      const client = db.clients.find((c) => c.id === clientId);
      if (!client) throw makeError(config, 404, 'Client not found.');
      client.approval = body.approval === 'Accepted' ? 'Accepted' : 'Rejected';
      client.overviewStatus = client.approval;
      saveDb();
      return makeResponse(config, 200, client);
    }

    const msgMatch = cleanPath.match(/^\/clients\/([^/]+)\/messages$/);
    if (method === 'post' && msgMatch) {
      const clientName = decodeURIComponent(msgMatch[1]);
      const text = String(body.message || '').trim();
      if (!text) throw makeError(config, 400, 'Message cannot be empty.');
      const message = {
        id: `m-${Date.now()}`,
        type: 'sent',
        senderRole: authPayload.role,
        name: authPayload.name || 'Admin',
        avatar: (authPayload.name || 'A').charAt(0).toUpperCase(),
        message: text,
        time: getCurrentTimeLabel(),
      };
      if (!db.conversations[clientName]) {
        db.conversations[clientName] = [];
      }
      db.conversations[clientName].push(message);
      const client = db.clients.find(
        (item) => item.clientName.trim().toLowerCase() === clientName.trim().toLowerCase()
      );
      const notification = {
        id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: `New message from ${authPayload.name || 'Udyvexa team'}`,
        detail: `${client?.organization ? `${client.organization} · ` : ''}${text}`,
        time: getCurrentTimeLabel(),
        unread: true,
        type: 'chat-message',
        senderRole: authPayload.role,
        clientName,
        recipientRole: authPayload.role === 'customer' ? 'admin' : 'customer',
        ...(authPayload.role === 'customer' ? {} : { recipientName: clientName }),
        ...(client ? { clientId: client.id } : {}),
      };
      db.notifications.unshift(notification);
      saveDb();
      return makeResponse(config, 201, { clientName, message, notification });
    }

    // --- PROJECT REQUESTS ---
    if (cleanPath === '/project-requests/mine' && method === 'get') {
      if (authPayload.role !== 'customer') {
        throw makeError(config, 403, 'Only customer accounts can view their project request.');
      }
      const request = (db.projectRequests || []).find(
        (item) => item.email?.toLowerCase() === String(authPayload.email || '').toLowerCase()
      ) || null;
      return makeResponse(config, 200, { request });
    }

    if (cleanPath === '/project-requests/mine' && method === 'put') {
      if (authPayload.role !== 'customer') {
        throw makeError(config, 403, 'Only customer accounts can save project requests.');
      }
      const username = String(authPayload.name || '').trim();
      const email = String(authPayload.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const phoneDigits = phone.replace(/\D/g, '');
      const budgetValue = Number(body.budget);
      const projectName = String(body.projectName || '').trim();
      const description = String(body.description || '').trim();
      if (
        username.length < 2 ||
        !email.includes('@') ||
        phoneDigits.length < 7 ||
        phoneDigits.length > 15 ||
        !Number.isFinite(budgetValue) ||
        budgetValue <= 0 ||
        projectName.length < 2 ||
        description.length < 5
      ) {
        throw makeError(config, 400, 'Please provide valid contact and project details.');
      }

      const linkedClient = db.clients.find(
        (client) => client.clientName.trim().toLowerCase() === username.toLowerCase()
      );
      const savedRequest = (db.projectRequests || []).find(
        (item) => item.email?.toLowerCase() === email
      );
      const details = {
        username,
        email,
        phone,
        budget: `₹${budgetValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
        projectName,
        description,
        note: String(body.note || '').trim(),
        ...(linkedClient ? { clientId: linkedClient.id, organization: linkedClient.organization } : {}),
        status: 'Pending',
        updatedAt: new Date().toISOString(),
      };
      const request = savedRequest
        ? Object.assign(savedRequest, details)
        : {
            id: `REQ${String(db.projectRequests.length + 1).padStart(3, '0')}`,
            ...details,
            createdAt: new Date().toISOString(),
          };
      if (!savedRequest) db.projectRequests.unshift(request);

      const notification = {
        id: `project-request-${request.id}-${Date.now()}`,
        title: `${savedRequest ? 'Updated' : 'New'} project request from ${username}`,
        detail: `${projectName} · ${request.budget}`,
        time: getCurrentTimeLabel(),
        unread: true,
        recipientRole: 'admin',
        projectRequestId: request.id,
      };
      db.notifications.unshift(notification);
      saveDb();
      return makeResponse(config, 200, { request, notification });
    }

    if (method === 'post' && cleanPath === '/project-requests') {
      if (authPayload.role !== 'customer') {
        throw makeError(config, 403, 'Only customer accounts can submit project requests.');
      }
      const username = String(authPayload.name || '').trim();
      const email = String(authPayload.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const phoneDigits = phone.replace(/\D/g, '');
      const budgetValue = Number(body.budget);
      const projectName = String(body.projectName || '').trim();
      const description = String(body.description || '').trim();
      if (
        username.length < 2 ||
        !email.includes('@') ||
        phoneDigits.length < 7 ||
        phoneDigits.length > 15 ||
        !Number.isFinite(budgetValue) ||
        budgetValue <= 0 ||
        projectName.length < 2 ||
        description.length < 5
      ) {
        throw makeError(config, 400, 'Please provide valid contact and project details.');
      }

      const linkedClient = db.clients.find(
        (client) => client.clientName.trim().toLowerCase() === username.toLowerCase()
      );
      const request = {
        id: `REQ${String(db.projectRequests.length + 1).padStart(3, '0')}`,
        username,
        email,
        phone,
        budget: `₹${budgetValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
        projectName,
        description,
        note: String(body.note || '').trim(),
        ...(linkedClient ? { clientId: linkedClient.id, organization: linkedClient.organization } : {}),
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };
      db.projectRequests.unshift(request);

      const notification = {
        id: `project-request-${request.id}`,
        title: `New project request from ${username}`,
        detail: `${projectName} · ${request.budget}`,
        time: getCurrentTimeLabel(),
        unread: true,
        recipientRole: 'admin',
        projectRequestId: request.id,
      };
      db.notifications.unshift(notification);
      saveDb();
      return makeResponse(config, 201, { request, notification });
    }

    if (method === 'get' && cleanPath === '/project-requests') {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can review project requests.');
      }
      return makeResponse(config, 200, { requests: db.projectRequests || [] });
    }

    const requestReviewMatch = cleanPath.match(/^\/project-requests\/([^/]+)\/review$/);
    if (method === 'patch' && requestReviewMatch) {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can review project requests.');
      }
      const requestId = decodeURIComponent(requestReviewMatch[1]);
      const request = (db.projectRequests || []).find((item) => item.id === requestId);
      if (!request) throw makeError(config, 404, 'Project request not found.');
      request.status = 'Reviewed';
      saveDb();
      return makeResponse(config, 200, { request });
    }

    // --- PROJECTS ---
    if (method === 'get' && cleanPath === '/projects') {
      return makeResponse(config, 200, {
        projects: db.projects,
        assignments: db.assignments,
        metrics: db.projectMetrics,
      });
    }

    if (method === 'post' && cleanPath === '/projects') {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can create new projects.');
      }
      const nextId = `PR${String(db.projects.length + 1).padStart(3, '0')}`;
      const progress = body.status === 'Completed' ? 100 : body.status === 'In Progress' ? 35 : 0;
      const newProject = {
        id: nextId,
        name: body.name,
        client: body.client,
        contact: body.contact || 'Client Contact',
        budget: body.budget.startsWith('₹') ? body.budget : `₹${body.budget}`,
        progress,
        status: body.status,
        deadline: body.deadline,
        description: body.description,
      };
      db.projects.push(newProject);
      db.projectMetrics[nextId] = {
        completedDate: body.status === 'Completed' ? body.deadline : null,
      };
      saveDb();
      return makeResponse(config, 201, newProject);
    }

    const assignMatch = cleanPath.match(/^\/projects\/([^/]+)\/assignment$/);
    if (method === 'put' && assignMatch) {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can assign teams to projects.');
      }
      const projectId = decodeURIComponent(assignMatch[1]);
      const exists = db.projects.some((p) => p.id === projectId);
      if (!exists) throw makeError(config, 404, 'Project not found.');
      const existingAssignedDate = db.assignments[projectId]?.assignedDate;
      const assignment = {
        teamLead: body.teamLead,
        teamMembers: Array.isArray(body.teamMembers) ? body.teamMembers : [],
        assignedDate: existingAssignedDate || getTodayIso(),
        startDate: body.startDate,
        endDate: body.endDate,
        note: body.note || '',
      };
      db.assignments[projectId] = assignment;
      saveDb();
      return makeResponse(config, 200, { projectId, assignment });
    }

    // --- ROLES ---
    if (method === 'get' && cleanPath === '/roles') {
      return makeResponse(config, 200, { members: db.teamMembers });
    }

    if (method === 'post' && cleanPath === '/roles') {
      if (authPayload.role !== 'admin') {
        throw makeError(config, 403, 'Only admins can add team leads or developers.');
      }
      const duplicate = db.teamMembers.some(
        (m) => m.name.toLowerCase() === String(body.name || '').trim().toLowerCase()
          || m.email.toLowerCase() === String(body.email || '').trim().toLowerCase()
      );
      if (duplicate) {
        throw makeError(config, 409, 'A team member with this name or email already exists.');
      }
      const nextNum = db.teamMembers.length + 1;
      const skills = String(body.skills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const member = {
        id: `EMP${String(nextNum).padStart(3, '0')}`,
        name: body.name.trim(),
        roleType: body.roleType === 'lead' ? 'lead' : 'developer',
        designation: body.designation.trim(),
        email: body.email.trim(),
        phone: body.phone?.trim() || 'Not provided',
        experience: body.experience?.trim() || 'N/A',
        skills: skills.length ? skills : ['General'],
        status: body.status || 'Available',
        metrics: {
          tasksCompleted: 0,
          tasksTotal: 0,
          onTimeRate: 90,
          qualityScore: 90,
          rating: 4.5,
          score: 90,
        },
      };
      db.teamMembers.push(member);
      saveDb();
      return makeResponse(config, 201, member);
    }

    // --- NOTIFICATIONS ---
    if (method === 'get' && cleanPath === '/notifications') {
      return makeResponse(config, 200, {
        notifications: db.notifications.filter((notification) =>
          canReadNotification(notification, authPayload)
        ),
      });
    }

    const readOneMatch = cleanPath.match(/^\/notifications\/([^/]+)\/read$/);
    if (method === 'patch' && readOneMatch) {
      const noteId = decodeURIComponent(readOneMatch[1]);
      const note = db.notifications.find(
        (item) => item.id === noteId && canReadNotification(item, authPayload)
      );
      if (note) {
        note.unread = false;
        saveDb();
      }
      return makeResponse(config, 200, {
        notifications: db.notifications.filter((notification) =>
          canReadNotification(notification, authPayload)
        ),
      });
    }

    if (method === 'post' && cleanPath === '/notifications/read-all') {
      db.notifications.forEach((notification) => {
        if (canReadNotification(notification, authPayload)) notification.unread = false;
      });
      saveDb();
      return makeResponse(config, 200, {
        notifications: db.notifications.filter((notification) =>
          canReadNotification(notification, authPayload)
        ),
      });
    }

    // --- PROFILE AVATAR ---
    if (method === 'put' && cleanPath === '/profile/avatar') {
      if (!body.avatarUrl) throw makeError(config, 400, 'Image data is required.');
      writeStorage(STORAGE_KEYS.PROFILE_IMAGE, body.avatarUrl);
      return makeResponse(config, 200, { avatarUrl: body.avatarUrl });
    }

    if (method === 'delete' && cleanPath === '/profile/avatar') {
      removeStorage(STORAGE_KEYS.PROFILE_IMAGE);
      return makeResponse(config, 200, { avatarUrl: null });
    }

    throw makeError(config, 404, `Mock endpoint not found: ${method.toUpperCase()} ${cleanPath}`);
  };
}
