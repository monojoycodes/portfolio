import {ProjectsPage,SkillsPage} from './Catalog.jsx';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Header,Detail,Sections} from './Content.jsx';
export {projects} from './data.mjs';
export function render(project){return renderToStaticMarkup(<><a className="skip" href="/#projects">Skip to projects</a><Header/>{project?.page==="Projects"?<ProjectsPage/>:project?.page==="Skills"?<SkillsPage/>:project?<Detail project={project}/>:<div className="plain"><Sections/></div>}</>)}

