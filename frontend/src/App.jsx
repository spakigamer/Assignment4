import React, { useState } from 'react';
import axios from 'axios';
import { Search, Sparkles, ExternalLink, Mail, MessageSquare, Target, Activity, Users } from 'lucide-react';
import './index.css';

function CreatorCard({ creator }) {
  const [activeTab, setActiveTab] = useState('email');

  return (
    <div className="glass-panel creator-card">
      <div className="creator-header">
        <div className="creator-info">
          <h3>{creator.name}</h3>
          <a href={creator.profileLink} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
            View Profile
          </a>
        </div>
        <div className="fit-score">
          {creator.brandFitScore}% Fit
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-label">Followers</div>
          <div className="stat-value">{creator.followerCount}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Engagement</div>
          <div className="stat-value">{creator.engagementEstimate}</div>
        </div>
      </div>

      <div>
        <div className="tags-container">
          <span className="tag segment">{creator.segment}</span>
          <span className="tag">{creator.nicheClassification}</span>
          {creator.contentThemes?.slice(0, 2).map((theme, i) => (
            <span key={i} className="tag">{theme}</span>
          ))}
        </div>
        
        <div className="strategy-label">
          <Target size={14} /> Strategy: {creator.collaborationStrategy}
        </div>
      </div>

      <div className="outreach-section">
        <div className="outreach-tabs">
          <button 
            className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
            onClick={() => setActiveTab('email')}
          >
            <Mail size={14} style={{ display: 'inline', marginRight: '4px' }}/> Email Pitch
          </button>
          <button 
            className={`tab-btn ${activeTab === 'dm' ? 'active' : ''}`}
            onClick={() => setActiveTab('dm')}
          >
            <MessageSquare size={14} style={{ display: 'inline', marginRight: '4px' }}/> IG DM
          </button>
        </div>
        <div className="outreach-content">
          {activeTab === 'email' ? creator.outreach?.email : creator.outreach?.dm}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(false);
  const [creators, setCreators] = useState([]);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    keyword: 'skincare routine',
    brandName: 'Glow & Lovely',
    category: 'Beauty',
    brandOffering: 'Vitamin C Serum'
  });

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleDiscover = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/discover', formData);
      setCreators(response.data.creators || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to discover creators. Ensure backend is running and GEMINI_API_KEY is set.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Micro-Influencer AI Discovery</h1>
        <p>Real-Time Contextual Outreach & Brand-Fit Engine</p>
      </header>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={handleDiscover} className="search-form">
          <div className="form-group">
            <label>Discovery Keyword</label>
            <input 
              type="text" 
              name="keyword"
              value={formData.keyword} 
              onChange={handleChange}
              placeholder="e.g. skincare routine" 
              required
            />
          </div>
          <div className="form-group">
            <label>Brand Name</label>
            <input 
              type="text" 
              name="brandName"
              value={formData.brandName} 
              onChange={handleChange}
              placeholder="e.g. Glow & Lovely" 
              required
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="Beauty">Beauty</option>
              <option value="Education">Education</option>
              <option value="Finance">Finance</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="D2C">D2C</option>
              <option value="SaaS">SaaS</option>
            </select>
          </div>
          <div className="form-group">
            <label>Brand Offering</label>
            <input 
              type="text" 
              name="brandOffering"
              value={formData.brandOffering} 
              onChange={handleChange}
              placeholder="e.g. Vitamin C Serum" 
              required
            />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Analyzing Content...' : <><Sparkles size={18} /> Discover Creators</>}
            </button>
          </div>
        </form>
        {error && <div style={{ color: '#ef4444', marginTop: '1rem', textAlign: 'center' }}>{error}</div>}
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-muted)' }}>Searching YouTube, analyzing content context, and generating personalized outreach...</p>
        </div>
      ) : creators.length > 0 ? (
        <div className="results-grid">
          {creators.map((creator, index) => (
            <CreatorCard key={index} creator={creator} />
          ))}
        </div>
      ) : !error && (
        <div className="empty-state">
          <Search size={48} />
          <h3>No creators discovered yet</h3>
          <p>Enter your brand details and hit discover to find the perfect micro-influencers.</p>
        </div>
      )}
    </div>
  );
}

export default App;
