document.querySelectorAll('.segmented button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.segmented button').forEach((item) => item.classList.toggle('selected', item === button));
  });
});

document.querySelectorAll('.mini-card, .list-row').forEach((button) => {
  button.addEventListener('click', () => {
    const family = button.classList.contains('list-row') ? '.list-row' : '.mini-card';
    document.querySelectorAll(family).forEach((item) => item.classList.toggle('selected', item === button));
  });
});
