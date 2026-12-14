import React, { useState } from 'react';
import { Link2, Check, Share2 } from 'lucide-react';
import { getSubdomainUrl } from '../../utils/subdomains';
import { useToast } from '../common/Toast';

/**
 * JobShareActions
 * Provides Copy URL and native Share (OS share sheet for all apps) for a job posting.
 */
export function JobShareActions({ job, fullWidth = false }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  if (!job || !job.id) return null;

  const jobUrl = getSubdomainUrl('careers', `/${job.id}`);
  const shareTitle = `${job.title} — Careers at Work Wizards Innovations`;
  const shareText = job.tagline || job.shortDescription || `Check out this career opportunity at Work Wizards Innovations: ${job.title}`;

  const copyToClipboard = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(jobUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = jobUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success('Career link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch (err) {
      console.error('Failed to copy job link:', err);
      toast.error('Could not copy link.');
      return false;
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: jobUrl
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    // Fallback if browser does not support Web Share API
    await copyToClipboard();
  };

  return (
    <div className={`flex items-center gap-2 ${fullWidth ? 'w-full' : 'flex-wrap'}`}>
      <button
        type="button"
        onClick={copyToClipboard}
        aria-label={`Copy URL for ${job.title}`}
        title="Copy career opportunity URL"
        className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer active:scale-95 ${
          fullWidth ? 'flex-1' : ''
        } ${
          copied
            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
            : 'border-border bg-background hover:bg-secondary text-foreground'
        }`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            <span>Copy URL</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShare}
        aria-label={`Share ${job.title}`}
        title="Share via apps"
        className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-secondary hover:bg-foreground hover:text-background text-foreground px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer active:scale-95 ${
          fullWidth ? 'flex-1' : ''
        }`}
      >
        <Share2 className="w-3.5 h-3.5 shrink-0" />
        <span>Share</span>
      </button>
    </div>
  );
}

export default JobShareActions;
