import { supabase, isSupabaseConfigured } from './supabase';

export interface UploadResult {
  url: string;
  path: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a logo file before upload
 */
export function validateLogoFile(file: File): ValidationResult {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
  
  const fileNameLower = file.name.toLowerCase();
  const hasValidExt = allowedExtensions.some(ext => fileNameLower.endsWith(ext));
  const hasValidType = allowedTypes.includes(file.type) || hasValidExt;

  if (!hasValidType) {
    return {
      valid: false,
      error: 'Invalid file format. Please select a PNG, JPG, WEBP, or SVG image.'
    };
  }

  const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'Logo is too large. Please select a file under 5 MB.'
    };
  }

  return { valid: true };
}

/**
 * Validates a favicon file before upload
 */
export function validateFaviconFile(file: File): ValidationResult {
  const allowedTypes = ['image/png', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/jpeg', 'image/jpg', 'image/webp'];
  const allowedExtensions = ['.png', '.ico', '.jpg', '.jpeg', '.webp'];
  
  const fileNameLower = file.name.toLowerCase();
  const hasValidExt = allowedExtensions.some(ext => fileNameLower.endsWith(ext));
  const hasValidType = allowedTypes.includes(file.type) || hasValidExt;

  if (!hasValidType) {
    return {
      valid: false,
      error: 'Invalid file format. Please select a PNG, ICO, JPG, or WEBP image.'
    };
  }

  const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'Favicon is too large. Please select a file under 2 MB.'
    };
  }

  return { valid: true };
}

/**
 * Client-side optimization: Resizes/compresses large raster images before uploading.
 * Preserves SVG files without modifying them.
 */
export async function optimizeImage(file: File, maxDimension: number = 1200, quality: number = 0.85): Promise<Blob | File> {
  // Preserve SVG files without touching them
  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    return file;
  }

  // If file is already small (e.g. < 500KB), return original file
  if (file.size < 500 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      } else if (file.size < 1024 * 1024) {
        // No resize needed and size under 1MB
        resolve(file);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size < file.size) {
            resolve(blob);
          } else {
            resolve(file);
          }
        },
        mimeType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

/**
 * Direct upload to Supabase Storage bucket ('platform-assets')
 */
export async function uploadBrandingAssetToStorage(
  file: File,
  type: 'logo' | 'favicon'
): Promise<UploadResult> {
  // 1. Validate file
  const validation = type === 'logo' ? validateLogoFile(file) : validateFaviconFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid file');
  }

  // 2. Optimize image client-side if raster image
  const maxDimension = type === 'logo' ? 1200 : 256;
  const optimizedBlob = await optimizeImage(file, maxDimension);

  // 3. Try server-assisted Supabase Storage upload first (uses Service Role with full storage privileges)
  try {
    const formData = new FormData();
    formData.append('file', optimizedBlob, file.name);
    formData.append('type', type);

    const token = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
    let userId = '';
    if (userStr) {
      try { userId = JSON.parse(userStr)?.id || ''; } catch {}
    }

    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (userId) headers['X-User-Id'] = userId;

    const res = await fetch('/api/admin/settings/upload-asset', {
      method: 'POST',
      headers,
      body: formData
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.url) {
        return {
          url: data.url,
          path: data.path || `branding/${type}_${Date.now()}`
        };
      }
    }
  } catch (backendErr) {
    console.warn('Backend Supabase storage upload failed, attempting direct Supabase storage:', backendErr);
  }

  // 4. Fallback: Direct upload to Supabase Storage if configured
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  const folder = type === 'logo' ? 'branding/logo' : 'branding/favicon';
  const filePath = `${folder}/${type}_${timestamp}_${sanitizedName}`;

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.storage
        .from('platform-assets')
        .upload(filePath, optimizedBlob, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || (type === 'logo' ? 'image/png' : 'image/x-icon')
        });

      if (error) {
        console.error('Supabase Storage upload error:', error);
        throw new Error(`Upload failed: ${error.message || 'Please try again.'}`);
      }

      if (data) {
        const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
        return {
          url: urlData.publicUrl,
          path: filePath
        };
      }
    } catch (err: any) {
      console.error('Supabase storage upload failed:', err);
      throw new Error(err.message || 'Supabase Storage upload failed.');
    }
  }

  throw new Error('Supabase Storage is not configured. Please verify platform settings.');
}

/**
 * Direct upload of submission proof file to Supabase Storage ('platform-assets')
 */
export async function uploadProofFileToStorage(file: File, taskId: string): Promise<UploadResult> {
  // Try server-assisted Supabase Storage upload
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', `proofs/${taskId}`);

    const token = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
    let userId = '';
    if (userStr) {
      try { userId = JSON.parse(userStr)?.id || ''; } catch {}
    }

    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (userId) headers['X-User-Id'] = userId;

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers,
      body: formData
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.url) {
        return { url: data.url, path: data.path || `proofs/${taskId}/${file.name}` };
      }
    }
  } catch (e) {
    console.warn('Backend proof upload failed, falling back to direct:', e);
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  const filePath = `proofs/${taskId}/${timestamp}_${sanitizedName}`;

  const { data, error } = await supabase.storage
    .from('platform-assets')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || 'application/octet-stream'
    });

  if (error) {
    console.error('Supabase Storage proof upload error:', error);
    throw new Error(`Proof upload failed: ${error.message}`);
  }

  const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
  return {
    url: urlData.publicUrl,
    path: filePath
  };
}

/**
 * Direct upload of task attachment to Supabase Storage ('platform-assets')
 */
export async function uploadTaskAttachmentToStorage(file: File): Promise<UploadResult> {
  // Try server-assisted Supabase Storage upload
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'attachments');

    const token = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
    let userId = '';
    if (userStr) {
      try { userId = JSON.parse(userStr)?.id || ''; } catch {}
    }

    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (userId) headers['X-User-Id'] = userId;

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers,
      body: formData
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.url) {
        return { url: data.url, path: data.path || `attachments/${file.name}` };
      }
    }
  } catch (e) {
    console.warn('Backend attachment upload failed, falling back to direct:', e);
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  const filePath = `attachments/${timestamp}_${sanitizedName}`;

  const { data, error } = await supabase.storage
    .from('platform-assets')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || 'application/octet-stream'
    });

  if (error) {
    console.error('Supabase Storage attachment upload error:', error);
    throw new Error(`Attachment upload failed: ${error.message}`);
  }

  const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
  return {
    url: urlData.publicUrl,
    path: filePath
  };
}
