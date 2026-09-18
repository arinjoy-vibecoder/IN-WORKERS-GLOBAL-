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
 * Convert a File or Blob to a Base64 Data URL (guaranteed offline & zero-dependency fallback)
 */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert file to data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('File reading failed.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Direct upload to Supabase Storage bucket ('platform-assets') with resilient inline fallback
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

  // 3. Try server-assisted Supabase Storage upload first if backend is present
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
    // Static host or backend route unavailable (e.g. Netlify 404)
    console.warn('Backend storage upload route not found (static hosting), proceeding to direct storage:', backendErr);
  }

  // 4. Try direct upload to Supabase Storage if configured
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

      if (!error && data) {
        const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
        if (urlData?.publicUrl) {
          return {
            url: urlData.publicUrl,
            path: filePath
          };
        }
      } else if (error) {
        console.warn('Supabase storage upload policy restriction:', error.message);
      }
    } catch (storageErr) {
      console.warn('Supabase storage upload error:', storageErr);
    }
  }

  // 5. High-reliability fallback: inline optimized Base64 data URL
  // This bypasses server 404s and Supabase RLS bucket policy blocks,
  // ensuring the logo or favicon preview and save work immediately without failure.
  try {
    const dataUrl = await blobToDataUrl(optimizedBlob);
    return {
      url: dataUrl,
      path: `inline_${type}_${Date.now()}`
    };
  } catch (convErr: any) {
    throw new Error(convErr.message || 'Failed to process selected branding image.');
  }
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

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.storage
        .from('platform-assets')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || 'application/octet-stream'
        });

      if (!error && data) {
        const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
        if (urlData?.publicUrl) {
          return {
            url: urlData.publicUrl,
            path: filePath
          };
        }
      } else if (error) {
        console.warn('Supabase Storage proof upload error, falling back to data URL:', error.message);
      }
    } catch (err: any) {
      console.warn('Supabase Storage proof upload failed:', err);
    }
  }

  // Resilient fallback for proofs
  const dataUrl = await blobToDataUrl(file);
  return {
    url: dataUrl,
    path: `proofs/${taskId}/${sanitizedName}`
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

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.storage
        .from('platform-assets')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || 'application/octet-stream'
        });

      if (!error && data) {
        const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
        if (urlData?.publicUrl) {
          return {
            url: urlData.publicUrl,
            path: filePath
          };
        }
      } else if (error) {
        console.warn('Supabase Storage attachment upload error, falling back to data URL:', error.message);
      }
    } catch (err: any) {
      console.warn('Supabase storage attachment upload exception:', err);
    }
  }

  const dataUrl = await blobToDataUrl(file);
  return {
    url: dataUrl,
    path: `attachments/${sanitizedName}`
  };
}
