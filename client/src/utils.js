/*
Shared helpers used by SinglePost and PostFeed.
API requests use the existing session cookie through Vite's proxy.
 */

//Return a local destination that DOES NOT lead back to the "guest-only page"
export const getReturnPath = function getReturnPath(candidate) {
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//')) {
    return '/';
  }

  try {
    //Vase URL only parses the path, does NOT send a request
    const target = new URL(candidate, 'https://blogna.invalid');
    const pathname = decodeURIComponent(target.pathname).replace(/\/+$/, '').toLowerCase();

    if (target.origin !== 'https://blogna.invalid' || ['/login', '/register'].includes(pathname)) {
      return '/';
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return '/';
  }
};

//The current requestJSON() returns parsed JSON even when the server responds with a 401 or 500
export const requestJSON = async function requestJSON(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  let data;

  try {
    data = await response.json();
  } catch {
    const error = new Error('Could not read the server response. Please try again.');
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(data?.msg || data?.errors?.[0]?.message || 'The request failed.');

    error.status = response.status;
    throw error;
  }

  return data;
};

//Display publication dates consistently across the feed & article page.
export const formatDate = function formatDate(value) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

//Generate initials for the circular author avatars from the mockup.
export const initials = function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join('')
      .toUpperCase() || '?'
  );
};
