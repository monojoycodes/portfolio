import catalog from './public/projects.json' with { type: 'json' };
export const github = 'https://github.com/monojoycodes';
export const projects = catalog;
const priority = ['genomedl','ai-ticket','camp-fire','rag-assistant','skyboard'];
export const featured = [...catalog].sort((a,b)=>priority.indexOf(a.slug)-priority.indexOf(b.slug));
