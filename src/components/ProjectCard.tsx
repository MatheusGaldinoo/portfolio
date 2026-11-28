import type { Project } from '../types/content';
import { media, videos } from '../config/media';
import { LaptopMockup } from './LaptopMockup';
import { PhoneMockup } from './PhoneMockup';
import { TechList } from './TechList';
const projectLogos: Partial<Record<Project['id'], string>> = {
  twinpulse: '/logos/twinpulse.svg',
  crypto: '/logos/trading-bot.webp',
  whatsapp: '/logos/WhatsApp.webp',
  beethere: '/logos/beethere.svg',
};

export function ProjectCard({ project }: { project: Project }) {
  const hasMedia = project.id === 'twinpulse' || project.id === 'whatsapp' || project.id === 'beethere';
  const logo = projectLogos[project.id];
  return (
    <article className={`project project-${project.id} ${hasMedia ? 'has-media' : 'text-project'}`} id={project.id} aria-labelledby={`${project.id}-title`}>
      <div className="project-grid">
        <header className="project-intro">
          <div className="project-identity">
            {logo && <img loading="lazy" className="project-logo" src={logo} alt="" width="48" height="48"/>}
            <div>
              <h3 className="project-title" id={`${project.id}-title`}>{project.title}</h3>
              <p className="project-status">{project.status}</p>
            </div>
          </div>
          <p className="project-description">{project.description}</p>
        </header>
        <div className="project-details">
          <div className="contributions"><ul>{project.contributions.map(item => <li key={item}>{item}</li>)}</ul></div>
          <TechList items={project.technologies}/>
        </div>
        {project.id === 'twinpulse' && <div className="project-visual"><LaptopMockup asset={media.twinpulse}/></div>}
        {project.id === 'whatsapp' && <div className="project-visual"><PhoneMockup src="/media/demonstracao-chatbot-editada.mp4" title="demonstração do WhatsApp Chatbot" poster="/media/chatbot-poster.jpg"/></div>}
        {project.id === 'beethere' && <div className="project-visual"><PhoneMockup src={videos.beethere} title="apresentação do BeeThere" poster="/media/capa-video-beethere.jpg"/></div>}
      </div>
    </article>
  );
}
