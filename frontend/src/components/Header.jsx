import { LANGUAGES } from '../i18n/translations'

function Header({
  t,
  language,
  onLanguageChange,
  activeView,
  hasLiveResults,
  onNavigate,
}) {
  return (
    <header className="site-header">
      <div className="saffron-strip" aria-hidden="true" />
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate('chat')}
          aria-label={t.brandName}
        >
          <span className="brand-emblem" aria-hidden="true">
            YS
          </span>
          <span className="brand-copy">
            <span className="brand-title">{t.brandName}</span>
            <span className="brand-subtitle">{t.brandTagline}</span>
          </span>
        </button>

        <div className="header-controls">
          <nav className="primary-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-link ${activeView === 'chat' ? 'is-active' : ''}`}
              onClick={() => onNavigate('chat')}
            >
              {t.nav.chatAssistant}
            </button>
            <button
              type="button"
              className={`nav-link ${activeView === 'form' ? 'is-active' : ''}`}
              onClick={() => onNavigate('form')}
            >
              {t.nav.manualForm}
            </button>
            {hasLiveResults && (
              <button
                type="button"
                className={`nav-link ${activeView === 'results' ? 'is-active' : ''}`}
                onClick={() => onNavigate('results')}
              >
                {t.nav.liveResults}
              </button>
            )}
            <button
              type="button"
              className={`nav-link ${activeView === 'sample' ? 'is-active' : ''}`}
              onClick={() => onNavigate('sample')}
            >
              {t.nav.samplePreview}
            </button>
            <button
              type="button"
              className={`nav-link ${activeView === 'home' ? 'is-active' : ''}`}
              onClick={() => onNavigate('home')}
            >
              {t.nav.about}
            </button>
          </nav>

          <div
            className="lang-switcher"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            {LANGUAGES.map((lang) => {
              const isSelected = language === lang.code
              return (
                <button
                  key={lang.code}
                  type="button"
                  lang={lang.code}
                  className={`lang-btn ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onLanguageChange(lang.code)}
                >
                  {lang.nativeLabel}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
