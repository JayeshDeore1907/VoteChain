document.addEventListener('DOMContentLoaded', () => {
  const voteForm = document.querySelector('form[action="/voter/vote"]');

  if (voteForm) {
    voteForm.addEventListener('submit', (e) => {
      const confirmed = confirm(
        'Are you sure you want to submit your vote? This action cannot be undone.'
      );

      if (!confirmed) {
        e.preventDefault();
      }
    });
  }
});
