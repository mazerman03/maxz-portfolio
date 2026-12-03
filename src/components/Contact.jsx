import { lazy, Suspense, useState } from "react";
import emailjs from "@emailjs/browser";

import { profile, socials } from "../constants";
import useInView from "../hooks/useInView";
import { AlertIcon, ArrowUpRightIcon, CheckIcon, SendIcon } from "./Icons";
import { icons } from "./iconMap";
import ErrorBoundary from "./ui/ErrorBoundary";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const MathCanvas = lazy(() => import("./canvas/MathCanvas"));

const EMAILJS = {
  serviceId: "service_9ujzrf4",
  templateId: "template_24ghd19",
  publicKey: "4-KmdQZ5myJM6mPQV",
};

const emptyForm = { name: "", email: "", message: "" };

const validate = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required.";
  if (!form.email.trim()) errors.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Enter a valid email.";
  if (!form.message.trim()) errors.message = "Message is required.";
  return errors;
};

const Field = ({ id, label, error, multiline = false, ...props }) => {
  const Tag = multiline ? "textarea" : "input";
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-white">
        {label}
      </label>
      <Tag
        id={id}
        className={`field ${multiline ? "min-h-[150px] resize-y" : ""} ${error ? "border-red-500/70" : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error ? (
        <p id={errorId} className="mt-2 text-sm text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
};

const Contact = () => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  // Only mount the second 3D scene when the visitor gets close to this section.
  const [sceneRef, sceneNear] = useInView({ rootMargin: "400px 0px", once: true });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    if (status !== "sending") setStatus("idle");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus("sending");
    try {
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          from_name: form.name.trim(),
          to_name: profile.firstName,
          from_email: form.email.trim(),
          to_email: profile.email,
          message: form.message.trim(),
        },
        { publicKey: EMAILJS.publicKey },
      );
      setStatus("success");
      setForm(emptyForm);
      setErrors({});
    } catch {
      setStatus("error");
    }
  };

  return (
    <Section
      id="contact"
      label="contact"
      title="Your move."
      lead="Have an opportunity, a question, or just want to talk shop? Send me a message and I'll get back to you as soon as I can."
    >
      <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal className="card min-w-0 p-6 sm:p-8">
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
            <Field
              id="contact-name"
              name="name"
              type="text"
              label="Name"
              autoComplete="name"
              placeholder="What's your name?"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
            />
            <Field
              id="contact-email"
              name="email"
              type="email"
              label="Email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />
            <Field
              id="contact-message"
              name="message"
              label="Message"
              multiline
              rows={6}
              placeholder="What do you want to talk about?"
              value={form.message}
              onChange={handleChange}
              error={errors.message}
            />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <button
                type="submit"
                className="btn-primary w-full shrink-0 whitespace-nowrap sm:w-fit"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Sending…" : "Send message"}
                <SendIcon className="h-4 w-4" />
              </button>
              <p role="status" aria-live="polite" className="text-sm">
                {status === "success" ? (
                  <span className="inline-flex items-center gap-2 text-accent-bright">
                    <CheckIcon className="h-4 w-4" />
                    Thanks! I&apos;ll get back to you soon.
                  </span>
                ) : null}
                {status === "error" ? (
                  <span className="inline-flex items-center gap-2 text-red-400">
                    <AlertIcon className="h-4 w-4 shrink-0" />
                    <span>
                      Something went wrong. Please{" "}
                      <a href={`mailto:${profile.email}`} className="underline underline-offset-2 hover:text-red-300">
                        email me directly
                      </a>
                      .
                    </span>
                  </span>
                ) : null}
              </p>
            </div>
          </form>
        </Reveal>

        <div className="flex min-w-0 flex-col gap-6">
          <div ref={sceneRef} className="relative h-[320px] min-w-0 sm:h-[380px] lg:h-auto lg:min-h-[420px] lg:flex-1">
            {sceneNear ? (
              <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <MathCanvas scene="attractor" />
                </Suspense>
              </ErrorBoundary>
            ) : null}
          </div>

          <Reveal delay={0.08} className="card p-6">
            <h3 className="font-mono text-sm text-muted">{"// reach me directly"}</h3>
            <ul className="mt-4 space-y-1">
              {socials.map((social) => {
                const Icon = icons[social.icon];
                const external = social.href.startsWith("http");
                return (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-elevated"
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      <Icon className="h-[18px] w-[18px] text-accent" />
                      <span className="text-sm text-white">{social.name}</span>
                      <span className="ml-auto min-w-0 truncate font-mono text-xs text-muted group-hover:text-secondary">
                        {social.handle}
                      </span>
                      <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent-bright" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </Section>
  );
};

export default Contact;
