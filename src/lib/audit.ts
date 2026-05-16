import api from './api';

export async function recordAudit(userId: string, action: string, resource: string, details: Record<string, any>) {
  await api.createAudit?.({ action, resource, details });
}
