import React from 'react';

/**
 * Handles clicks on genuine semantic <a> anchor elements for SPA navigation.
 * 
 * Supports:
 * - Ctrl + Click, Cmd + Click, Shift + Click, Alt + Click (opens in new tab/window via browser default)
 * - Middle-click / wheel click (e.button !== 0, opens in new tab via browser default)
 * - Context menu / Right-click ("Copy link address", "Open in new tab")
 * - Left-click regular navigation (smooth SPA transition without page reload)
 */
export const handleNavClick = (
  e: React.MouseEvent<HTMLAnchorElement>,
  path: string,
  navigate: (path: string) => void,
  callback?: () => void
) => {
  // If user used a modifier key or non-left click, allow default browser behavior
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    e.shiftKey
  ) {
    if (callback) callback();
    return;
  }

  e.preventDefault();
  if (path.startsWith('#')) {
    const el = document.querySelector(path);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', path);
    }
  } else {
    navigate(path);
  }
  if (callback) callback();
};
