import { useState, useEffect } from 'react'
import './App.css'
import Auth from './Auth'
import Map from './Map'
import { PrivacyPolicy, TermsAndConditions } from './LegalPages'

function getLegalPageFromHash() {
  const hash = window.location.hash
  if (hash === '#/privacy' || hash === '#privacy') return 'privacy'
  if (hash === '#/terms' || hash === '#terms') return 'terms'
  return null
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [userEmail, setUserEmail] = useState(localStorage.getItem('email'))
  const [username, setUsername] = useState(localStorage.getItem('username') || localStorage.getItem('email'))
  const [legalPage, setLegalPage] = useState(getLegalPageFromHash)

  const [pickup, setPickup] = useState('')
  const [drop, setDrop] = useState('')
  const [mode, setMode] = useState('')
  const [searchedMode, setSearchedMode] = useState('')
  const [fares, setFares] = useState(null)
  const [fareCache, setFareCache] = useState({})
  const [recommendations, setRecommendations] = useState(null)
  const [preference, setPreference] = useState('')
  const [aiService, setAiService] = useState('')
  const [aiRecommendation, setAiRecommendation] = useState('')
  const [loadingAi, setLoadingAi] = useState(false)
  const [recentPickups, setRecentPickups] = useState([])
  const [recentDrops, setRecentDrops] = useState([])

  const [routeGeometry, setRouteGeometry] = useState(null)

  const [showSidebar, setShowSidebar] = useState(false)
  const [currentView, setCurrentView] = useState('home')
  const [searchHistory, setSearchHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const [editingUsername, setEditingUsername] = useState(false)
  const [usernameDraft, setUsernameDraft] = useState('')
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const modeLabels = {
    bike: 'Bike',
    auto: 'Auto',
    cab_economy: 'Cab (Economy)',
    cab_premium: 'Cab (Premium)'
  }

  useEffect(() => {
    const onHashChange = () => {
      setLegalPage(getLegalPageFromHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const openPrivacy = () => {
    window.location.hash = '#/privacy'
    setLegalPage('privacy')
    setShowSidebar(false)
  }

  const openTerms = () => {
    window.location.hash = '#/terms'
    setLegalPage('terms')
    setShowSidebar(false)
  }

  const closeLegal = () => {
    window.location.hash = ''
    setLegalPage(null)
  }

  const handleLoginSuccess = (newToken, email, uname) => {
    setToken(newToken)
    setUserEmail(email)
    setUsername(uname || email)
    localStorage.setItem('username', uname || email)
  }

  const performLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('email')
    localStorage.removeItem('username')
    setToken(null)
    setUserEmail(null)
    setUsername(null)
    setFares(null)
    setRecommendations(null)
    setPickup('')
    setDrop('')
    setMode('')
    setPreference('')
    setAiRecommendation('')
    setAiService('')
    setShowSidebar(false)
    setCurrentView('home')
    setShowLogoutConfirm(false)
  }

  const fetchRecentLocations = () => {
    fetch(`${import.meta.env.VITE_API_URL}/api/recent-locations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setRecentPickups(data.recent_pickups || [])
        setRecentDrops(data.recent_drops || [])
      })
  }

  useEffect(() => {
    if (token) {
      fetchRecentLocations()
    }
  }, [token])

  const performSearch = async (selectedMode, logHistory = false) => {
    if (fareCache[selectedMode]) {
      setFares(fareCache[selectedMode].fares)
      setRecommendations(fareCache[selectedMode].recommendations)
      setSearchedMode(selectedMode)
      setAiRecommendation('')
      setAiService('')
      return
    }

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/search-fares`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ pickup, drop, mode: selectedMode, log_history: logHistory })
    })

    if (response.status === 401) {
      performLogout()
      return
    }

    const data = await response.json()

    if (!response.ok) {
      alert(data.error || 'Something went wrong')
      return
    }

    setFares(data.fares)
    setRecommendations(data.recommendations)
    setSearchedMode(selectedMode)
    setRouteGeometry(data.route_geometry)
    setAiRecommendation('')
    setAiService('')

    setFareCache(prev => ({
      ...prev,
      [selectedMode]: { fares: data.fares, recommendations: data.recommendations }
    }))

    fetchRecentLocations()
  }

  const handleSearch = () => {
    if (!mode) {
      alert('Please select a mode of transport')
      return
    }
    setFareCache({})
    setRouteGeometry(null)
    performSearch(mode, true)
  }

  const handleAskAi = async () => {
    setLoadingAi(true)
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/recommend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ fares, preference })
    })
    const data = await response.json()
    setAiService(data.service)
    setAiRecommendation(data.recommendation)
    setLoadingAi(false)
  }

  const openSearchHistory = () => {
    setLoadingHistory(true)
    setCurrentView('history')
    setShowSidebar(false)

    fetch(`${import.meta.env.VITE_API_URL}/api/search-history`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setSearchHistory(data)
        setLoadingHistory(false)
      })
  }

  const goHome = () => {
    setCurrentView('home')
    setShowSidebar(false)
  }

  const startEditingUsername = () => {
    setUsernameDraft(username)
    setEditingUsername(true)
  }

  const saveUsername = async () => {
    if (!usernameDraft.trim()) {
      setEditingUsername(false)
      return
    }

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/update-username`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ username: usernameDraft })
    })
    const data = await response.json()

    if (response.ok) {
      setUsername(data.username)
      localStorage.setItem('username', data.username)
    }
    setEditingUsername(false)
  }

  if (legalPage === 'privacy') {
    return <PrivacyPolicy onBack={closeLegal} onOpenTerms={openTerms} />
  }

  if (legalPage === 'terms') {
    return <TermsAndConditions onBack={closeLegal} onOpenPrivacy={openPrivacy} />
  }

  if (!token) {
    return (
      <Auth
        onLoginSuccess={handleLoginSuccess}
        onOpenPrivacy={openPrivacy}
        onOpenTerms={openTerms}
      />
    )
  }

  return (
    <div className="App">
      <header className="app-header">
        <a
          href="#/"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault()
            goHome()
          }}
        >
          <span className="brand-mark">
            Fair<span className="brand-accent">Fare</span>
          </span>
        </a>
        <button
          type="button"
          className="profile-trigger"
          aria-label="Open account menu"
          onClick={() => setShowSidebar(!showSidebar)}
        >
          <img src="/profile-icon.png" alt="Profile" />
        </button>
      </header>

      <aside className={`app-sidebar ${showSidebar ? 'open' : ''}`}>
        <div className="sidebar-profile">
          {editingUsername ? (
            <div>
              <input
                type="text"
                value={usernameDraft}
                onChange={(e) => setUsernameDraft(e.target.value)}
                style={{ marginBottom: '8px', padding: '8px 10px' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={saveUsername} style={{ flex: 1, padding: '7px 10px' }}>
                  Save
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingUsername(false)}
                  style={{ flex: 1, padding: '7px 10px' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="sidebar-username-row">
              <span className="sidebar-username">{username}</span>
              <button
                type="button"
                className="icon-edit-btn"
                aria-label="Edit username"
                onClick={startEditingUsername}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>
            </div>
          )}
          <p className="sidebar-email">{userEmail}</p>
        </div>

        <div onClick={goHome} className="sidebar-nav-item">
          Home
        </div>
        <div onClick={openSearchHistory} className="sidebar-nav-item">
          Search History
        </div>
        <div onClick={openPrivacy} className="sidebar-nav-item">
          Privacy Policy
        </div>
        <div onClick={openTerms} className="sidebar-nav-item">
          Terms &amp; Conditions
        </div>
        <div
          onClick={() => setShowLogoutConfirm(true)}
          className="sidebar-logout"
        >
          Logout
        </div>
      </aside>

      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          className="sidebar-backdrop"
        />
      )}

      {showLogoutConfirm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <p style={{ margin: 0, color: '#F8FAFC', fontSize: '15px' }}>
              Are you sure you want to log out?
            </p>
            <div className="modal-actions">
              <button onClick={performLogout} style={{ flex: 1 }}>Confirm</button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowLogoutConfirm(false)}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="app-main">
        {currentView === 'home' && (
          <div className="home-grid">
            <section className="panel-card">
              <h2 className="panel-title">Route &amp; Vehicle</h2>

              <div className="location-row">
                <div>
                  <label className="field-label" htmlFor="pickup-input">Pickup</label>
                  <input
                    id="pickup-input"
                    type="text"
                    placeholder="Pickup location"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    list="pickup-suggestions"
                  />
                  <datalist id="pickup-suggestions">
                    {recentPickups.map((loc, i) => (
                      <option key={i} value={loc} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="field-label" htmlFor="drop-input">Drop</label>
                  <input
                    id="drop-input"
                    type="text"
                    placeholder="Drop location"
                    value={drop}
                    onChange={(e) => setDrop(e.target.value)}
                    list="drop-suggestions"
                  />
                  <datalist id="drop-suggestions">
                    {recentDrops.map((loc, i) => (
                      <option key={i} value={loc} />
                    ))}
                  </datalist>
                </div>
              </div>

              <h3>Select Mode</h3>
              <div className="mode-grid">
                <div
                  onClick={() => {
                    setMode('bike')
                    if (fares) performSearch('bike')
                  }}
                  className={`mode-card ${mode === 'bike' ? 'active' : ''}`}
                >
                  <img src="/bike.png" alt="Bike" />
                  <div className="mode-label">Bike</div>
                </div>

                <div
                  onClick={() => {
                    setMode('auto')
                    if (fares) performSearch('auto')
                  }}
                  className={`mode-card ${mode === 'auto' ? 'active' : ''}`}
                >
                  <img src="/auto.png" alt="Auto" />
                  <div className="mode-label">Auto</div>
                </div>

                <div
                  onClick={() => {
                    setMode('cab_economy')
                    if (fares) performSearch('cab_economy')
                  }}
                  className={`mode-card ${mode === 'cab_economy' ? 'active' : ''}`}
                >
                  <img src="/cab-economy.png" alt="Cab Economy" />
                  <div className="mode-label">Cab (Economy)</div>
                </div>

                <div
                  onClick={() => {
                    setMode('cab_premium')
                    if (fares) performSearch('cab_premium')
                  }}
                  className={`mode-card ${mode === 'cab_premium' ? 'active' : ''}`}
                >
                  <img src="/cab-premium.png" alt="Cab Premium" />
                  <div className="mode-label">Cab (Premium)</div>
                </div>
              </div>
            </section>

            <section className="panel-card">
              <h2 className="panel-title">Fare Comparison</h2>
              <button onClick={handleSearch} style={{ width: '100%' }}>
                Search Fares
              </button>

              {!fares && (
                <p style={{ color: '#94A3B8', fontSize: '14px', marginTop: '14px', marginBottom: 0 }}>
                  Enter a pickup and drop location, pick a vehicle type, and click Search Fares to compare estimated prices and arrival times.
                </p>
              )}

              {fares && (
                <div className="results-box">
                  <h2>{modeLabels[searchedMode]}</h2>
                  <h3>Estimated Fares</h3>
                  {fares.map((fare) => (
                    <div key={fare.service} className="fare-line">
                      <span>{fare.service}</span>
                      <span>₹{fare.fare} · {fare.eta_minutes} mins</span>
                    </div>
                  ))}

                  <div className="summary-tags">
                    <div className="summary-tag">
                      Cheapest: <span className="tag-cheapest">{recommendations.best_for_cost}</span>
                    </div>
                    <div className="summary-tag">
                      Fastest: <span className="tag-fastest">{recommendations.best_for_time}</span>
                    </div>
                  </div>

                  <div className="assistant-box">
                    <h3>Have a specific need? Ask the assistant</h3>
                    <input
                      type="text"
                      placeholder="e.g. I need to reach in 20 mins or under ₹150"
                      value={preference}
                      onChange={(e) => setPreference(e.target.value)}
                    />
                    <button
                      onClick={handleAskAi}
                      disabled={loadingAi || !preference}
                      style={{ width: '100%' }}
                    >
                      {loadingAi ? 'Checking...' : 'Get Recommendation'}
                    </button>

                    {aiRecommendation && (
                      <div className="assistant-reply">
                        <strong style={{ color: '#2DD4CF' }}>{aiService}:</strong> {aiRecommendation}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="map-wrapper">
              <Map token={token} routeGeometry={routeGeometry} />
            </section>
          </div>
        )}

        {currentView === 'history' && (
          <div className="history-panel">
            <div className="history-header">
              <h2 style={{ fontSize: '24px' }}>Search History</h2>
              <button type="button" className="btn-secondary" onClick={goHome}>
                Back to Search
              </button>
            </div>
            {loadingHistory && <p style={{ color: '#94A3B8' }}>Loading...</p>}
            {!loadingHistory && searchHistory.length === 0 && (
              <p style={{ color: '#94A3B8' }}>No searches yet.</p>
            )}
            {!loadingHistory && searchHistory.map((item, i) => (
              <div key={i} className="history-item">
                <div className="history-route">
                  <strong>{item.pickup}</strong> to <strong>{item.drop}</strong>
                </div>
                <div className="history-time">
                  {new Date(item.time).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>FairFare</span>
        <div className="footer-links">
          <button type="button" className="btn-link" onClick={openPrivacy}>
            Privacy Policy
          </button>
          <button type="button" className="btn-link" onClick={openTerms}>
            Terms &amp; Conditions
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App
