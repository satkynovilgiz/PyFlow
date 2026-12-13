export const themeKey = 'pyflow-theme';
// Runs before the first paint so a saved light theme never flashes dark.
export const themeScript = `try{if(localStorage.getItem('${themeKey}')==='light')document.documentElement.dataset.theme='light'}catch{}`;
