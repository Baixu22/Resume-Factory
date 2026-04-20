import type {
  VisitRecord,
  ResumeVersion,
  DeviceInfo,
  DeviceBinding,
  Resume,
  SyncRecord,
  ShareLink,
  ShareLinkSafe,
} from './types';

export function mapVisitRecord(row: Record<string, unknown>): VisitRecord {
  return {
    id: row.id as string,
    uuid: row.uuid as string,
    visit_date: row.visit_date as string,
    visit_count: row.visit_count as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    synced: row.synced as number,
    client_id: row.client_id as string | undefined,
  };
}

export function mapResumeVersion(row: Record<string, unknown>): ResumeVersion {
  return {
    id: row.id as string,
    resume_id: row.resume_id as string,
    version: row.version as number,
    content: row.content as string,
    diff: row.diff as string | null,
    created_at: row.created_at as string,
    created_by: row.created_by as string | null,
    change_summary: row.change_summary as string | null,
    is_deleted: row.is_deleted as number,
    synced: row.synced as number,
  };
}

export function mapDeviceInfo(row: Record<string, unknown>): DeviceInfo {
  return {
    id: row.id as string,
    uuid: row.uuid as string,
    secondary_password_hash: row.secondary_password_hash as string | null,
    created_at: row.created_at as string,
    last_login_at: row.last_login_at as string | null,
    is_bound: row.is_bound as number,
  };
}

export function mapDeviceBinding(row: Record<string, unknown>): DeviceBinding {
  return {
    id: row.id as string,
    uuid: row.uuid as string,
    secondary_password_hash: row.secondary_password_hash as string,
    created_at: row.created_at as string,
    last_login_at: row.last_login_at as string | null,
    is_active: row.is_active as number,
  };
}

export function mapResume(row: Record<string, unknown>): Resume {
  return {
    id: row.id as string,
    uuid: row.uuid as string,
    title: row.title as string | null,
    current_version: row.current_version as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    is_deleted: row.is_deleted as number,
  };
}

export function mapSyncRecord(row: Record<string, unknown>): SyncRecord {
  return {
    id: row.id as string,
    device_uuid: row.device_uuid as string,
    sync_type: row.sync_type as string,
    entity_type: row.entity_type as string,
    entity_id: row.entity_id as string,
    synced_at: row.synced_at as string,
    status: row.status as string,
    error_message: row.error_message as string | null,
  };
}

export function mapShareLink(row: Record<string, unknown>): ShareLinkSafe {
  return {
    id: row.id as string,
    resume_id: row.resume_id as string,
    token: row.token as string,
    hasPassword: !!(row.password_hash),
    expires_at: row.expires_at as string | null,
    max_views: row.max_views as number | null,
    current_views: row.current_views as number,
    allow_download: row.allow_download as number,
    show_watermark: row.show_watermark as number,
    created_at: row.created_at as string,
    created_by: row.created_by as string | null,
    is_active: row.is_active as number,
  };
}

export function formatDate(date: Date): string {
  return date.toISOString();
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}
