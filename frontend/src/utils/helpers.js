/** Format a date string as "June 23, 2026" */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
};

/** Format a date string as "Jun 23, 2026" */
export const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};

/** Truncate a string to max chars */
export const truncate = (str, max = 160) => {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
};

/** Extract a readable error message from an Axios error */
export const extractError = (err) => {
  if (!err) return 'Something went wrong';
  // Joi / server validation errors array
  if (err.response?.data?.errors?.length) {
    return err.response.data.errors.map((e) => e.message).join('. ');
  }
  return err.response?.data?.message || err.message || 'Something went wrong';
};

/** Get 1-2 character initials from a name string */
export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
};

/** Check if a string is a valid MongoDB ObjectId */
export const isObjectId = (str) => /^[0-9a-fA-F]{24}$/.test(str);
