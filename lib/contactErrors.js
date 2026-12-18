export function contactErrors(form) {
  const errors = {};
  if (!form.category) errors.category = 'Choose a topic.';
  if (!form.name.trim() || form.name.trim().length > 120)
    errors.name = 'Enter your name (up to 120 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) || form.email.length > 254)
    errors.email = 'Enter an email address I can reply to.';
  if (form.link.trim()) {
    try {
      if (!['http:', 'https:'].includes(new URL(form.link.trim()).protocol)) throw new Error();
    } catch {
      errors.link = 'Use a full link starting with http:// or https://.';
    }
  }
  if (form.message.trim().length < 20 || form.message.trim().length > 5000)
    errors.message = 'Write between 20 and 5,000 characters.';
  return errors;
}
