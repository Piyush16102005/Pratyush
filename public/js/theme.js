document.addEventListener('DOMContentLoaded', () => {
  const themeToggleButtons = document.querySelectorAll('.theme-toggle');
  
  // Helper to apply theme
  const applyTheme = (theme) => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
      themeToggleButtons.forEach(btn => {
        btn.innerHTML = '☀️'; // Sun icon for light mode (click to toggle to dark)
        btn.setAttribute('title', 'Switch to Dark Mode');
      });
    } else {
      document.body.classList.remove('light-theme');
      themeToggleButtons.forEach(btn => {
        btn.innerHTML = '🌙'; // Moon icon for dark mode (click to toggle to light)
        btn.setAttribute('title', 'Switch to Light Mode');
      });
    }
  };

  // Detect initial theme
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  
  let currentTheme = 'dark';
  if (savedTheme) {
    currentTheme = savedTheme;
  } else if (systemPrefersLight) {
    currentTheme = 'light';
  }
  
  applyTheme(currentTheme);

  // Bind click event
  themeToggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const isLight = document.body.classList.contains('light-theme');
      const newTheme = isLight ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      applyTheme(newTheme);
    });
  });
});
