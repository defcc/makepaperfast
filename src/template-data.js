import { initialPaper, paths, sharePath } from './paper-state.js';
import { templateFor } from './paper-templates.js';

export function templateSizes(template) {
  return template.settings.size === 'a5' ? ['a5'] : ['a4', 'letter'];
}

export function templatePaper(path, size) {
  const template = templateFor(path);
  if (!template) return null;
  const settings = { ...template.settings, orientation: 'portrait', pageCount: 1 };
  if (size) settings.size = size;
  return initialPaper(new URL(paths[template.type] + '?' + new URLSearchParams(settings), 'https://makepaperfast.com'));
}

export function customizeTemplate(path) {
  return sharePath(templatePaper(path));
}

export function templateFile(path, filename) {
  return '/template-files' + path + '/' + filename;
}
