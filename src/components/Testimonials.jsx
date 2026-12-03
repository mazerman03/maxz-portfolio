import { testimonials } from "../constants";
import { QuoteIcon } from "./Icons";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const Testimonials = () => (
  <Section id="testimonials" label="testimonials" title="Kind words.">
    <ul className="mt-12 grid gap-4 md:grid-cols-3">
      {testimonials.map((item, index) => (
        <Reveal as="li" key={item.name} delay={index * 0.08} className="card flex p-6">
          <figure className="flex flex-1 flex-col">
            <QuoteIcon className="h-6 w-6 text-accent" />
            <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-white-100">
              {item.testimonial}
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className="h-10 w-10 rounded-full object-cover ring-1 ring-line-strong"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">{item.name}</p>
                <p className="text-xs text-muted">
                  {item.designation} at {item.company}
                </p>
              </div>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  </Section>
);

export default Testimonials;
