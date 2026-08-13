'use client';

import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { uploadImage } from '@/lib/utils/upload';
import { appConfig } from '@/lib/config/app-config';
import { cn } from '@/lib/utils/cn';

interface ImageUploaderProps {
  bucket: 'avatars' | 'invitation-covers' | 'galleries' | 'categories' | 'invitation-templates' | 'website-assets';
  folder: string;
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

export function ImageUploader({ bucket, folder, value, onChange, label, className }: ImageUploaderProps) {
  const t = useTranslations('demo');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (appConfig.isDemoMode) {
      onChange(URL.createObjectURL(file));
      return;
    }
    setUploading(true);
    setError(null);
    const result = await uploadImage(bucket, file, folder);
    setUploading(false);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    onChange(result.url);
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && <p className="text-sm font-medium">{label}</p>}
      <label className="block cursor-pointer">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => onFile(event.target.files?.[0])}
          disabled={uploading}
        />
        <div className="relative aspect-video rounded-2xl border border-dashed border-border overflow-hidden bg-muted/40 hover:border-gold/40 transition-colors">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <ImagePlus className="w-8 h-8 mb-2 text-gold" />
              <span className="text-sm">{uploading ? '...' : '+'}</span>
            </div>
          )}
        </div>
      </label>
      {appConfig.isDemoMode && (
        <p className="text-xs text-gold/80">{t('uploadNotice')}</p>
      )}
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
