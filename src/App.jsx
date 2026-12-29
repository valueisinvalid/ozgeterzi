import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { ArrowUp } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ArrowCounterClockwise } from "@phosphor-icons/react/dist/csr/ArrowCounterClockwise";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { attachReveal } from "./reveal.js";
import { CoverTitle } from "./CoverTitle.jsx";
import employed from "../assets/employed.png";
import cyclist from "../assets/cyclist.webp";
import glassware from "../assets/glassware.webp";
import wildflowers from "../assets/wildflowers.webp";
import clouds from "../assets/clouds.webp";
import cabin from "../assets/cabin.webp";
import branches from "../assets/branches.webp";
import keys from "../assets/keys.webp";
import rain from "../assets/rain-in-agva.webp";
import portrait from "../assets/portrait.webp";
import ornament from "../assets/ornament.svg";

const behance = "https://www.behance.net/valueisinvalid";
const linkedin = "https://www.linkedin.com/in/mozgeterzi/";
const email = "terzimelikeozge@gmail.com";
const revealPhotos = [glassware, rain, wildflowers, branches, clouds, cabin];
const trailMode = new URLSearchParams(location.search).get("trail");

function Cover() {
  const cover = useRef(null);
  const controls = useRef(null);
  useEffect(() => {
    const reveal = attachReveal(cover.current, revealPhotos, trailMode);
    controls.current = reveal;
    return reveal.destroy;
  }, []);

  return (
    <div id="top" className={trailMode === "original" ? "cover original" : "cover"} ref={cover}>
      <img className="cover-photo" alt="" src={cyclist} fetchPriority="high" />
      <canvas aria-hidden="true" />
      <header>
        <a href="#top" className="signature">Melike Özge Terzi</a>
        <nav aria-label="Sections">
          <a href="#about">about</a>
          <a href="#work">what do i work on</a>
          <a href="#contact">contact</a>
        </nav>
      </header>
      <h1><CoverTitle /></h1>
      <button className="reset" aria-label="Reset image" title="Reset image"
        onClick={() => controls.current.reset()}>
        <ArrowCounterClockwise aria-hidden="true" size={26} />
      </button>
    </div>
  );
}

function External({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer">{children} <ArrowUpRight aria-hidden="true" /></a>;
}

export function Portrait() {
  const container = useRef(null);
  const trigger = useRef(null);
  const [placement, setPlacement] = useState(null);

  function show() {
    const { top, bottom } = trigger.current.getBoundingClientRect();
    setPlacement(top < 170 && window.innerHeight - bottom > top ? "below" : "above");
  }

  function close() {
    if (container.current.contains(document.activeElement)) {
      trigger.current.focus({ preventScroll: true });
    }
    setPlacement(null);
  }

  useEffect(() => {
    if (!placement) return;
    function dismiss(event) {
      if (event.key === "Escape") close();
      if (event.type === "pointerdown" && !container.current.contains(event.target)) setPlacement(null);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [placement]);

  return (
    <span className="portrait" ref={container}
      onPointerEnter={event => { if (event.pointerType === "mouse") show(); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") close(); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPlacement(null); }}>
      <button type="button" ref={trigger} className="portrait-trigger"
        aria-expanded={!!placement} aria-controls="portrait-window"
        onClick={placement ? close : show}>me included.</button>
      <span id="portrait-window" hidden={!placement} data-side={placement}>
        <span className="mac-window">
          <span className="mac-bar">
            <button type="button" aria-label="Close portrait" onClick={close}>
              <X size={10} weight="bold" aria-hidden="true" />
            </button>
            <span aria-hidden="true">me</span>
          </span>
          <span className="mac-photo">
            <img src={portrait} alt="Portrait of Melike Özge Terzi" width="384" height="388" />
          </span>
        </span>
      </span>
    </span>
  );
}

export const workPattern = "12121";

export function WorkNote({ pattern = workPattern }) {
  return (
    <p className="work-note">
      all still in the works, <Portrait />
      <span className="ornament" aria-hidden="true">
        {pattern === workPattern ? <img src={ornament} alt="" /> : pattern}
      </span>
    </p>
  );
}

export function App() {
  return (
    <main>
      <Cover />
      <section id="about">
        <h2>about</h2>
        <figure>
          <figcaption>I Love Tools for the New World</figcaption>
          <img src={keys} loading="lazy" alt="Two glass jars filled with Ctrl, Command and Z keys"
            width="1907" height="1814" />
        </figure>
        <p>I’m Melike Özge Terzi. I study software engineering at Işık University and lead the AI team at ThiaLabs. I also took all the photos in the <a href="#top">cursor trail</a>.</p>
      </section>
      <section id="work">
        <h2>what do i work on</h2>
        <div className="work-copy">
          <p>I worked on anomaly detection using machine vibration data.</p>
          <p>I’ve also built recommendation systems that learn from how people shop and suggest products they might like.</p>
          <p>How do you protect people’s privacy without making fraud harder to spot? I’ve proposed a study using synthetic bank transactions to find out.</p>
        </div>
        <WorkNote />
      </section>
      <footer id="contact">
        <span className="employment-pin">
          <img src={employed} alt="I Love Being Employed" loading="lazy" />
        </span>
        <h2>contact</h2>
        <a className="email" href={'mailto:' + email}>{email}</a>
        <div>
          <External href={behance}>Behance</External>
          <External href={linkedin}>LinkedIn</External>
          <a href="#top">back to top <ArrowUp aria-hidden="true" /></a>
        </div>
      </footer>
    </main>
  );
}
