import { companyProjectsShowcase } from '@/utils/seedData';
import { useShowcaseCarousel } from '@/hooks/useShowcaseCarousel';

export function ProjectShowcase() {
  const { activeIndex, prevIndex } = useShowcaseCarousel(companyProjectsShowcase.length, 3000);
  const current = companyProjectsShowcase[activeIndex];

  return (
    <section
      className="project-showcase-banner"
      id="projectShowcaseBanner"
      aria-roledescription="carousel"
      aria-label="Company Projects Showcase"
    >
      <div className="showcase-slides-track" id="showcaseSlidesTrack">
        {companyProjectsShowcase.map((project, idx) => {
          const isActive = idx === activeIndex;
          const isExit = idx === prevIndex && !isActive;
          return (
            <div
              key={project.title}
              className={`showcase-slide${isActive ? ' is-active' : ''}${isExit ? ' is-exit' : ''}`}
              style={{ background: project.bg }}
              aria-hidden={!isActive}
            >
              <img
                src={project.image}
                alt={project.title}
                className="showcase-slide-img"
                loading={idx < 2 ? 'eager' : 'lazy'}
              />
            </div>
          );
        })}
      </div>

      <div className="showcase-scrim" />

      <div className="showcase-brand-track" role="group" aria-label="Udyvexa company branding">
        {companyProjectsShowcase.map((project, idx) => {
          const isActive = idx === activeIndex;
          const isExit = idx === prevIndex && !isActive;
          return (
            <div
              key={project.title}
              className={`showcase-slide-brand${isActive ? ' is-active' : ''}${isExit ? ' is-exit' : ''}`}
              aria-hidden={!isActive}
            >
              <img src="/logo-emblem.png" alt="Udyvexa company logo" />
              <span>UDYVEXA SOLUTIONS</span>
            </div>
          );
        })}
      </div>

      <div className="showcase-content">
        <div className="showcase-text-wrap is-animating" key={current.title}>
          <h3>{current.title}</h3>
          <p>{current.subtitle}</p>
          <div className="showcase-tags">
            {current.tags.map((tag) => (
              <span key={tag} className="showcase-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
