function LegalLayout({ title, updated, onBack, otherLabel, onOpenOther, children }) {
  return (
    <div className="legal-shell">
      <header className="legal-header">
        <a
          href="#/"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault()
            onBack()
          }}
        >
          <span className="brand-mark">Fair<span className="brand-accent">Fare</span></span>
        </a>
        <div className="legal-header-actions">
          <button type="button" className="btn-secondary" onClick={onOpenOther}>
            {otherLabel}
          </button>
          <button type="button" className="btn-primary" onClick={onBack}>
            Back to App
          </button>
        </div>
      </header>

      <main className="legal-main">
        <article className="legal-card">
          <p className="legal-meta">Last updated: {updated}</p>
          <h1 className="legal-title">{title}</h1>
          <div className="legal-content">{children}</div>
        </article>
      </main>
    </div>
  )
}

export function PrivacyPolicy({ onBack, onOpenTerms }) {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 3, 2026"
      onBack={onBack}
      otherLabel="Terms & Conditions"
      onOpenOther={onOpenTerms}
    >
      <p>
        FairFare collects only the information needed to provide account access, route lookups,
        fare comparisons, and search history.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> Your email address, display username, and a salted
          bcrypt hash of your password. Plaintext passwords are never stored.
        </li>
        <li>
          <strong>Verification codes:</strong> Temporary one-time codes (OTPs) generated during
          signup and password resets, along with expiration timestamps.
        </li>
        <li>
          <strong>Search history:</strong> Pickup and drop location queries you submit while
          signed in, used to display your search history, recent location suggestions, and default
          map center.
        </li>
      </ul>

      <h2>2. How Your Data Is Used</h2>
      <ul>
        <li>To authenticate your account using JSON Web Tokens (JWT) stored in browser local storage.</li>
        <li>To send signup verification and password reset codes to your email address.</li>
        <li>To geocode addresses, compute driving routes, and estimate ride fares.</li>
      </ul>

      <h2>3. Third-Party Services</h2>
      <p>To operate the app, limited request data is sent to the following services:</p>
      <ul>
        <li><strong>Supabase (PostgreSQL):</strong> Stores account records, OTPs, and search history.</li>
        <li><strong>OpenStreetMap (Nominatim &amp; OSRM):</strong> Receives pickup and drop queries to look up coordinates and driving routes.</li>
        <li><strong>Groq API:</strong> Receives the generated fare options and your stated ride preference text when you request a recommendation.</li>
        <li><strong>SMTP Email Provider:</strong> Delivers signup and password reset verification codes.</li>
      </ul>

      <h2>4. Data Retention and Security</h2>
      <p>
        Your session token remains in your browser until you log out or it expires (7 days). You
        can clear your browser storage or stop using the service at any time.
      </p>

      <h2>5. Contact</h2>
      <p>
        If you have questions about this Privacy Policy or want your account data removed, please
        contact the site administrator at navajyoth03035@gmail.com.
      </p>
    </LegalLayout>
  )
}

export function TermsAndConditions({ onBack, onOpenPrivacy }) {
  return (
    <LegalLayout
      title="Terms & Conditions"
      updated="December 3, 2026"
      onBack={onBack}
      otherLabel="Privacy Policy"
      onOpenOther={onOpenPrivacy}
    >
      <p>
        By creating an account or using FairFare, you agree to the following terms.
      </p>

      <h2>1. Purpose of Service</h2>
      <p>
        FairFare is an independent ride-fare comparison tool. Distance and route geometry are
        calculated using OpenStreetMap and OSRM data, while fare amounts and arrival estimates
        shown for Uber, Ola, and Rapido are simulated approximations for comparison only.
      </p>

      <h2>2. No Affiliation or Fare Guarantee</h2>
      <p>
        FairFare is not affiliated with, endorsed by, or connected to Uber, Ola, Rapido, or any
        other ride-hailing provider. Actual prices, availability, and travel times in third-party
        apps may differ due to surge pricing, traffic, and provider policies.
      </p>

      <h2>3. User Accounts</h2>
      <ul>
        <li>You must provide a valid email address that you own when registering.</li>
        <li>You are responsible for keeping your password and account credentials secure.</li>
        <li>Do not attempt to abuse, scrape, or overload the routing, email, or recommendation endpoints.</li>
      </ul>

      <h2>4. Assistant Recommendations</h2>
      <p>
        Recommendations generated by the preference assistant are informational suggestions based
        on the simulated fare options displayed on screen. Always confirm ride details inside the
        chosen provider&apos;s app before booking.
      </p>

      <h2>5. Availability and Liability</h2>
      <p>
        FairFare is provided on an &quot;as is&quot; and &quot;as available&quot; basis without
        warranties of any kind. External routing, geocoding, or recommendation services may
        occasionally experience downtime or delays.
      </p>

      <h2>6. Changes to These Terms</h2>
      <p>
        These terms may be updated from time to time. Continued use of FairFare after updates are
        posted constitutes acceptance of the revised terms.
      </p>
    </LegalLayout>
  )
}
