import { useState } from 'react';
import './App.css';

export default function App() {
  const [username, setUsername] = useState('');
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function fetchProfile(e) {
    e.preventDefault();
    const name = username.trim();
    if (!name) return;

    setLoading(true);
    setError('');
    setUser(null);
    setRepos([]);
    setSearched(false);

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${name}`),
        fetch(`https://api.github.com/users/${name}/repos?sort=stars&per_page=8`),
      ]);

      if (!userRes.ok) {
        setError(userRes.status === 404 ? 'User not found' : 'Something went wrong');
        return;
      }

      const userData = await userRes.json();
      const reposData = await reposRes.json();
      setUser(userData);
      setRepos(reposData);
      setSearched(true);
    } catch {
      setError('Network error. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">Profile</h1>
        <p className="subtitle">Search any GitHub username</p>
      </header>

      <form className="search" onSubmit={fetchProfile}>
        <div className="search-row">
          <span className="search-prefix">github.com/</span>
          <input
            className="search-input"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="username"
          />
          <button className="search-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Search'}
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      {user && (
        <div className="fade-in">
          <div className="card profile-card">
            <div className="profile-left">
              <div className="avatar-ring">
                <img className="avatar" src={user.avatar_url} alt={user.login} />
              </div>
              <div className="profile-stats">
                <div className="stat">
                  <span className="stat-value">{user.public_repos}</span>
                  <span className="stat-label">repos</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{user.followers}</span>
                  <span className="stat-label">followers</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{user.following}</span>
                  <span className="stat-label">following</span>
                </div>
              </div>
            </div>
            <div className="profile-right">
              <h2 className="name">{user.name || user.login}</h2>
              <a className="login" href={user.html_url} target="_blank" rel="noreferrer">
                @{user.login}
              </a>
              {user.bio && <p className="bio">{user.bio}</p>}
              <div className="meta">
                {user.company && <span>🏢 {user.company}</span>}
                {user.location && <span>📍 {user.location}</span>}
                {user.blog && (
                  <a href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`} target="_blank" rel="noreferrer">
                    🔗 {user.blog}
                  </a>
                )}
              </div>
            </div>
          </div>

          {repos.length > 0 && (
            <div className="repos-section fade-in" style={{ animationDelay: '0.15s' }}>
              <h3 className="section-title">Top repositories</h3>
              <div className="repos-grid">
                {repos.map((repo, i) => (
                  <a
                    key={repo.id}
                    className="card repo-card"
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ animationDelay: `${0.2 + i * 0.06}s` }}
                  >
                    <div className="repo-header">
                      <span className="repo-name">{repo.name}</span>
                      <span className="repo-stars">★ {repo.stargazers_count}</span>
                    </div>
                    {repo.description && (
                      <p className="repo-desc">{repo.description}</p>
                    )}
                    <div className="repo-footer">
                      {repo.language && (
                        <span className="repo-lang">
                          <span className="lang-dot" style={{ background: langColor(repo.language) }} />
                          {repo.language}
                        </span>
                      )}
                      <span className="repo-forks">⑂ {repo.forks_count}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {searched && !user && !loading && !error && (
        <div className="error">No results found</div>
      )}
    </div>
  );
}

function langColor(lang) {
  const colors = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Java: '#b07219',
    Go: '#00ADD8',
    Rust: '#dea584',
    'C++': '#f34b7d',
    C: '#555555',
    Ruby: '#701516',
    PHP: '#4F5D95',
    Swift: '#ffac45',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    Shell: '#89e051',
    Scala: '#c22d40',
  };
  return colors[lang] || '#6e7681';
}
