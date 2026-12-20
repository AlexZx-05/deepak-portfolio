import type { SiteContent } from "../lib/content";
import Link from "next/link";

const serviceRoutes = [
  "/services/web-development",
  "/services/mobile-app-development",
  "/services/ai-solutions"
] as const;

export default function ServicesSection({ services }: { services: SiteContent["services"] }) {
  const serviceCards = services.items.slice(0, 3);

  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-heading services-heading">
          <div>
            <p className="eyebrow">{services.eyebrow}</p>
            <h2>{services.title}</h2>
            <p className="services-intro">{services.intro}</p>
          </div>
          <a className="text-link" href={services.ctaHref || "#contact"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 18-8-7 18-3-7-8-3Z" /><path d="m11 14 5-5" /></svg>
            {services.ctaLabel} <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="svc-premium-grid">
          {serviceCards.map((service, index) => (
            <Link
              className={`svc-premium-card svc-premium-card--${index + 1}`}
              href={serviceRoutes[index]}
              aria-label={`View ${service.title} service details`}
              key={`${service.title}-${index}`}
            >
              <div className="svc-premium-meta">
                <span className="svc-premium-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="svc-premium-category">{["Web Development", "Mobile App Development", "AI-Powered Solutions"][index]}</span>
              </div>
              <ServiceVisual index={index} />
              <h3 className="svc-premium-title">{service.title}</h3>
              <p className="svc-premium-description">{service.description}</p>
              <ul className="svc-premium-offerings" aria-label={`${service.title} capabilities`}>
                {service.offerings.map((offering) => (
                  <li key={offering}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
                    <span>{offering}</span>
                  </li>
                ))}
              </ul>
              <div className="svc-premium-footer">
                <span className="svc-premium-link">Learn More <span aria-hidden="true">→</span></span>
                <span className="svc-premium-divider" aria-hidden="true"></span>
              </div>
            </Link>
          ))}
        </div>

        <div className="services-benefits" aria-label="Development benefits">
          <div className="service-benefit">
            <BenefitIcon name="bolt" />
            <div><strong>End-to-End Development</strong><span>From idea to deployment.</span></div>
          </div>
          <div className="service-benefit">
            <BenefitIcon name="layers" />
            <div><strong>Modern &amp; Scalable</strong><span>Built to grow with you.</span></div>
          </div>
          <div className="service-benefit">
            <BenefitIcon name="shield" />
            <div><strong>Reliable &amp; Secure</strong><span>Security and best practices.</span></div>
          </div>
          <div className="service-benefit">
            <BenefitIcon name="support" />
            <div><strong>Ongoing Support</strong><span>Post-launch help when you need it.</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServiceVisual({ index }: { index: number }) {
  const type = ["web", "mobile", "ai"][index] || "web";

  return (
    <div className={`svc-mockup svc-mockup--${type}`} aria-hidden="true">
      <span className="svc-mockup-glow" />
      <span className="svc-mockup-icon"><ServiceIcon index={index} /></span>
      {index === 1 ? <MobileMockup /> : index === 2 ? <AiMockup /> : <WebMockup />}
    </div>
  );
}

function ServiceIcon({ index }: { index: number }) {
  if (index === 1) {
    return <svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2" /><path d="M10 18.5h4" /></svg>;
  }
  if (index === 2) {
    return <svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 2v5M15 2v5M9 17v5M15 17v5M2 9h5M17 9h5M2 15h5M17 15h5" /><path d="M10 14V10l4 4v-4" /></svg>;
  }
  return <svg viewBox="0 0 24 24"><path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M14 4l-4 16" /></svg>;
}

function WebMockup() {
  return (
    <div className="svc-laptop">
      <div className="svc-laptop-screen">
        <div className="svc-laptop-ui">
          <div className="svc-ui-topbar"><b>northstar</b><span>Work&nbsp;&nbsp; Studio&nbsp;&nbsp; About</span><i>Start a project</i></div>
          <div className="svc-web-content">
            <div className="svc-web-copy"><small>DESIGN FOR WHAT'S NEXT</small><strong>Build Your<br />Business Online</strong><span>Thoughtful digital experiences made to move your business forward.</span><i>Explore services&nbsp; →</i></div>
            <div className="svc-web-art"><span>GROWTH<br />OVERVIEW</span><strong>+38%</strong><svg viewBox="0 0 120 60"><path d="M4 49 25 39 42 43 61 24 79 31 98 12 116 5" /></svg></div>
          </div>
          <div className="svc-web-dots"><i /><i /><i /><span>Designed for momentum</span></div>
        </div>
      </div>
      <div className="svc-laptop-base" />
    </div>
  );
}

function MobileMockup() {
  return (
    <div className="svc-phone-pair">
      <div className="svc-phone svc-phone--back">
        <div className="svc-phone-screen">
          <div className="svc-phone-status"><i /> 9:41 <span>•••</span></div>
          <div className="svc-phone-welcome"><small>GOOD MORNING</small><strong>Alex Morgan</strong></div>
          <div className="svc-phone-balance"><small>YOUR BALANCE</small><strong>$12,480<span>.50</span></strong><i>+ 8.4% this month</i></div>
          <div className="svc-phone-chart"><span /><span /><span /><span /><span /><span /><span /></div>
          <div className="svc-phone-tabs"><i /><i /><i /><i /></div>
        </div>
      </div>
      <div className="svc-phone svc-phone--front">
        <div className="svc-phone-screen">
          <div className="svc-phone-status"><i /> 9:41 <span>•••</span></div>
          <div className="svc-phone-welcome"><small>YOUR SPACE</small><strong>Today</strong></div>
          <div className="svc-phone-feature"><b>Focus time</b><span>Stay on track with your goals</span><i>Start session&nbsp; →</i></div>
          <div className="svc-phone-activity"><small>THIS WEEK</small><strong>You're on a roll.</strong><div><i /><i /><i /><i /><i /></div></div>
          <div className="svc-phone-tabs"><i /><i /><i /><i /></div>
        </div>
      </div>
    </div>
  );
}

function AiMockup() {
  return (
    <div className="svc-ai-dashboard">
      <aside className="svc-ai-sidebar"><b>✳</b><i /><i /><i /><i /><span /></aside>
      <div className="svc-ai-main">
        <div className="svc-ai-topbar"><span>Workspace / Overview</span><i>JD</i></div>
        <div className="svc-ai-heading"><small>MONDAY, OCTOBER 21</small><strong>Your AI workspace</strong></div>
        <div className="svc-ai-panels">
          <div className="svc-ai-assistant"><small><b>✦</b> AI ASSISTANT</small><strong>How can I help today?</strong><span>Ask anything about your workspace...</span><i>↑</i></div>
          <div className="svc-ai-chart"><small>WORKFLOW ACTIVITY</small><strong>+24.8%</strong><div><i /><i /><i /><i /><i /><i /><i /></div></div>
        </div>
        <div className="svc-ai-bottom"><span>Recent activity</span><i /><i /><i /></div>
      </div>
    </div>
  );
}

function BenefitIcon({ name }: { name: "bolt" | "layers" | "shield" | "support" }) {
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
  }
  if (name === "shield") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></svg>;
  }
  if (name === "support") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13" width="4" height="7" rx="2" /><rect x="17" y="13" width="4" height="7" rx="2" /><path d="M17 20c-1 2-4 2-6 2" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4.5 13H11l-1 9 9-12h-6l0-8Z" /></svg>;
}
