export type Theme = 'dark' | 'light';

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

export const oppositeOf = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark');

export const setTheme = (theme: Theme) => {
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
  document.documentElement.dataset.theme = theme;
  themeColor.content = themeColor.dataset[theme]!;
  localStorage.setItem('theme', theme);
};

export const onThemeChange = (listener: () => void) =>
  new MutationObserver(listener).observe(document.documentElement, { attributeFilter: ['data-theme'] });
