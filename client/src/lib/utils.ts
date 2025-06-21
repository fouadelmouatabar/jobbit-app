/* ===================================
 * UTILITY FUNCTIONS
 * ===================================
 * Common utility functions used throughout the application.
 * Includes styling helpers, formatting, and data manipulation utilities.
 */

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Combines and merges CSS class names with Tailwind CSS conflict resolution
 * @param inputs - Array of class names (strings, objects, arrays)
 * @returns Merged class string with conflicts resolved
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates consistent avatar fallback styling based on name
 * Creates colored background and initials for user avatars
 * @param name - User's name (first + last name or company name)
 * @returns Object with background color, initials, and CSS class
 */
export function getAvatarFallback(name: string) {
  if (!name) return { initials: '?', backgroundColor: 'bg-gray-500', className: 'bg-gray-500 text-white' };

  // Extract initials (first letter of each word, max 2)
  const initials = name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  // Predefined color palette for consistent avatar colors
  const colors = [
    'bg-blue-500',
    'bg-green-500', 
    'bg-purple-500',
    'bg-orange-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
    'bg-red-500'
  ];
  
  // Generate consistent hash based on name for color selection
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const backgroundColor = colors[Math.abs(hash) % colors.length];

  return {
    initials,
    backgroundColor,
    className: `${backgroundColor} text-white`
  };
}

/**
 * Formats dates in relative time format (e.g., "2 days ago", "Today")
 * @param date - Date to format (Date object or string)
 * @returns Human-readable relative time string
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const targetDate = new Date(date);
  const diffInMs = now.getTime() - targetDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) return "Today";
  if (diffInDays === 1) return "Yesterday";
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} week${Math.floor(diffInDays / 7) > 1 ? 's' : ''} ago`;
  
  return targetDate.toLocaleDateString();
}

/**
 * Formats currency amounts in Moroccan Dirham
 * @param amount - Numeric amount
 * @returns Formatted currency string (e.g., "10,000 MAD")
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-MA', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' MAD';
}
