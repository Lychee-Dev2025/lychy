import { ArrowUpRight, ArrowUp } from "lucide-react";
import Logo from "./Logo";

const networks = [
  ["Behance", "https://www.behance.net/lychy"],
  ["GitHub", "https://github.com/Lychee-Dev2025"],
  ["LinkedIn", "https://www.linkedin.com/company/lychy-inc/"],
  ["Instagram", "https://www.instagram.com/lychy_dev?igsh=eGt1MWc1NmRicjFh"],
];
export default function Footer({
  onOpenContact,
}: {
  onOpenContact: () => void;
}) {
  return (
    <footer className="container footer">
      <div className="footer-top">
        <div className="footer-brand">
          <a href="#home" aria-label="Lychy home">
            <Logo />
          </a>
          <p>
            Custom software, from concept to cloud.
            <br />
            Thoughtfully designed. Beautifully engineered.
          </p>
          <span>Available for new projects</span>
        </div>
        <nav aria-label="Footer navigation">
          <span className="eyebrow">Explore</span>
          <a href="#services">Services</a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              onOpenContact();
            }}
          >
            Start a Project
          </a>
        </nav>
        <div className="footer-social">
          <span className="eyebrow">Connect</span>
          {networks.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">
              {name}
              <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
        <div className="footer-contact">
          <span className="eyebrow">Say hello</span>
          <a href="mailto:hello@lychy.dev">
            hello@lychy.dev <ArrowUpRight size={17} />
          </a>
          <p>
            Islamabad, Pakistan
            <br />
            Working worldwide.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Lychy. All rights reserved.</span>
        <span>Designed & built by Lychy.</span>
        <a href="#home">
          Back to top <ArrowUp size={15} />
        </a>
      </div>
    </footer>
  );
}
