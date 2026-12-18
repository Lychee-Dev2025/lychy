import { useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { testimonials } from "./testimonials-data";
import { Reveal } from "./UI";

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];
  const change = (delta: number) =>
    setIndex((n) => (n + delta + testimonials.length) % testimonials.length);
  return (
    <section
      id="testimonials"
      className="section testimonials-section"
      aria-labelledby="stories-heading"
    >
      <div className="container testimonials-layout">
        <div className="stories-heading">
          <p className="eyebrow">05 / Client stories</p>
          <h2 id="stories-heading">
            In their words<span className="accent">.</span>
          </h2>
        </div>
        <div className="testimonial-controls">
          <button
            className="icon-button"
            aria-label="Previous testimonial"
            onClick={() => change(-1)}
          >
            <ArrowLeft size={20} />
          </button>
          <span>
            0{index + 1} <span className="muted">/ 0{testimonials.length}</span>
          </span>
          <button
            className="icon-button"
            aria-label="Next testimonial"
            onClick={() => change(1)}
          >
            <ArrowRight size={20} />
          </button>
        </div>
        <Reveal className="testimonial">
          <div aria-live="polite" aria-atomic="true">
            <div
              className="stars"
              role="img"
              aria-label={`${current.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }, (_, star) => (
                <Star
                  key={star}
                  size={17}
                  fill={star < current.rating ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="quote-stack">
              {testimonials.map((item, i) => (
                <blockquote key={item.id} aria-hidden={index !== i}>
                  “{item.content}”
                </blockquote>
              ))}
            </div>
            <div key={current.id} className="author">
              <span aria-hidden="true">
                {current.name
                  .split(" ")
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <strong>{current.name}</strong>
                <p>
                  {current.role}, {current.company}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
