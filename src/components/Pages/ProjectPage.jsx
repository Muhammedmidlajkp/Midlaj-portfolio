import { projects } from '../../data/projectsData';
import { caseStudies } from '../../data/caseStudies';
import { whatsappUrl } from '../../data/site';
import ProjectImage from '../UI/ProjectImage';

// One project, at /work/<id>. Rendered to plain HTML at build time and never
// hydrated: these pages ship no JavaScript, so everything here must work as
// links and text. Styles: src/project.css.

const NOT_TECH = ['Client Project', 'Responsive Design', 'Prototype', 'Healthcare'];

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>;

const Fact = ({ label, children }) =>
  children ? (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  ) : null;

const ProjectPage = ({ id }) => {
  const project = projects.find((p) => p.id === id);
  const study = caseStudies[id];
  const withPages = projects.filter((p) => p.page);
  const next = withPages[(withPages.indexOf(project) + 1) % withPages.length];

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="case-header">
        <a className="logo" href="/" aria-label="Midlaj, home page">
          Midlaj<span>.</span>
        </a>
        <nav aria-label="Primary">
          <a href="/#projects">Work</a>
          <a href="/#about">About</a>
          <a href="/#contact">Contact</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <article>
          <div className="case-intro">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                <li><a href="/">Home</a></li>
                <li aria-current="page">{project.title}</li>
              </ol>
            </nav>
            <h1>{project.title}</h1>
            <p className="case-lead">{study.lead}</p>
            {project.link && (
              <a className="btn-primary" href={project.link} target="_blank" rel="noopener noreferrer">
                Visit {project.title}
                <NewTab />
              </a>
            )}
            {study.note && <p className="case-note">{study.note}</p>}
          </div>

          {project.image && (
            <div className={`case-stage${study.phone ? ' has-phone' : ''}`}>
              <ProjectImage image={project.image} alt={`${project.title} home screen on a computer`} sizes="(max-width: 1440px) 92vw, 1320px" eager />
              {study.phone && (
                <div className="case-phone">
                  <ProjectImage image={study.phone} alt={study.phone.alt} sizes="(max-width: 700px) 30vw, 260px" eager />
                </div>
              )}
            </div>
          )}

          <dl className="case-facts">
            <Fact label="Client">{study.client}</Fact>
            <Fact label="Location">{study.client && study.place}</Fact>
            <Fact label="My role">{study.role}</Fact>
            <Fact label="Year">{study.year}</Fact>
            <Fact label="Type">{study.kind}</Fact>
            <Fact label="Built with">{project.tags.filter((t) => !NOT_TECH.includes(t)).join(', ')}</Fact>
          </dl>

          <section className="case-purpose" aria-labelledby="purpose">
            <h2 id="purpose">What it is for</h2>
            <p>{study.purpose}</p>
          </section>

          <div className="case-paper">
            <section aria-labelledby="built">
              <h2 id="built">What I built</h2>
              <dl className="case-built">
                {study.built.map(([name, text]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {study.shots?.map((shot) => (
              <figure key={shot.name}>
                <ProjectImage image={shot} alt={shot.alt} sizes="(max-width: 1440px) 92vw, 1320px" />
                <figcaption>{shot.caption}</figcaption>
              </figure>
            ))}
          </div>

          {study.result && (
            <section className="case-purpose" aria-labelledby="result">
              <h2 id="result">Result</h2>
              <p>{study.result}</p>
            </section>
          )}
        </article>

        <nav className="case-next" aria-label="Next project">
          <a href={`/work/${next.id}`}>
            <span>Next project</span>
            <strong>{next.title}</strong>
          </a>
        </nav>

        <section className="case-contact" aria-labelledby="start">
          <h2 id="start">Need something like this?</h2>
          <div>
            <a className="btn-primary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Message on WhatsApp
              <NewTab />
            </a>
            <a className="case-link" href="/#contact">Other ways to reach me</a>
          </div>
        </section>
      </main>

      <footer className="case-footer">
        <p>© {new Date().getFullYear()} Muhammed Midlaj, MERN stack developer</p>
        <a href="/#projects">All projects</a>
      </footer>
    </>
  );
};

export default ProjectPage;
