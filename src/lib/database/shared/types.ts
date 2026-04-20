export interface VisitRecord {
  id: string;
  uuid: string;
  visit_date: string;
  visit_count: number;
  created_at: string;
  updated_at: string;
  synced: number;
  client_id?: string;
}

export interface ResumeVersion {
  id: string;
  resume_id: string;
  version: number;
  content: string;
  diff: string | null;
  created_at: string;
  created_by: string | null;
  change_summary: string | null;
  is_deleted: number;
  synced: number;
}

export interface DeviceInfo {
  id: string;
  uuid: string;
  secondary_password_hash: string | null;
  created_at: string;
  last_login_at: string | null;
  is_bound: number;
}

export interface DeviceBinding {
  id: string;
  uuid: string;
  secondary_password_hash: string;
  created_at: string;
  last_login_at: string | null;
  is_active: number;
}

export interface SyncMetadata {
  key: string;
  value: string;
  updated_at: string;
}

export interface Resume {
  id: string;
  uuid: string;
  title: string | null;
  current_version: number;
  created_at: string;
  updated_at: string;
  is_deleted: number;
}

export interface SyncRecord {
  id: string;
  device_uuid: string;
  sync_type: string;
  entity_type: string;
  entity_id: string;
  synced_at: string;
  status: string;
  error_message: string | null;
}

export interface ShareLink {
  id: string;
  resume_id: string;
  token: string;
  password_hash: string | null;
  expires_at: string | null;
  max_views: number | null;
  current_views: number;
  allow_download: number;
  show_watermark: number;
  created_at: string;
  created_by: string | null;
  is_active: number;
}

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'error';

/**
 * 面向前端 API 响应的分享链接类型，不含 password_hash
 */
export type ShareLinkSafe = Omit<ShareLink, 'password_hash'> & {
  hasPassword: boolean;
};

export interface ChangeSummary {
  version: number;
  summary: string;
  changes: ChangeDetail[];
  highlights: string[];
  aiSuggestions: string[];
}

export interface ChangeDetail {
  type: 'added' | 'modified' | 'deleted' | 'format';
  module: string;
  content: string;
}
