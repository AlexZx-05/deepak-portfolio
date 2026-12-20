import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "./Navbar";
import type { SiteContent, SocialContent } from "../lib/content";
import type { ServiceDetail, ServiceOfferIcon } from "../lib/serviceDetails";

type Props = {
  service: ServiceDetail;
  navigation: SiteContent["navigation"];
  sections: SiteContent["sections"];
  socials: SocialContent;
};

export default function ServiceDetailPage({ service, navigation, sections, socials }: Props) {
  return (
    <>
      <Navbar navigation={navigation} sections={sections} socials={socials} />
      <main className="service-detail-page">
        <section className="service-detail-hero">
          <div className="service-detail-container">
            <nav className="service-detail-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/#home">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/#services">Services</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{service.title}</span>
            </nav>
            <div className="service-detail-hero-grid">
              <div className="service-detail-copy">
                <p className="service-detail-eyebrow"><span />{service.category}</p>
                <h1>{service.title}</h1>
                <p className="service-detail-lead">{service.description}</p>
                <div className="service-detail-actions">
                  <Link className="service-detail-button service-detail-button--primary" href="/#contact">
                    Get a Quote <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="service-detail-button service-detail-button--secondary" href="/#portfolio">
                    View Projects
                  </Link>
                </div>
              </div>
              <ServiceDetailVisual type={service.visual} />
            </div>
          </div>
        </section>

        <section className="service-detail-offers" id="service-offerings" aria-labelledby="service-offers-title">
          <div className="service-detail-container">
            <div className="service-detail-section-heading">
              <p className="service-detail-eyebrow"><span />WHAT I OFFER</p>
              <h2 id="service-offers-title">{service.offersHeading}</h2>
            </div>
            <div className="service-detail-offer-grid">
              {service.offers.map((offer, index) => (
                <article className="service-detail-offer" key={offer.title}>
                  <div className="service-detail-offer-top">
                    <span className="service-detail-offer-icon"><OfferIcon name={offer.icon} /></span>
                    <span className="service-detail-offer-number">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <h3>{offer.title}</h3>
                  <p>{offer.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="service-detail-process" id="service-process" aria-labelledby="service-process-title">
          <div className="service-detail-container">
            <div className="service-detail-section-heading">
              <p className="service-detail-eyebrow"><span />HOW I WORK</p>
              <h2 id="service-process-title">A Simple &amp; Proven Process</h2>
            </div>
            <ol className="service-detail-steps">
              {service.process.map((step, index) => (
                <li className="service-detail-step" key={step.title}>
                  <span className="service-detail-step-number">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="service-detail-cta" aria-labelledby="service-cta-title">
          <div className="service-detail-container">
            <div className="service-detail-cta-panel">
              <div>
                <p className="service-detail-eyebrow"><span />LET'S BUILD SOMETHING</p>
                <h2 id="service-cta-title">{service.ctaHeading}</h2>
                <p>{service.ctaDescription}</p>
              </div>
              <Link className="service-detail-button service-detail-button--primary" href="/#contact">
                Get in Touch <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function OfferIcon({ name }: { name: ServiceOfferIcon }) {
  const paths: Record<ServiceOfferIcon, ReactNode> = {
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    code: <><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></>,
    layout: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 9v11" /></>,
    phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M10 18.5h4" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    spark: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    plug: <><path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0V8ZM12 16v5" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.8-.9L4 20l1.2-3.4A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5M8 11h5M10.5 8.5v5" /></>,
    workflow: <><rect x="3" y="4" width="6" height="6" rx="1" /><rect x="15" y="14" width="6" height="6" rx="1" /><path d="M9 7h3a3 3 0 0 1 3 3v4M12 14l3 3 3-3" /></>,
    link: <><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7" /><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7" /></>
  };

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function ServiceDetailVisual({ type }: { type: ServiceDetail["visual"] }) {
  return (
    <div className={`service-detail-visual service-detail-visual--${type}`} aria-hidden="true">
      {type === "website" ? <WebsiteShowcase /> : null}
      {type === "mobile" ? <MobileShowcase /> : null}
      {type === "ai" ? <AiShowcase /> : null}
    </div>
  );
}

function WebsiteShowcase() {
  return (
    <div className="sd-website-scene">
      <div className="sd-laptop">
        <div className="sd-laptop-screen">
          <div className="sd-site-nav"><strong>BUSINESS WEBSITE</strong><span>Services&nbsp;&nbsp;&nbsp; About&nbsp;&nbsp;&nbsp; Contact</span><i>Get in touch</i></div>
          <div className="sd-site-hero">
            <div className="sd-site-copy">
              <small>DESIGN FOR EVERYDAY LIVING</small>
              <strong>Room to<br />feel at home.</strong>
              <span>Thoughtful spaces, made around the way you live.</span>
              <i>Explore the collection&nbsp; →</i>
            </div>
            <div className="sd-architecture" />
          </div>
        </div>
        <div className="sd-laptop-base" />
      </div>
      <span className="sd-visual-caption">Illustrative business website in a laptop mockup</span>
    </div>
  );
}

function MobileShowcase() {
  return (
    <div className="sd-mobile-scene">
      <div className="sd-phone sd-phone--rear">
        <div className="sd-phone-screen">
          <div className="sd-phone-status"><span>9:41</span><i /></div>
          <small>YOUR WEEK</small>
          <strong>Good morning,<br />there.</strong>
          <div className="sd-phone-ring"><span>Today</span><small>daily plan</small></div>
          <div className="sd-phone-bars"><i /><i /><i /><i /><i /><i /></div>
          <div className="sd-phone-nav"><i /><i /><i /><i /></div>
        </div>
      </div>
      <div className="sd-phone sd-phone--front">
        <div className="sd-phone-screen">
          <div className="sd-phone-status"><span>9:41</span><i /></div>
          <small>TODAY'S PLAN</small>
          <strong>Your day,<br />in balance.</strong>
          <div className="sd-phone-card"><i>08:30</i><b>Morning walk</b><span>25 min · Outdoors</span></div>
          <div className="sd-phone-card"><i>10:00</i><b>Focus session</b><span>Deep work · 60 min</span></div>
          <div className="sd-phone-nav"><i /><i /><i /><i /></div>
        </div>
      </div>
      <span className="sd-visual-caption">A mobile experience concept for daily routines</span>
    </div>
  );
}

function AiShowcase() {
  return (
    <div className="sd-ai-scene">
      <div className="sd-ai-window">
        <aside className="sd-ai-sidebar"><b>✳</b><i /><i /><i /><i /></aside>
        <div className="sd-ai-content">
          <div className="sd-ai-top"><span>Workspace / Knowledge</span><i>DS</i></div>
          <div className="sd-ai-heading"><small>YOUR KNOWLEDGE BASE</small><strong>Good afternoon.</strong><span>Ask a question or explore your documents.</span></div>
          <div className="sd-ai-search"><span>✦</span> How does onboarding work? <i>↑</i></div>
          <div className="sd-ai-response">
            <small><span>✦</span> EXAMPLE RESPONSE</small>
            <p>Onboarding is organized into three steps, starting with workspace setup.</p>
            <div><i>TEAM HANDBOOK</i><i>ONBOARDING GUIDE</i></div>
          </div>
          <div className="sd-ai-metrics"><span><small>CONTENT</small><b>Source library</b></span><span><small>EXPERIENCE</small><b>AI assistant</b></span><span className="sd-ai-graph"><i /><i /><i /><i /><i /><i /><i /></span></div>
        </div>
      </div>
      <span className="sd-visual-caption">Knowledge assistant and workflow dashboard concept</span>
    </div>
  );
}
