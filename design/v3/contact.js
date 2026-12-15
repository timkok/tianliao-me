(() => {
 for (const button of document.querySelectorAll('button[data-reveal]')) {
  button.addEventListener('click', () => {
   const address = button.dataset.reveal.split('.').reverse().map(n => String.fromCharCode(Number(n) ^ 37)).join('');
   const link = document.createElement('a');
   link.href = 'mailto:' + address;
   link.textContent = address;
   link.dir = 'ltr';
   button.replaceWith(link);
   link.focus();
  });
 }
})();
