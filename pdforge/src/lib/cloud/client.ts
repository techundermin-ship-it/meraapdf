import { CloudAuth, CloudFile } from './types';
import { cloudConfigs } from './config';
import { clearAuth } from './auth';

export class CloudClient {
  private auth: CloudAuth;
  private config;

  constructor(auth: CloudAuth) {
    this.auth = auth;
    this.config = cloudConfigs.find((c) => c.id === auth.provider)!;
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${this.config.apiBase}${endpoint}`;
    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
    };

    headers['Authorization'] = `Bearer ${this.auth.accessToken}`;

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      clearAuth(this.auth.provider);
      throw new Error('Authentication expired. Please reconnect.');
    }

    if (!response.ok) {
      throw new Error(`Cloud API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async listFiles(folderId?: string, pageSize: number = 20): Promise<CloudFile[]> {
    switch (this.auth.provider) {
      case 'google-drive': {
        const q = folderId ? `'${folderId}' in parents` : undefined;
        const params = new URLSearchParams({
          pageSize: String(pageSize),
          fields: 'files(id,name,mimeType,size,modifiedTime,thumbnailLink)',
          ...(q && { q }),
        });
        const data = await this.request(`/files?${params}`);
        return data.files.map((f: any) => ({
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          size: parseInt(f.size || '0', 10),
          modifiedTime: f.modifiedTime,
          thumbnailUrl: f.thumbnailLink,
        }));
      }

      case 'dropbox': {
        const data = await this.request('/files/list_folder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: folderId || '',
            limit: pageSize,
          }),
        });
        return data.entries
          .filter((e: any) => e['.tag'] === 'file')
          .map((f: any) => ({
            id: f.id,
            name: f.name,
            mimeType: 'application/octet-stream',
            size: f.size,
            modifiedTime: f.server_modified,
            downloadUrl: f.path_display,
          }));
      }

      case 'onedrive': {
        const path = folderId ? `items/${folderId}/children` : 'root/children';
        const params = new URLSearchParams({ $top: String(pageSize) });
        const data = await this.request(`/${path}?${params}`);
        return data.value
          .filter((f: any) => !f.folder)
          .map((f: any) => ({
            id: f.id,
            name: f.name,
            mimeType: f.file?.mimeType || 'application/octet-stream',
            size: f.size,
            modifiedTime: f.lastModifiedDateTime,
          }));
      }

      default:
        return [];
    }
  }

  async downloadFile(fileId: string): Promise<Blob> {
    let url: string;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.auth.accessToken}`,
    };

    switch (this.auth.provider) {
      case 'google-drive':
        url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
        break;
      case 'dropbox':
        url = 'https://content.dropboxapi.com/2/files/download';
        headers['Dropbox-API-Arg'] = JSON.stringify({ path: fileId });
        break;
      case 'onedrive':
        url = `https://graph.microsoft.com/v1.0/me/drive/items/${fileId}/content`;
        break;
      default:
        throw new Error('Unsupported provider');
    }

    const response = await fetch(url, { method: 'GET', headers });
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    return response.blob();
  }

  async uploadFile(fileName: string, data: Blob, folderId?: string): Promise<CloudFile> {
    switch (this.auth.provider) {
      case 'google-drive': {
        const metadata = {
          name: fileName,
          ...(folderId && { parents: [folderId] }),
        };
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', data);

        const response = await fetch(
          'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${this.auth.accessToken}` },
            body: form,
          }
        );
        const result = await response.json();
        return {
          id: result.id,
          name: fileName,
          mimeType: data.type,
          size: data.size,
          modifiedTime: new Date().toISOString(),
        };
      }

      case 'dropbox': {
        const path = `${folderId || ''}/${fileName}`;
        const response = await fetch('https://content.dropboxapi.com/2/files/upload', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.auth.accessToken}`,
            'Content-Type': 'application/octet-stream',
            'Dropbox-API-Arg': JSON.stringify({
              path,
              mode: 'overwrite',
              autorename: true,
            }),
          },
          body: data,
        });
        const result = await response.json();
        return {
          id: result.id,
          name: result.name,
          mimeType: data.type,
          size: result.size,
          modifiedTime: result.server_modified,
        };
      }

      case 'onedrive': {
        const path = folderId
          ? `items/${folderId}:/${fileName}:/content`
          : `root:/${fileName}:/content`;
        const response = await fetch(`https://graph.microsoft.com/v1.0/me/drive/${path}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${this.auth.accessToken}`,
            'Content-Type': data.type || 'application/octet-stream',
          },
          body: data,
        });
        const result = await response.json();
        return {
          id: result.id,
          name: result.name,
          mimeType: result.file?.mimeType || data.type,
          size: result.size,
          modifiedTime: result.lastModifiedDateTime,
        };
      }

      default:
        throw new Error('Unsupported provider');
    }
  }
}
