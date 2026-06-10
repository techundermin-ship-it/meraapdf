export type CloudProvider = 'google-drive' | 'dropbox' | 'onedrive';

export interface CloudFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
}

export interface CloudAuth {
  provider: CloudProvider;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  email?: string;
}

export interface CloudProviderConfig {
  id: CloudProvider;
  name: string;
  icon: string;
  color: string;
  scopes: string[];
  authUrl: string;
  tokenUrl: string;
  apiBase: string;
}
