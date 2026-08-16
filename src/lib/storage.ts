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

  // 3. Prepare storage path
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  const folder = type === 'logo' ? 'branding/logo' : 'branding/favicon';
  const filePath = `${folder}/${type}_${timestamp}_${sanitizedName}`;

  // 4. Upload directly to Supabase Storage if configured
  if (isSupabaseConfigured()) {
    try {
      // Ensure bucket exists or try upload
      const { data, error } = await supabase.storage
        .from('platform-assets')
        .upload(filePath, optimizedBlob, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || (type === 'logo' ? 'image/png' : 'image/x-icon')
        });

      if (error) {
        console.error('Supabase Storage upload error:', error);
        
        // Handle specific error codes/messages
        if (error.message?.includes('bucket not found') || (error as any).status === 404) {
          // Attempt to create bucket if missing (admin level)
          try {
            await supabase.storage.createBucket('platform-assets', { public: true });
            const retry = await supabase.storage
              .from('platform-assets')
              .upload(filePath, optimizedBlob, { cacheControl: '3600', upsert: true });
            if (retry.data) {
              const { data: urlData } = supabase.storage.from('platform-assets').getPublicUrl(filePath);
              return { url: urlData.publicUrl, path: filePath };
            }
          } catch (bErr) {
            console.warn('Could not auto-create bucket:', bErr);
          }
        }

        if (error.message?.includes('row-level security') || error.message?.includes('permission')) {
          throw new Error("You don't have permission to upload branding assets.");
        }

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
      if (err.message?.includes('permission') || err.message?.includes('too large') || err.message?.includes('Invalid file')) {
        throw err;
      }
      console.warn('Supabase storage upload direct attempt failed, trying server API fallback...', err);
    }
  }

  // 5. Server storage fallback if Supabase environment variables are missing/placeholder
  try {
    const formData = new FormData();
    formData.append('file', optimizedBlob as Blob, file.name);
    formData.append('type', type);

    const token = localStorage.getItem('taskpulse_token') || localStorage.getItem('user_id') || '';
    const response = await fetch('/api/admin/settings/upload-asset', {
      method: 'POST',
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'X-User-Id': localStorage.getItem('user_id') || ''
      },
      body: formData
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      if (response.status === 413) {
        throw new Error(`${type === 'logo' ? 'Logo' : 'Favicon'} is too large. Please select a smaller file.`);
      }
      throw new Error(errJson.error || `${type === 'logo' ? 'Logo' : 'Favicon'} upload failed. Please try again.`);
    }

    const resData = await response.json();
    return {
      url: resData.url,
      path: resData.path || filePath
    };
  } catch (netErr: any) {
    if (netErr.message?.includes('too large') || netErr.message?.includes('permission') || netErr.message?.includes('Invalid')) {
      throw netErr;
    }
    throw new Error('Upload interrupted. Please check your network connection and try again.');
  }
}
