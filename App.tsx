import { lazy, Suspense, useState } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import Intro from "./components/Intro";
import { Preferences } from "./components/preferences";
import type { Project } from "./types";
import { MessageCircle, Sparkles } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Services from "./components/Services";
import Process from "./components/Process";
import Projects from "./components/Projects";
import About from "./components/About";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
const Contact = lazy(() => import("./components/LychyContactFormModal"));
const AiChat = lazy(() => import("./components/AiChat"));
export default function App() {
  const [contact, setContact] = useState<string | null>(null);
  const [chat, setChat] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const openContact = (service = "General Inquiry") => setContact(service);

  return (
    <Preferences>
      <LazyMotion features={domAnimation} strict>
        <Intro />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar onOpenContact={openContact} onProject={setSelected} />
        <main id="main">
          <Hero onOpenContact={openContact} />
          <Projects selected={selected} setSelected={setSelected} />
          <Services onOpenContact={openContact} />
          <Process />
          <About />
          <Testimonials />
          <CTA onOpenContact={openContact} />
        </main>
        <Footer onOpenContact={openContact} />
        <button
          className="chat-launcher"
          aria-label="Open Lychy AI chat"
          onClick={() => setChat(true)}
        >
          <MessageCircle size={25} />
          <Sparkles size={14} className="chat-spark" />
        </button>
        <Suspense
          fallback={
            <div className="loading-toast" role="status">
              Opening…
            </div>
          }
        >
          {contact !== null && (
            <Contact subject={contact} onClose={() => setContact(null)} />
          )}
          {chat !== null && (
            <AiChat
              open={chat}
              onClose={() => setChat(false)}
              onContact={() => {
                setChat(false);
                openContact();
              }}
            />
          )}
        </Suspense>
      </LazyMotion>
    </Preferences>
  );
}
