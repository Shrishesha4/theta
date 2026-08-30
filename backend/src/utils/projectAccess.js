import db from '../config/database.js';

export function resolveProjectAccess(userId, projectId) {
  if (!userId || !projectId) return null;
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  if (project.user_id === userId) {
    return { project, isOwner: true, permission: 'edit', role: 'owner' };
  }
  const member = db.prepare(
    'SELECT * FROM project_members WHERE project_id = ? AND user_id = ?'
  ).get(projectId, userId);
  if (!member) return null;
  const permission = member.permission === 'edit' ? 'edit' : 'view';
  return {
    project,
    isOwner: false,
    permission,
    role: permission === 'edit' ? 'collaborator' : 'viewer',
    member
  };
}

export function accessDenied(access, { minPermission = 'view', ownerOnly = false } = {}) {
  if (!access) {
    return { status: 404, message: 'Project not found.' };
  }
  if (ownerOnly && !access.isOwner) {
    return { status: 403, message: 'Only the project owner can do that.' };
  }
  if (minPermission === 'edit' && access.permission !== 'edit') {
    return { status: 403, message: 'You have view-only access to this project.' };
  }
  return null;
}

export function getSessionAccess(userId, sessionId) {
  const session = db.prepare('SELECT * FROM chat_sessions WHERE id = ?').get(sessionId);
  if (!session) return { error: { status: 404, message: 'Session not found.' } };
  if (session.user_id === userId) {
    return { session, permission: 'edit', isOwner: true };
  }
  if (session.project_id) {
    const access = resolveProjectAccess(userId, session.project_id);
    if (access) {
      return { session, permission: access.permission, isOwner: false, project: access.project };
    }
  }
  return { error: { status: 404, message: 'Session not found.' } };
}

export function getSandboxAccess(userId, sandboxId) {
  const sandbox = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(sandboxId);
  if (!sandbox) return { error: { status: 404, message: 'Sandbox not found.' } };
  if (sandbox.user_id === userId) {
    return { sandbox, permission: 'edit', isOwner: true };
  }
  if (sandbox.is_public) {
    return { sandbox, permission: 'view', isOwner: false, public: true };
  }
  if (sandbox.project_id) {
    const access = resolveProjectAccess(userId, sandbox.project_id);
    if (access) {
      return { sandbox, permission: access.permission, isOwner: false, project: access.project };
    }
  }
  return { error: { status: 404, message: 'Sandbox not found.' } };
}

export function projectOwnerBillingUser(project) {
  if (!project?.user_id) return null;
  return db.prepare('SELECT id, username, openrouter_api_key FROM users WHERE id = ?').get(project.user_id);
}
