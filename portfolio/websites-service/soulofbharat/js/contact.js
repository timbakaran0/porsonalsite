/**
 * SOUL OF BHARAT - CONTACT FORM HANDLER (js/contact.js)
 * AJAX submission with fallback to mailto:connect@timbakaran.in
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const statusSuccess = document.querySelector('#form-status-success');
  const statusError = document.querySelector('#form-status-error');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Spam honeypot trap
    const honeypot = form.querySelector('input[name="_honey"]');
    if (honeypot && honeypot.value.trim() !== '') {
      console.warn('Spam detected via honeypot.');
      return;
    }

    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const subject = form.querySelector('#subject').value;
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      alert('Please fill out all required fields.');
      return;
    }

    const endpoint = (window.SITE_CONFIG && window.SITE_CONFIG.FORM_ENDPOINT) || '';

    // If endpoint is provided, submit via fetch
    if (endpoint) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const formData = new FormData(form);
        const resp = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (resp.ok) {
          form.reset();
          if (statusSuccess) statusSuccess.style.display = 'block';
          if (statusError) statusError.style.display = 'none';
        } else {
          throw new Error('Network response was not ok');
        }
      } catch (err) {
        console.error('Submission error:', err);
        if (statusError) {
          statusError.textContent = 'There was an issue sending your message. Please try emailing directly to connect@timbakaran.in';
          statusError.style.display = 'block';
        }
        if (statusSuccess) statusSuccess.style.display = 'none';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    } else {
      // Fallback to mailto link when FORM_ENDPOINT is empty
      const recipient = 'connect@timbakaran.in';
      const mailtoSubject = encodeURIComponent(`[Soul of Bharat Contact] ${subject} from ${name}`);
      const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`);
      
      const mailtoUrl = `mailto:${recipient}?subject=${mailtoSubject}&body=${mailtoBody}`;
      window.location.href = mailtoUrl;

      if (statusSuccess) {
        statusSuccess.textContent = 'Opening your email client to send your message to connect@timbakaran.in...';
        statusSuccess.style.display = 'block';
      }
    }
  });
});
