import {projects, github} from './data.mjs';

export const origin = 'https://www.monojoydey.dev';
const home = origin + '/';
const person = {
  '@type': 'Person', '@id': home + '#monojoy', name: 'Monojoy Dey',
  url: home, jobTitle: 'Software Developer',
  sameAs: [github, 'https://www.linkedin.com/in/monojoycodes/',
    'https://leetcode.com/u/monojoycodes/', 'https://codolio.com/profile/monojoycodes']
};

export const pages = [
  {path:'/', name:'Monojoy Dey', image:'home',
   title:'Monojoy Dey | Software Developer in Nagpur',
   description:'Explore Monojoy Dey’s backend and machine learning projects, coding activity, technical skills and resume. Based in Nagpur, India.'},
  {path:'/projects/', page:'Projects', name:'Projects', image:'projects',
   description:'Explore Monojoy Dey’s software projects, including AI Ticket, SkyBoard, Camp Fire, GenomeDL and multi-query retrieval, with architecture diagrams and GitHub repositories.'},
  {path:'/skills/', page:'Skills', name:'Skills', image:'skills',
   description:'See the languages, frameworks and tools Monojoy Dey uses for backend development, testing and machine learning, including Python, Express, MongoDB and PyTorch.'},
  ...projects.map(project => ({
    path:'/projects/'+project.slug+'/', image:project.slug==='ai-ticket'?'projects':project.slug, project, name:project.name,
    title:project.name+' – '+project.category+' | Monojoy Dey',
    description:project.outcome+' Built with '+project.stack.replaceAll(' · ', ', ')+'.'
  }))
];

function escape(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

export function head(page) {
  const url = origin + page.path;
  const title = page.title || page.name+' | Monojoy Dey';
  const image = origin+'/social/'+page.image+'.png';
  const alt = page.name+' · '+(page.project?.category || 'Software development')+' · monojoydey.dev';
  const schema = {
    '@context':'https://schema.org', '@type': page.project ? 'WebPage' : page.page ? 'CollectionPage' : 'ProfilePage',
    url, name:title, description:page.description, image, author:person
  };
  if (page.project) {
    schema.mainEntity = {'@type':'SoftwareSourceCode', name:page.name, url,
      description:page.description, codeRepository:github+'/'+page.project.repo, author:{'@id':person['@id']}};
  } else if (!page.page) {
    schema.mainEntity = {'@id':person['@id']};
  } else if (page.page === 'Projects') {
    schema.mainEntity = {'@type':'ItemList', itemListElement:projects.map((p,i)=>({
      '@type':'ListItem',position:i+1,name:p.name,url:home+'projects/'+p.slug+'/'
    }))};
  }
  const tags = {
    description:page.description, 'og:type':page.page || page.project ? 'website' : 'profile',
    'og:site_name':'Monojoy Dey','og:title':title,'og:url':url,'og:description':page.description,
    'og:image':image,'og:image:width':'1200','og:image:height':'630','og:image:alt':alt,
    'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':page.description,
    'twitter:image':image,'twitter:image:alt':alt
  };
  return [
    '<title data-seo>'+escape(title)+'</title>',
    '<link data-seo rel="canonical" href="'+escape(url)+'">',
    ...Object.entries(tags).map(([key,value])=>'<meta data-seo '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">'),
    '<script data-seo type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
}
