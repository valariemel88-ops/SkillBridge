import { useCallback, useEffect, useState } from 'react';
import './App.css';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .replace(/\/+$/, '');

async function api(path, options = {}) {
  const token = localStorage.getItem('skillbridge_token');

  const endpoint = `${API}/${path.replace(/^\/+/, '')}`;

const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('skillbridge_user') || 'null'),
  );

  const [page, setPage] = useState(user ? 'dashboard' : 'home');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [skills, setSkills] = useState([]);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'LEARNER',
  });

  const [profile, setProfile] = useState({
    bio: '',
    learningGoals: '',
    experience: '',
    availability: '',
    hourlyRate: '',
    skillIds: [],
  });

  const [requestForm, setRequestForm] = useState({
    mentorId: '',
    message: '',
  });

  const [sessionForm, setSessionForm] = useState({
    requestId: '',
    title: '',
    description: '',
    scheduledAt: '',
    duration: 60,
  });

  const [reviewForm, setReviewForm] = useState({
    sessionId: '',
    rating: 5,
    comment: '',
  });

  const [skillForm, setSkillForm] = useState({
    name: '',
    category: '',
    description: '',
  });

const loadDashboard = useCallback(async () => {
  const [profileData, skillData] = await Promise.all([
    api('/profiles/me'),
    api('/skills'),
  ]);

  const currentProfile =
    profileData.learnerProfile || profileData.mentorProfile;

  let dashboardData;

  if (user?.role === 'ADMIN') {
    dashboardData = await api('/admin/dashboard');
  } else {
    dashboardData = await api('/mentorship-requests/me');
  }

  return {
    skills: skillData,
    profile: currentProfile
      ? {
          bio: currentProfile.bio || '',
          learningGoals: currentProfile.learningGoals || '',
          experience: currentProfile.experience || '',
          availability: currentProfile.availability || '',
          hourlyRate: currentProfile.hourlyRate ?? '',
          skillIds: (
            currentProfile.desiredSkills ||
            currentProfile.offeredSkills ||
            []
          ).map((item) => item.skillId),
        }
      : null,
    data: user?.role === 'ADMIN' ? [dashboardData] : dashboardData,
  };
}, [user]);

