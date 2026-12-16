/**
 * SOUL OF BHARAT - CONTACT FORM HANDLER
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-status');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const honeypot = form.querySelector('input[name="website_hp"]');
      if (honeypot && honeypot.value) {
        // Spam bot detected
        return;
      }

      const name = form.querySelector('#contact-name').value.trim();
      const email = form.querySelector('#contact-email').value.trim();
      const message = form.querySelector('#contact-message').value.trim();

      if (!name || !email || !message) {
        if (statusEl) {
          statusEl.textContent = 'Please fill out all required fields.';
          statusEl.className = 'status-msg is-error';
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = 'Thank you for reaching out! Opening email client...';
        statusEl.className = 'status-msg is-success';
      }

      // Fallback mailto
      const mailtoUrl = `mailto:connect@timbakaran.in?subject=Soul of Bharat Inquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(message)}%0A%0AFrom: ${encodeURIComponent(name)} (${encodeURIComponent(email)})`;
      window.location.href = mailtoUrl;
    });
  }
});
