import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Base URL for backend Django API
const API_URL = 'http://127.0.0.1:8000/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('admin');
  const [triggers, setTriggers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Default receiver details
  const [receiverPhone, setReceiverPhone] = useState('+919356857548');
  const [receiverEmail, setReceiverEmail] = useState('ashvinikbadgujar123@gmail.com');
  const [receiverPushId, setReceiverPushId] = useState('12345678-abcd-1234-abcd-1234567890ab');

  const [newTriggerName, setNewTriggerName] = useState('');

  useEffect(() => {
    loadTriggersFromBackend();
  }, []);

  const loadTriggersFromBackend = () => {
    axios.get(`${API_URL}/triggers/`)
      .then(response => {
        const dataArray = Array.isArray(response.data) ? response.data : (response.data.results || []);
        setTriggers(dataArray);
        setLoading(false);
      })
      .catch(error => {
        console.error("Backend Fetch Error:", error);
        setLoading(false);
      });
  };

  const handleTextChange = (id, fieldName, newValue) => {
    setTriggers(prevTriggers =>
      prevTriggers.map(item => {
        if (item.id === id) {
          return { ...item, [fieldName]: newValue };
        }
        return item;
      })
    );
  };

  const handleToggle = (row, channelField) => {
    const updatedValue = !row[channelField];
    setTriggers(prev => prev.map(item => item.id === row.id ? { ...item, [channelField]: updatedValue } : item));

    axios.patch(`${API_URL}/triggers/${row.id}/`, { [channelField]: updatedValue })
      .catch(() => alert("Failed to update status in Database!"));
  };

  const saveTriggerRow = (triggerObject) => {
    axios.patch(`${API_URL}/triggers/${triggerObject.id}/`, triggerObject)
      .then(() => {
        alert(`Success: "${triggerObject.name}" templates updated in Database!`);
      })
      .catch(() => {
        alert("Error: Save failed. Check backend server.");
      });
  };

  const addNewTriggerRow = (e) => {
    e.preventDefault();
    if (!newTriggerName) return alert("Please enter a trigger name!");

    const formattedName = newTriggerName.toLowerCase().trim().replace(/\s+/g, '_');

    axios.post(`${API_URL}/triggers/`, {
      name: formattedName,
      description: "Custom user trigger",
      wa_enabled: true,
      wa_template: "Hello! Update from system.",
      email_enabled: true,
      email_subject: "Notification Alert",
      email_template: "You have a new update.",
      push_enabled: true,
      push_title: "System Update",
      push_template: "Check your dashboard for details."
    })
    .then(response => {
      setTriggers([...triggers, response.data]);
      setNewTriggerName('');
      alert("New Trigger Added Successfully!");
    })
    .catch((err) => {
      alert("Error adding trigger: " + (err.response?.data?.name?.[0] || "Already exists or Server issue"));
    });
  };

  // Fixed Fire Trigger Endpoint Request
  const fireNotification = (triggerName) => {
    if (!receiverPhone && !receiverEmail && !receiverPushId) {
      alert("Please enter Phone, Email, or Push ID first in Step 1!");
      return;
    }

    const payload = {
      trigger_name: triggerName,
      phone: receiverPhone || "",
      email: receiverEmail || "",
      onesignal_player_id: receiverPushId || ""
    };

    axios.post(`${API_URL}/fire-trigger/`, payload)
    .then(res => {
      alert(`Trigger '${triggerName}' Fired Successfully!\n\nResponse:\n${JSON.stringify(res.data.results, null, 2)}`);
    })
    .catch((err) => {
      const serverError = err.response?.data?.error || err.response?.data?.detail || err.message;
      alert(`Trigger Fire Failed!\n\nReason: ${serverError}`);
    });
  };

  return (
    <div className="container my-4" style={{ fontFamily: "'Inter', sans-serif", maxWidth: '1200px' }}>
      
      {/* Header Bar */}
      <div 
        className="d-flex justify-content-between align-items-center p-4 mb-4 rounded-4 shadow-sm"
        style={{ background: 'linear-[#1e293b, #0f172a]', color: '#fff', backgroundColor: '#0f172a' }}
      >
        <div>
          <h2 className="m-0 fw-bold d-flex align-items-center gap-2">
            <span>⚡</span> Notification Hub
          </h2>
          <small className="text-light opacity-75">Centralized Multi-Channel Admin & Live Trigger Simulator</small>
        </div>
        <div className="btn-group bg-slate-800 p-1 rounded-3" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <button 
            className={`btn btn-sm px-3 py-2 rounded-2 fw-semibold transition-all ${activeTab === 'admin' ? 'btn-light shadow-sm text-dark' : 'btn-link text-white text-decoration-none opacity-75'}`}
            onClick={() => setActiveTab('admin')}
          >
            📊 Admin Control Panel
          </button>
          <button 
            className={`btn btn-sm px-3 py-2 rounded-2 fw-semibold transition-all ${activeTab === 'user' ? 'btn-light shadow-sm text-dark' : 'btn-link text-white text-decoration-none opacity-75'}`}
            onClick={() => setActiveTab('user')}
          >
            🌐 User Live Website Demo
          </button>
        </div>
      </div>

      {/* Step 1: Credentials Input */}
      <div className="card mb-4 border-0 rounded-4 shadow-sm" style={{ background: '#f8fafc' }}>
        <div className="card-header bg-transparent border-0 pt-3 px-4 fw-bold text-slate-700 d-flex align-items-center gap-2">
          <span className="badge bg-primary rounded-pill">Step 1</span>
          <span>Target Recipient Credentials</span>
        </div>
        <div className="card-body px-4 pb-4 pt-1">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold text-muted mb-1">WhatsApp Phone Number</label>
              <input 
                type="text" 
                className="form-control form-control-sm rounded-3 border-slate-300 shadow-none" 
                placeholder="+91..." 
                value={receiverPhone} 
                onChange={e => setReceiverPhone(e.target.value)} 
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold text-muted mb-1">Email Address</label>
              <input 
                type="email" 
                className="form-control form-control-sm rounded-3 border-slate-300 shadow-none" 
                placeholder="your-email@example.com" 
                value={receiverEmail} 
                onChange={e => setReceiverEmail(e.target.value)} 
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold text-muted mb-1">OneSignal Web Push ID</label>
              <input 
                type="text" 
                className="form-control form-control-sm rounded-3 border-slate-300 shadow-none" 
                placeholder="Browser Subscription ID" 
                value={receiverPushId} 
                onChange={e => setReceiverPushId(e.target.value)} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: ADMIN CONTROL PANEL */}
      {activeTab === 'admin' && (
        <div>
          {/* Add Trigger Card */}
          <div className="card mb-4 border-0 rounded-4 shadow-sm">
            <div className="card-body p-3">
              <form onSubmit={addNewTriggerRow} className="row g-2 align-items-center">
                <div className="col-auto">
                  <label className="fw-semibold text-slate-700 px-2">Add New Trigger Row:</label>
                </div>
                <div className="col-md-4">
                  <input 
                    type="text" 
                    className="form-control form-control-sm rounded-3 shadow-none" 
                    placeholder="e.g. order_shipped" 
                    value={newTriggerName} 
                    onChange={e => setNewTriggerName(e.target.value)} 
                  />
                </div>
                <div className="col-auto">
                  <button type="submit" className="btn btn-sm btn-success rounded-3 px-3 fw-semibold">
                    + Add Row
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <h5 className="m-0 fw-bold text-slate-800">Notification Settings Matrix</h5>
            <span className="badge bg-slate-200 text-dark fw-normal rounded-pill px-3 py-2">
              {triggers.length} Active Triggers
            </span>
          </div>

          {loading ? (
            <div className="alert alert-light text-center p-4 rounded-4 shadow-sm border-0">
              <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
              Loading triggers from Django DB...
            </div>
          ) : (
            <div className="table-responsive rounded-4 shadow-sm border-0 bg-white">
              <table className="table table-borderless table-hover align-middle mb-0">
                <thead style={{ background: '#0f172a', color: '#fff' }}>
                  <tr>
                    <th className="py-3 px-3 fw-semibold text-uppercase small" style={{ width: '15%' }}>Trigger Name</th>
                    <th className="py-3 px-3 fw-semibold text-uppercase small" style={{ width: '25%' }}>📱 WhatsApp Channel</th>
                    <th className="py-3 px-3 fw-semibold text-uppercase small" style={{ width: '25%' }}>✉️ Email Channel</th>
                    <th className="py-3 px-3 fw-semibold text-uppercase small" style={{ width: '25%' }}>🔔 Web Push Channel</th>
                    <th className="py-3 px-3 fw-semibold text-uppercase small text-center" style={{ width: '10%' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {triggers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted p-5">
                        No triggers found in database. Create one using the form above!
                      </td>
                    </tr>
                  ) : (
                    triggers.map(row => (
                      <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        
                        {/* Trigger Name */}
                        <td className="px-3">
                          <span className="fw-bold text-slate-800 text-uppercase d-block" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                            {row.name}
                          </span>
                        </td>

                        {/* WhatsApp Cell */}
                        <td className="p-2" style={{ background: row.wa_enabled ? '#f0fdf4' : '#fef2f2' }}>
                          <div className="p-2 rounded-3" style={{ background: 'rgba(255,255,255,0.7)' }}>
                            <div className="form-check form-switch mb-2">
                              <input 
                                className="form-check-input" 
                                type="checkbox" 
                                checked={row.wa_enabled || false} 
                                onChange={() => handleToggle(row, 'wa_enabled')} 
                                style={{ cursor: 'pointer' }}
                              />
                              <label className={`form-check-label small fw-bold ${row.wa_enabled ? 'text-success' : 'text-danger'}`}>
                                {row.wa_enabled ? 'Enabled' : 'Disabled'}
                              </label>
                            </div>
                            <textarea 
                              className="form-control form-control-sm border-0 shadow-none bg-white rounded-2" 
                              rows="2" 
                              style={{ fontSize: '0.8rem', resize: 'vertical' }}
                              value={row.wa_template || ''} 
                              onChange={e => handleTextChange(row.id, 'wa_template', e.target.value)}
                            />
                          </div>
                        </td>

                        {/* Email Cell */}
                        <td className="p-2" style={{ background: row.email_enabled ? '#f0fdf4' : '#fef2f2' }}>
                          <div className="p-2 rounded-3" style={{ background: 'rgba(255,255,255,0.7)' }}>
                            <div className="form-check form-switch mb-2">
                              <input 
                                className="form-check-input" 
                                type="checkbox" 
                                checked={row.email_enabled || false} 
                                onChange={() => handleToggle(row, 'email_enabled')} 
                                style={{ cursor: 'pointer' }}
                              />
                              <label className={`form-check-label small fw-bold ${row.email_enabled ? 'text-success' : 'text-danger'}`}>
                                {row.email_enabled ? 'Enabled' : 'Disabled'}
                              </label>
                            </div>
                            <input 
                              type="text" 
                              className="form-control form-control-sm mb-1 border-0 shadow-none bg-white rounded-2 fw-semibold" 
                              placeholder="Subject" 
                              style={{ fontSize: '0.8rem' }}
                              value={row.email_subject || ''} 
                              onChange={e => handleTextChange(row.id, 'email_subject', e.target.value)}
                            />
                            <textarea 
                              className="form-control form-control-sm border-0 shadow-none bg-white rounded-2" 
                              rows="2" 
                              style={{ fontSize: '0.8rem', resize: 'vertical' }}
                              value={row.email_template || ''} 
                              onChange={e => handleTextChange(row.id, 'email_template', e.target.value)}
                            />
                          </div>
                        </td>

                        {/* Web Push Cell */}
                        <td className="p-2" style={{ background: row.push_enabled ? '#f0fdf4' : '#fef2f2' }}>
                          <div className="p-2 rounded-3" style={{ background: 'rgba(255,255,255,0.7)' }}>
                            <div className="form-check form-switch mb-2">
                              <input 
                                className="form-check-input" 
                                type="checkbox" 
                                checked={row.push_enabled || false} 
                                onChange={() => handleToggle(row, 'push_enabled')} 
                                style={{ cursor: 'pointer' }}
                              />
                              <label className={`form-check-label small fw-bold ${row.push_enabled ? 'text-success' : 'text-danger'}`}>
                                {row.push_enabled ? 'Enabled' : 'Disabled'}
                              </label>
                            </div>
                            <input 
                              type="text" 
                              className="form-control form-control-sm mb-1 border-0 shadow-none bg-white rounded-2 fw-semibold" 
                              placeholder="Title" 
                              style={{ fontSize: '0.8rem' }}
                              value={row.push_title || ''} 
                              onChange={e => handleTextChange(row.id, 'push_title', e.target.value)}
                            />
                            <textarea 
                              className="form-control form-control-sm border-0 shadow-none bg-white rounded-2" 
                              rows="2" 
                              style={{ fontSize: '0.8rem', resize: 'vertical' }}
                              value={row.push_template || ''} 
                              onChange={e => handleTextChange(row.id, 'push_template', e.target.value)}
                            />
                          </div>
                        </td>

                        {/* Action Column */}
                        <td className="px-3 text-center align-middle">
                          <button 
                            className="btn btn-sm btn-outline-success w-100 mb-2 rounded-2 fw-semibold" 
                            style={{ fontSize: '0.75rem' }}
                            onClick={() => saveTriggerRow(row)}
                          >
                            💾 Save Text
                          </button>
                          <button 
                            className="btn btn-sm btn-primary w-100 rounded-2 fw-semibold shadow-sm" 
                            style={{ fontSize: '0.75rem' }}
                            onClick={() => fireNotification(row.name)}
                          >
                            Test Send 🚀
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: USER DEMO */}
      {activeTab === 'user' && (
        <div className="card p-4 rounded-4 border-0 shadow-sm bg-white">
          <h4 className="fw-bold text-slate-800">🌐 User Website Actions Simulator</h4>
          <p className="text-muted small">
            Clicking any button below simulates a real user action on the website (e.g. User Login, Order Complete).
          </p>
          <hr className="my-3 opacity-25" />
          <div className="d-flex flex-wrap gap-3">
            {triggers.length === 0 ? (
              <p className="text-muted">No triggers found. Add one in Admin Control Panel!</p>
            ) : (
              triggers.map(t => (
                <button 
                  key={t.id}
                  className="btn btn-lg btn-outline-primary rounded-3 px-4 py-3 fw-semibold shadow-sm border-2 text-start d-flex align-items-center gap-2"
                  onClick={() => fireNotification(t.name)}
                >
                  <span>⚡</span>
                  <div>
                    <div className="lh-1" style={{ fontSize: '0.9rem' }}>Fire Trigger</div>
                    <small className="text-uppercase fw-bold text-dark" style={{ fontSize: '0.75rem' }}>{t.name}</small>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}