useEffect(() => {
  if (!user) return;

  let cancelled = false;

  loadDashboard()
    .then((result) => {
      if (cancelled) return;

      setSkills(result.skills);

      if (result.profile) {
        setProfile(result.profile);
      }

      setData(result.data);
    })
    .catch((error) => {
      if (!cancelled) {
        setMessage(error.message);
      }
    });

  return () => {
    cancelled = true;
  };
}, [user, loadDashboard]);

  async function authenticate(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const registering = page === 'register';

      const result = await api(
        registering ? '/auth/register' : '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(
            registering
              ? form
              : { email: form.email, password: form.password },
          ),
        },
      );

      localStorage.setItem('skillbridge_token', result.accessToken);
      localStorage.setItem('skillbridge_user', JSON.stringify(result.user));

      setUser(result.user);
      setPage('dashboard');
      setMessage(`Welcome, ${result.user.fullName}!`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('skillbridge_token');
    localStorage.removeItem('skillbridge_user');

    setUser(null);
    setData([]);
    setPage('home');
    setMessage('You have been logged out.');
  }

  async function navigate(destination) {
    setPage(destination);
    setMessage('');

    try {
      setLoading(true);

      if (destination === 'dashboard') {
        await loadDashboard();
      }

      if (destination === 'mentors') {
        setData(await api('/mentors'));
      }

      if (destination === 'skills') {
        setSkills(await api('/skills'));
      }

      if (destination === 'requests') {
        setData(await api('/mentorship-requests/me'));
      }

      if (destination === 'sessions') {
        setData(await api('/sessions/me'));
      }

      if (destination === 'admin') {
        const [dashboard, users] = await Promise.all([
          api('/admin/dashboard'),
          api('/admin/users'),
        ]);

        setData([dashboard, ...users]);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();

    try {
      await api('/profiles/me', {
        method: 'PATCH',
        body: JSON.stringify({
          ...profile,
          hourlyRate:
            profile.hourlyRate === ''
              ? undefined
              : Number(profile.hourlyRate),
        }),
      });

      setMessage('Your profile has been updated.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function sendRequest(event) {
    event.preventDefault();

    try {
      await api('/mentorship-requests', {
        method: 'POST',
        body: JSON.stringify(requestForm),
      });

      setMessage('Mentorship request sent successfully.');
      setRequestForm({ mentorId: '', message: '' });
      await navigate('requests');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateRequest(id, status) {
    try {
      await api(`/mentorship-requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      setMessage(`Request ${status.toLowerCase()}.`);
      await navigate('requests');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function createSession(event) {
    event.preventDefault();

    try {
      await api('/sessions', {
        method: 'POST',
        body: JSON.stringify(sessionForm),
      });

      setMessage('Session scheduled successfully.');
      await navigate('sessions');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateSession(id, status) {
    try {
      await api(`/sessions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      setMessage(`Session ${status.toLowerCase()}.`);
      await navigate('sessions');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitReview(event) {
    event.preventDefault();

    try {
      await api('/reviews', {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });

      setMessage('Thank you for reviewing your mentor.');
      setReviewForm({
        sessionId: '',
        rating: 5,
        comment: '',
      });

      await navigate('sessions');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function createSkill(event) {
    event.preventDefault();

    try {
      await api('/skills', {
        method: 'POST',
        body: JSON.stringify(skillForm),
      });

      setMessage('Skill added successfully.');
      setSkillForm({
        name: '',
        category: '',
        description: '',
      });

      await navigate('skills');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateUser(id, isActive) {
    try {
      await api(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      });

      setMessage('User account updated.');
      await navigate('admin');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function searchMentors(event) {
    event.preventDefault();

    try {
      const query = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : '';

      setData(await api(`/mentors${query}`));
    } catch (error) {
      setMessage(error.message);
    }
  }

  const title = {
    dashboard: 'Dashboard',
    mentors: 'Discover Mentors',
    profile: 'My Profile',
    requests: 'Mentorship Requests',
    sessions: 'My Sessions',
    skills: 'Skills Catalogue',
    admin: 'Administration',
  }[page];

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')}>
          Skill<span>Bridge</span>
        </button>

        <nav>
          {user ? (
            <>
              <button onClick={() => navigate('dashboard')}>
                Dashboard
              </button>

              {user.role !== 'ADMIN' && (
                <>
                  <button onClick={() => navigate('mentors')}>Mentors</button>
                  <button onClick={() => navigate('requests')}>Requests</button>
                  <button onClick={() => navigate('sessions')}>Sessions</button>
                  <button onClick={() => navigate('profile')}>Profile</button>
                </>
              )}

              {user.role === 'ADMIN' && (
                <button onClick={() => navigate('admin')}>Admin</button>
              )}

              <button className="logout" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setPage('home')}>Home</button>
              <button onClick={() => setPage('login')}>Login</button>
              <button
                className="nav-cta"
                onClick={() => setPage('register')}
              >
                Get Started
              </button>
            </>
          )}
        </nav>
      </header>

      {message && (
        <div className="message">
          {message}
          <button onClick={() => setMessage('')}>×</button>
        </div>
      )}

      <main>
        {page === 'home' && (
          <section className="hero">
            <div className="hero-content">
              <span className="eyebrow">LEARN • CONNECT • GROW</span>

              <h1>Build your future with the right mentor.</h1>

              <p>
                SkillBridge connects ambitious learners with experienced
                mentors who help turn goals into real skills and opportunities.
              </p>

              <div className="hero-actions">
                <button
                  className="primary"
                  onClick={() => setPage('register')}
                >
                  Find Your Mentor
                </button>

                <button
                  className="secondary"
                  onClick={() => setPage('login')}
                >
                  Sign In
                </button>
              </div>

              <div className="hero-points">
                <span>✓ Discover mentors</span>
                <span>✓ Develop practical skills</span>
                <span>✓ Grow with guidance</span>
              </div>
            </div>

            <div className="hero-image">
              <img
                src="/src/assets/hero.png"
                alt="Learning and mentorship"
              />
            </div>
          </section>
        )}

        {(page === 'login' || page === 'register') && (
          <section className="auth-section">
            <form className="form-card" onSubmit={authenticate}>
              <span className="eyebrow">WELCOME TO SKILLBRIDGE</span>

              <h1>
                {page === 'register'
                  ? 'Create your account'
                  : 'Welcome back'}
              </h1>

              <p>
                {page === 'register'
                  ? 'Start your skills development journey.'
                  : 'Sign in to continue learning and growing.'}
              </p>

              {page === 'register' && (
                <>
                  <label>Full name</label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    placeholder="Your full name"
                  />

                  <label>I want to join as</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                  >
                    <option value="LEARNER">Learner</option>
                    <option value="MENTOR">Mentor</option>
                  </select>
                </>
              )}

              <label>Email address</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="you@example.com"
              />

              <label>Password</label>
              <input
                required
                type="password"
                minLength="8"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder="At least 8 characters"
              />

              <button className="primary full" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : page === 'register'
                    ? 'Create Account'
                    : 'Sign In'}
              </button>

              <p className="form-switch">
                {page === 'register'
                  ? 'Already have an account?'
                  : "Don't have an account?"}

                <button
                  type="button"
                  onClick={() =>
                    setPage(page === 'register' ? 'login' : 'register')
                  }
                >
                  {page === 'register' ? ' Sign in' : ' Create account'}
                </button>
              </p>
            </form>
          </section>
        )}

        {user &&
          page !== 'home' &&
          page !== 'login' &&
          page !== 'register' && (
            <section className="workspace">
              <aside className="sidebar">
                <div className="user-card">
                  <div className="avatar">
                    {user.fullName?.charAt(0).toUpperCase()}
                  </div>

                  <strong>{user.fullName}</strong>
                  <small>{user.role}</small>
                </div>

                <button onClick={() => navigate('dashboard')}>
                  Overview
                </button>

                {user.role !== 'ADMIN' && (
                  <>
                    <button onClick={() => navigate('mentors')}>
                      Discover Mentors
                    </button>
                    <button onClick={() => navigate('requests')}>
                      Requests
                    </button>
                    <button onClick={() => navigate('sessions')}>
                      Sessions
                    </button>
                    <button onClick={() => navigate('profile')}>
                      My Profile
                    </button>
                    <button onClick={() => navigate('skills')}>
                      Skills
                    </button>
                  </>
                )}

                {user.role === 'ADMIN' && (
                  <button onClick={() => navigate('admin')}>
                    Administration
                  </button>
                )}
              </aside>

              <div className="workspace-content">
                <div className="page-heading">
                  <div>
                    <span className="eyebrow">SKILLBRIDGE WORKSPACE</span>
                    <h1>{title || 'Dashboard'}</h1>
                  </div>

                  {loading && <span>Loading...</span>}
                </div>

                {page === 'dashboard' && (
                  <>
                    <div className="welcome-panel">
                      <h2>
                        Hello, {user.fullName.split(' ')[0]} 👋
                      </h2>

                      <p>
                        {user.role === 'LEARNER'
                          ? 'Your learning journey starts with one connection.'
                          : user.role === 'MENTOR'
                            ? 'Share your knowledge and help someone grow.'
                            : 'Monitor the SkillBridge community.'}
                      </p>
                    </div>

                    {user.role === 'ADMIN' ? (
                      <div className="stats-grid">
                        {Object.entries(data[0] || {}).map(([key, value]) => (
                          <div className="stat-card" key={key}>
                            <span>
                              {key.replace(/([A-Z])/g, ' $1')}
                            </span>

                            <h2>
                              {typeof value === 'object'
                                ? Object.values(value).reduce(
                                    (a, b) => a + b,
                                    0,
                                  )
                                : value}
                            </h2>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="dashboard-grid">
                        <button
                          className="action-card"
                          onClick={() => navigate('mentors')}
                        >
                          <span>01</span>
                          <h3>Discover mentors</h3>
                          <p>
                            Find someone who can guide your development.
                          </p>
                        </button>

                        <button
                          className="action-card"
                          onClick={() => navigate('requests')}
                        >
                          <span>02</span>
                          <h3>Mentorship requests</h3>
                          <p>Manage your mentorship connections.</p>
                        </button>

                        <button
                          className="action-card"
                          onClick={() => navigate('sessions')}
                        >
                          <span>03</span>
                          <h3>Learning sessions</h3>
                          <p>
                            Keep track of your mentorship sessions.
                          </p>
                        </button>

                        <button
                          className="action-card"
                          onClick={() => navigate('profile')}
                        >
                          <span>04</span>
                          <h3>Complete your profile</h3>
                          <p>
                            Tell the community about your skills and goals.
                          </p>
                        </button>
                      </div>
                    )}
                  </>
                )}

                {page === 'profile' && (
                  <form className="content-card" onSubmit={saveProfile}>
                    <h2>Personal and professional information</h2>

                    <label>Bio</label>
                    <textarea
                      value={profile.bio}
                      onChange={(e) =>
                        setProfile({ ...profile, bio: e.target.value })
                      }
                      placeholder="Tell us about yourself..."
                    />

                    {user.role === 'LEARNER' ? (
                      <>
                        <label>Learning goals</label>
                        <textarea
                          value={profile.learningGoals}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              learningGoals: e.target.value,
                            })
                          }
                          placeholder="What would you like to learn?"
                        />
                      </>
                    ) : (
                      <>
                        <label>Experience</label>
                        <textarea
                          value={profile.experience}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              experience: e.target.value,
                            })
                          }
                          placeholder="Describe your experience..."
                        />

                        <label>Hourly rate</label>
                        <input
                          type="number"
                          min="0"
                          value={profile.hourlyRate}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              hourlyRate: e.target.value,
                            })
                          }
                        />
                      </>
                    )}

                    <label>Availability</label>
                    <input
                      value={profile.availability}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          availability: e.target.value,
                        })
                      }
                      placeholder="e.g. Weekends, evenings..."
                    />

                    <label>
                      {user.role === 'LEARNER'
                        ? 'Skills I want to learn'
                        : 'Skills I can teach'}
                    </label>

                    <div className="skill-options">
                      {skills.map((skill) => (
                        <label key={skill.id} className="skill-option">
                          <input
                            type="checkbox"
                            checked={profile.skillIds.includes(skill.id)}
                            onChange={(e) => {
                              setProfile({
                                ...profile,
                                skillIds: e.target.checked
                                  ? [...profile.skillIds, skill.id]
                                  : profile.skillIds.filter(
                                      (id) => id !== skill.id,
                                    ),
                              });
                            }}
                          />
                          {skill.name}
                        </label>
                      ))}
                    </div>

                    <button className="primary">Save Profile</button>
                  </form>
                )}

                {page === 'mentors' && (
                  <>
                    <form className="search-form" onSubmit={searchMentors}>
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search mentors by name..."
                      />

                      <button className="primary">Search</button>
                    </form>

                    <div className="cards-grid">
                      {data.map((mentor) => (
                        <div
                          className="content-card mentor-card"
                          key={mentor.id}
                        >
                          <div className="avatar">
                            {mentor.fullName?.charAt(0)}
                          </div>

                          <h3>{mentor.fullName}</h3>

                          <p>
                            {mentor.profile?.bio || 'Mentor on SkillBridge'}
                          </p>

                          <p>
                            ⭐ {mentor.averageRating || 'New'} (
                            {mentor.reviewCount || 0} reviews)
                          </p>

                          <div className="tags">
                            {mentor.profile?.offeredSkills?.map((item) => (
                              <span key={item.id}>
                                {item.skill.name}
                              </span>
                            ))}
                          </div>

                          {user.role === 'LEARNER' && (
                            <button
                              className="primary full"
                              onClick={() =>
                                setRequestForm({
                                  ...requestForm,
                                  mentorId: mentor.id,
                                })
                              }
                            >
                              Request Mentorship
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {requestForm.mentorId && (
                      <form
                        className="content-card"
                        onSubmit={sendRequest}
                      >
                        <h2>Send mentorship request</h2>

                        <textarea
                          required
                          value={requestForm.message}
                          onChange={(e) =>
                            setRequestForm({
                              ...requestForm,
                              message: e.target.value,
                            })
                          }
                          placeholder="Introduce yourself and explain what you hope to learn..."
                        />

                        <button className="primary">Send Request</button>

                        <button
                          type="button"
                          className="secondary"
                          onClick={() =>
                            setRequestForm({
                              mentorId: '',
                              message: '',
                            })
                          }
                        >
                          Cancel
                        </button>
                      </form>
                    )}
                  </>
                )}

                {page === 'requests' && (
                  <div className="list-stack">
                    {data.map((request) => (
                      <div className="content-card" key={request.id}>
                        <h3>
                          {user.role === 'MENTOR'
                            ? request.learner?.fullName
                            : request.mentor?.fullName}
                        </h3>

                        <p>{request.message}</p>

                        <span
                          className={`status ${request.status?.toLowerCase()}`}
                        >
                          {request.status}
                        </span>

                        {request.status === 'PENDING' &&
                          user.role === 'MENTOR' && (
                            <div className="button-row">
                              <button
                                className="primary"
                                onClick={() =>
                                  updateRequest(request.id, 'ACCEPTED')
                                }
                              >
                                Accept
                              </button>

                              <button
                                className="danger"
                                onClick={() =>
                                  updateRequest(request.id, 'DECLINED')
                                }
                              >
                                Decline
                              </button>
                            </div>
                          )}

                        {request.status === 'PENDING' &&
                          user.role === 'LEARNER' && (
                            <button
                              className="danger"
                              onClick={() =>
                                updateRequest(request.id, 'CANCELLED')
                              }
                            >
                              Cancel Request
                            </button>
                          )}

                        {request.status === 'ACCEPTED' &&
                          user.role === 'MENTOR' && (
                            <>
                              <form
                                onSubmit={createSession}
                                className="session-form"
                              >
                                <h4>Schedule a session</h4>

                                <input
                                  required
                                  placeholder="Session title"
                                  value={
                                    sessionForm.requestId === request.id
                                      ? sessionForm.title
                                      : ''
                                  }
                                  onChange={(e) =>
                                    setSessionForm({
                                      ...sessionForm,
                                      requestId: request.id,
                                      title: e.target.value,
                                    })
                                  }
                                />

                                <input
                                  required
                                  type="datetime-local"
                                  value={
                                    sessionForm.requestId === request.id
                                      ? sessionForm.scheduledAt
                                      : ''
                                  }
                                  onChange={(e) =>
                                    setSessionForm({
                                      ...sessionForm,
                                      requestId: request.id,
                                      scheduledAt: e.target.value,
                                    })
                                  }
                                />

                                <button className="primary">
                                  Schedule Session
                                </button>
                              </form>

                              <button
                                className="secondary"
                                onClick={() =>
                                  updateRequest(request.id, 'COMPLETED')
                                }
                              >
                                Complete Mentorship
                              </button>
                            </>
                          )}
                      </div>
                    ))}

                    {!data.length && <p>No mentorship requests yet.</p>}
                  </div>
                )}

                {page === 'sessions' && (
                  <div className="list-stack">
                    {data.map((session) => (
                      <div className="content-card" key={session.id}>
                        <h3>{session.title}</h3>
                        <p>{session.description}</p>

                        <p>
                          {new Date(session.scheduledAt).toLocaleString()}
                        </p>

                        <span
                          className={`status ${session.status.toLowerCase()}`}
                        >
                          {session.status}
                        </span>

                        {session.status === 'SCHEDULED' && (
                          <div className="button-row">
                            <button
                              className="primary"
                              onClick={() =>
                                updateSession(session.id, 'COMPLETED')
                              }
                            >
                              Complete
                            </button>

                            <button
                              className="danger"
                              onClick={() =>
                                updateSession(session.id, 'CANCELLED')
                              }
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {session.status === 'COMPLETED' &&
                          user.role === 'LEARNER' &&
                          !session.review && (
                            <form
                              onSubmit={submitReview}
                              className="session-form"
                            >
                              <h4>Review your mentor</h4>

                              <select
                                value={
                                  reviewForm.sessionId === session.id
                                    ? reviewForm.rating
                                    : 5
                                }
                                onChange={(e) =>
                                  setReviewForm({
                                    ...reviewForm,
                                    sessionId: session.id,
                                    rating: Number(e.target.value),
                                  })
                                }
                              >
                                {[5, 4, 3, 2, 1].map((rating) => (
                                  <option key={rating} value={rating}>
                                    {rating} stars
                                  </option>
                                ))}
                              </select>

                              <textarea
                                placeholder="Share your experience..."
                                value={
                                  reviewForm.sessionId === session.id
                                    ? reviewForm.comment
                                    : ''
                                }
                                onChange={(e) =>
                                  setReviewForm({
                                    ...reviewForm,
                                    sessionId: session.id,
                                    comment: e.target.value,
                                  })
                                }
                              />

                              <button className="primary">
                                Submit Review
                              </button>
                            </form>
                          )}
                      </div>
                    ))}

                    {!data.length && <p>No sessions scheduled yet.</p>}
                  </div>
                )}

                {page === 'skills' && (
                  <>
                    {user.role === 'ADMIN' && (
                      <form
                        className="content-card"
                        onSubmit={createSkill}
                      >
                        <h2>Add a skill</h2>

                        <input
                          required
                          placeholder="Skill name"
                          value={skillForm.name}
                          onChange={(e) =>
                            setSkillForm({
                              ...skillForm,
                              name: e.target.value,
                            })
                          }
                        />

                        <input
                          placeholder="Category"
                          value={skillForm.category}
                          onChange={(e) =>
                            setSkillForm({
                              ...skillForm,
                              category: e.target.value,
                            })
                          }
                        />

                        <textarea
                          placeholder="Description"
                          value={skillForm.description}
                          onChange={(e) =>
                            setSkillForm({
                              ...skillForm,
                              description: e.target.value,
                            })
                          }
                        />

                        <button className="primary">Add Skill</button>
                      </form>
                    )}

                    <div className="tags skill-catalogue">
                      {skills.map((skill) => (
                        <span key={skill.id}>
                          {skill.name}
                          {skill.category ? ` · ${skill.category}` : ''}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                {page === 'admin' && user.role === 'ADMIN' && (
                  <>
                    <div className="stats-grid">
                      {Object.entries(data[0] || {}).map(([key, value]) => (
                        <div className="stat-card" key={key}>
                          <span>{key}</span>

                          <h2>
                            {typeof value === 'object'
                              ? Object.values(value).reduce(
                                  (a, b) => a + b,
                                  0,
                                )
                              : value}
                          </h2>
                        </div>
                      ))}
                    </div>

                    <h2>Platform users</h2>

                    <div className="list-stack">
                      {data.slice(1).map((account) => (
                        <div
                          className="content-card user-row"
                          key={account.id}
                        >
                          <div>
                            <h3>{account.fullName}</h3>
                            <p>
                              {account.email} · {account.role}
                            </p>
                          </div>

                          {account.role !== 'ADMIN' && (
                            <button
                              className={
                                account.isActive ? 'danger' : 'primary'
                              }
                              onClick={() =>
                                updateUser(
                                  account.id,
                                  !account.isActive,
                                )
                              }
                            >
                              {account.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}
      </main>

      <footer>
        <strong>SkillBridge</strong>
        <p>Connecting knowledge. Empowering futures.</p>
        <small>
          Supporting UN Sustainable Development Goal 4: Quality Education.
        </small>
      </footer>
    </div>
  );
}

export default App;