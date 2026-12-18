import { ProjectButton, Reveal } from "./UI";
export default function CTA({ onOpenContact }: { onOpenContact: () => void }) {
  return (
    <section id="contact" className="container cta-section">
      <div className="cta-sky" aria-hidden="true">
        <div className="cta-horizon" />
      </div>
      <Reveal className="cta-message">
        <p className="eyebrow">Get in touch</p>
        <h2>
          Have a project
          <br />
          in mind<span className="accent">?</span>
        </h2>
        <ProjectButton onClick={onOpenContact}>
          Let’s build it together
        </ProjectButton>
      </Reveal>
    </section>
  );
}
