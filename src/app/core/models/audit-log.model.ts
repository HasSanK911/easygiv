export interface AuditLog {
  id: number;
  adminId: number;
  adminName?: string;
  action: string;
  targetType: string;
  targetId: number;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}
