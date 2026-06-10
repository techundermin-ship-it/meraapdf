import { CloudProviderConfig } from './types';

export const cloudConfigs: CloudProviderConfig[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    icon: 'GoogleDrive',
    color: '#4285f4',
    scopes: ['https://www.googleapis.com/auth/drive.file'],
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    apiBase: 'https://www.googleapis.com/drive/v3',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: 'Dropbox',
    color: '#0061ff',
    scopes: ['files.metadata.read', 'files.content.read', 'files.content.write'],
    authUrl: 'https://www.dropbox.com/oauth2/authorize',
    tokenUrl: 'https://api.dropboxapi.com/oauth2/token',
    apiBase: 'https://api.dropboxapi.com/2',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    icon: 'OneDrive',
    color: '#0078d4',
    scopes: ['Files.ReadWrite'],
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    apiBase: 'https://graph.microsoft.com/v1.0/me/drive',
  },
];

export const getClientId = (provider: string): string => {
  const envMap: Record<string, string> = {
    'google-drive': process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    'dropbox': process.env.NEXT_PUBLIC_DROPBOX_CLIENT_ID || '',
    'onedrive': process.env.NEXT_PUBLIC_ONEDRIVE_CLIENT_ID || '',
  };
  return envMap[provider] || '';
};
