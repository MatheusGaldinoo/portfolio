import type { CSSProperties } from 'react';
import { beethere, projects } from '../content/pt-BR/projects';
import { ProjectCard } from '../components/ProjectCard';

const featuredProjects = [...projects, beethere];

export function FeaturedProjects() {
  return (
    <section id="projetos" className="featured-projects" aria-labelledby="projetos-titulo">
      <div className="container">
        <h2 id="projetos-titulo" className="projects-heading">Projetos</h2>
        <div className="project-list" style={{ '--project-count': featuredProjects.length } as CSSProperties}>
          {featuredProjects.map(project => <ProjectCard key={project.id} project={project}/>)}
        </div>
      </div>
    </section>
  );
}
