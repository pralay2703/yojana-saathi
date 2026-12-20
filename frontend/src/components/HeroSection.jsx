function HeroSection({ t, onStartChat, onStartForm, onViewSample }) {
  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-card">
          <span className="hero-badge">{t.hero.badge}</span>
          <h1 id="hero-heading" className="hero-title">
            {t.hero.title}
          </h1>
          <p className="hero-subtitle">{t.hero.subtitle}</p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-saffron btn-lg"
              onClick={onStartChat}
            >
              {t.hero.primaryCta}
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="btn btn-outline-blue btn-lg"
              onClick={onStartForm}
            >
              {t.hero.formCta}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-lg"
              onClick={onViewSample}
            >
              {t.hero.secondaryCta}
            </button>
          </div>

          <div className="steps-grid" role="list">
            {t.hero.highlights.map((item) => (
              <div key={item.step} className="step-card" role="listitem">
                <span className="step-number" aria-hidden="true">
                  {item.step}
                </span>
                <div className="step-body">
                  <h2 className="step-title">{item.title}</h2>
                  <p className="step-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
