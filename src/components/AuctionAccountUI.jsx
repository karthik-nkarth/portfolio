import React, { useEffect, useRef, useState } from 'react';
import { ThorMalletIcon, ThorMalletSold } from './ThorMallet.jsx';

function getOrCreateDeviceId() {
  try {
    let id = localStorage.getItem('ag_device_id');
    if (!id) {
      id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
        ? crypto.randomUUID()
        : `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('ag_device_id', id);
    }
    return id;
  } catch {
    return `dev_mem_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getInitials(user) {
  const f = String(user?.firstName || user?.teamName || 'P').trim().charAt(0);
  const l = String(user?.lastName || '').trim().charAt(0);
  return `${f}${l}`.toUpperCase() || 'P';
}

export function getAvatarSrc(user) {
  if (!user?.hasAvatar || !user?.emailKey) return null;
  return `/api/auction/avatar/${encodeURIComponent(user.emailKey)}?v=${user.avatarVersion || 0}`;
}

export function compressAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      return reject(new Error('Please select an image file (PNG, JPG, WebP).'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width || size, img.height || size);
        const sx = Math.max(0, ((img.width || size) - minSide) / 2);
        const sy = Math.max(0, ((img.height || size) - minSide) / 2);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        let dataUri = canvas.toDataURL('image/webp', 0.78);
        if (!dataUri.startsWith('data:image/webp') || dataUri.length > 36000) {
          dataUri = canvas.toDataURL('image/jpeg', 0.75);
        }
        if (dataUri.length > 42000) {
          dataUri = canvas.toDataURL('image/jpeg', 0.55);
        }
        resolve(dataUri);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function AuctionRankBadge({ badge, small = false }) {
  if (!badge?.label) return null;
  return (
    <span className={`ag-rank-badge is-${badge.tier || 'pro'} ${small ? 'is-sm' : ''}`}>
      {badge.label}
    </span>
  );
}

export function AuctionProfilePill({ user, onOpen, compact = false }) {
  if (!user) return null;
  const avatarSrc = getAvatarSrc(user);
  return (
    <button
      type="button"
      className={`ag-profile-chip ${compact ? 'is-compact' : ''}`}
      onClick={onOpen}
      title={`${user.teamName} • ${user.coins} coins • Open Profile`}
    >
      <span className="ag-avatar-circle">
        {avatarSrc ? <img src={avatarSrc} alt={user.teamName} /> : <span>{getInitials(user)}</span>}
      </span>
      <span className="ag-profile-chip-text">
        <span className="ag-profile-chip-name">{user.teamName}</span>
        {!compact && user.badge && <AuctionRankBadge badge={user.badge} small />}
      </span>
      <span className="ag-coin-pill">🪙 {user.coins ?? 0}</span>
    </button>
  );
}

export function AuctionAuthView({
  initialResetToken = '',
  liveAppVersion,
  kickedNotice = '',
  onLoggedIn,
  onClearResetToken
}) {
  const [mode, setMode] = useState(initialResetToken ? 'reset' : 'login');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const [conflictPrompt, setConflictPrompt] = useState(null);

  // Login state
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  // OTP state
  const [otpEmail, setOtpEmail] = useState('');
  const [otpTeam, setOtpTeam] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Forgot & Reset state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState(initialResetToken || '');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  useEffect(() => {
    if (initialResetToken) {
      setResetToken(initialResetToken);
      setMode('reset');
      setErr('');
      setNotice('');
    }
  }, [initialResetToken]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErr('');
    setNotice('');
    setConflictPrompt(null);
  };

  async function postAuth(path, body) {
    const res = await fetch(`/api/auction/auth${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body || {})
    });
    return res.json().catch(() => ({ ok: false, error: 'Server returned an unexpected response.' }));
  }

  async function runLogin(forceTakeover = false) {
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const idToSend = forceTakeover && conflictPrompt ? conflictPrompt.identifier : loginId;
      const passToSend = forceTakeover && conflictPrompt ? conflictPrompt.password : loginPass;
      const data = await postAuth('/login', {
        identifier: idToSend,
        password: passToSend,
        deviceId: getOrCreateDeviceId(),
        clientVersion: liveAppVersion,
        forceTakeover
      });
      if (data.sessionConflict && !forceTakeover) {
        setConflictPrompt({
          identifier: idToSend,
          password: passToSend,
          inActiveGame: Boolean(data.inActiveGame),
          activeRoom: data.activeRoom || null,
          otherDevice: data.otherDevice || 'another device',
          message: data.error
        });
        return;
      }
      if (!data.ok) {
        setErr(data.error || 'Login failed.');
        return;
      }
      setConflictPrompt(null);
      onLoggedIn(data.user, data.token, data.resumeSession || null);
    } finally {
      setBusy(false);
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    await runLogin(false);
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const data = await postAuth('/register', {
        firstName,
        lastName,
        teamName,
        email: regEmail,
        password: regPass
      });
      if (!data.ok) {
        setErr(data.error || 'Registration failed.');
        return;
      }
      setOtpEmail(data.email || regEmail.trim().toLowerCase());
      setOtpTeam(data.teamName || teamName.trim());
      setOtpCode('');
      setNotice(data.message || `A 4-digit OTP was sent to ${regEmail}.`);
      setMode('otp');
    } finally {
      setBusy(false);
    }
  }

  async function handleOtpSubmit(e) {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const data = await postAuth('/verify-otp', { email: otpEmail, otp: otpCode });
      if (!data.ok) {
        setErr(data.error || 'OTP verification failed.');
        return;
      }
      setNotice(data.message || 'Your request has been sent to the admin. Once approved, you shall be able to log in.');
      setMode('pending');
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const data = await postAuth('/forgot-password', { email: forgotEmail });
      if (!data.ok) {
        setErr(data.error || 'Could not send reset link.');
        return;
      }
      setNotice(data.message || 'Reset link sent to your email.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault();
    setErr('');
    setNotice('');
    if (!newPass) {
      setErr('Please enter a new password.');
      return;
    }
    if (newPass !== confirmPass) {
      setErr('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const data = await postAuth('/reset-password', { token: resetToken, newPassword: newPass });
      if (!data.ok) {
        setErr(data.error || 'Could not reset password.');
        return;
      }
      onClearResetToken?.();
      setNotice(data.message || 'Password updated! You can now log in.');
      setLoginPass('');
      setMode('login');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ag-root">
      <div className="ag-landing ag-auth-landing">
        <header className="ag-hero">
          <div className="ag-hero-pill">PRIVATE INVITE ARENA • PRIME ERA EDITION</div>
          <h1>IPL PRIME <span className="ag-gold-text">AUCTION</span></h1>
          <p className="ag-muted">
            Sign in with your approved account to enter auction rooms, earn victory coins, and unlock Auctioneer rank badges.
          </p>
        </header>

        <div className="ag-card ag-auth-panel">
          {kickedNotice && !conflictPrompt && (
            <div className="ag-error" style={{ marginBottom: 14 }}>
              {kickedNotice}
            </div>
          )}

          {mode === 'login' && conflictPrompt && (
            <div>
              <div className="ag-tag" style={{ color: '#fbbf24' }}>ACTIVE SESSION ON ANOTHER DEVICE</div>
              <h2 style={{ margin: '8px 0 6px' }}>
                {conflictPrompt.inActiveGame ? 'Move Active Game Here?' : 'Continue on This Device?'}
              </h2>
              <p className="ag-muted-xs" style={{ marginBottom: 12, lineHeight: 1.55 }}>
                {conflictPrompt.message}
              </p>
              {conflictPrompt.activeRoom && (
                <div className="ag-locked-team-box" style={{ marginBottom: 14 }}>
                  <strong>Room {conflictPrompt.activeRoom.roomId} • {conflictPrompt.activeRoom.phase}</strong>
                  <span>{conflictPrompt.activeRoom.teamName} • {conflictPrompt.otherDevice}</span>
                </div>
              )}
              <div className="ag-stack">
                <button
                  type="button"
                  className="ag-btn ag-btn-gold ag-btn-lg"
                  disabled={busy}
                  onClick={() => runLogin(true)}
                >
                  {busy ? 'Transferring Game...' : 'Yes, Continue Here'}
                </button>
                <button
                  type="button"
                  className="ag-btn ag-btn-cyan-outline"
                  disabled={busy}
                  onClick={() => setConflictPrompt(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && !conflictPrompt && (
            <>
              <div className="ag-tag">PLAYER SIGN IN</div>
              <h2 style={{ margin: '8px 0 4px' }}>Log In to Play</h2>
              <p className="ag-muted-xs" style={{ marginBottom: 14 }}>
                Use your registered Email (or Team Name) and Password.
              </p>
              <form className="ag-stack" onSubmit={handleLoginSubmit}>
                <div>
                  <label className="ag-label" htmlFor="agLoginId">Email or Team Name</label>
                  <input
                    id="agLoginId"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="you@example.com or Team Name"
                    autoComplete="username"
                    required
                  />
                </div>
                <div>
                  <label className="ag-label" htmlFor="agLoginPass">Password</label>
                  <input
                    id="agLoginPass"
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                </div>
                <div className="ag-auth-link-row">
                  <button type="button" className="ag-text-link" onClick={() => switchMode('register')}>
                    Create New User
                  </button>
                  <button type="button" className="ag-text-link is-cyan" onClick={() => switchMode('forgot')}>
                    Forgot Password?
                  </button>
                </div>
                <button type="submit" className="ag-btn ag-btn-gold ag-btn-lg" disabled={busy}>
                  {busy ? 'Signing In...' : 'Log In'}
                </button>
              </form>
            </>
          )}

          {mode === 'register' && (
            <>
              <div className="ag-tag ag-tag-cyan">NEW PLAYER</div>
              <h2 style={{ margin: '8px 0 4px' }}>Create New User</h2>
              <p className="ag-muted-xs" style={{ marginBottom: 14 }}>
                After confirming your 4-digit email OTP, an approval request goes to the admin.
              </p>
              <form className="ag-stack" onSubmit={handleRegisterSubmit}>
                <div className="ag-two-col">
                  <div>
                    <label className="ag-label" htmlFor="agFirst">First Name</label>
                    <input
                      id="agFirst"
                      maxLength={30}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      required
                    />
                  </div>
                  <div>
                    <label className="ag-label" htmlFor="agLast">Last Name</label>
                    <input
                      id="agLast"
                      maxLength={30}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="ag-label" htmlFor="agRegTeam">Player Team Name (Your In-Game Username)</label>
                  <input
                    id="agRegTeam"
                    maxLength={22}
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Mumbai Mavericks"
                    required
                  />
                  <div className="ag-muted-xs" style={{ marginTop: 4 }}>
                    This is shown as your permanent Team Name in rooms (renaming later costs 100 coins).
                  </div>
                </div>
                <div>
                  <label className="ag-label" htmlFor="agRegEmail">Email Address</label>
                  <input
                    id="agRegEmail"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
                <div>
                  <label className="ag-label" htmlFor="agRegPass">Create Password</label>
                  <input
                    id="agRegPass"
                    type="password"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Any password you like"
                    autoComplete="new-password"
                    required
                  />
                </div>
                <div className="ag-auth-link-row">
                  <button type="button" className="ag-text-link" onClick={() => switchMode('login')}>
                    Back to Log In
                  </button>
                </div>
                <button type="submit" className="ag-btn ag-btn-cyan ag-btn-lg" disabled={busy}>
                  {busy ? 'Sending 4-Digit OTP...' : 'Register & Send OTP'}
                </button>
              </form>
            </>
          )}

          {mode === 'otp' && (
            <>
              <div className="ag-tag ag-tag-cyan">EMAIL VERIFICATION</div>
              <h2 style={{ margin: '8px 0 4px' }}>Enter 4-Digit OTP</h2>
              <p className="ag-muted-xs" style={{ marginBottom: 14 }}>
                We sent a 4-digit code to <strong>{otpEmail}</strong> for team <strong>{otpTeam}</strong>.
              </p>
              <form className="ag-stack" onSubmit={handleOtpSubmit}>
                <div>
                  <label className="ag-label" htmlFor="agOtp">4-Digit OTP Code</label>
                  <input
                    id="agOtp"
                    inputMode="numeric"
                    maxLength={4}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="0000"
                    style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: 10, fontFamily: 'ui-monospace, monospace' }}
                    required
                  />
                </div>
                <div className="ag-auth-link-row">
                  <button type="button" className="ag-text-link" onClick={() => switchMode('register')}>
                    Edit Details / Resend
                  </button>
                  <button type="button" className="ag-text-link is-cyan" onClick={() => switchMode('login')}>
                    Log In
                  </button>
                </div>
                <button type="submit" className="ag-btn ag-btn-gold ag-btn-lg" disabled={busy || otpCode.length !== 4}>
                  {busy ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
            </>
          )}

          {mode === 'pending' && (
            <div style={{ textAlign: 'center', padding: '12px 4px' }}>
              <div className="ag-tag" style={{ marginBottom: 10 }}>APPROVAL PENDING</div>
              <h2 style={{ margin: '6px 0 10px', color: '#4ade80' }}>Email Verified</h2>
              <p className="ag-muted" style={{ marginBottom: 18 }}>
                {notice || 'Your request has been sent to the admin. Once approved, you shall be able to log in.'}
              </p>
              <button type="button" className="ag-btn ag-btn-gold ag-btn-lg" onClick={() => switchMode('login')}>
                Go to Log In
              </button>
            </div>
          )}

          {mode === 'forgot' && (
            <>
              <div className="ag-tag ag-tag-cyan">PASSWORD RECOVERY</div>
              <h2 style={{ margin: '8px 0 4px' }}>Forgot Password</h2>
              <p className="ag-muted-xs" style={{ marginBottom: 14 }}>
                Enter your registered email and we will send you a password reset link.
              </p>
              <form className="ag-stack" onSubmit={handleForgotSubmit}>
                <div>
                  <label className="ag-label" htmlFor="agForgotEmail">Email Address</label>
                  <input
                    id="agForgotEmail"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="ag-auth-link-row">
                  <button type="button" className="ag-text-link" onClick={() => switchMode('login')}>
                    Back to Log In
                  </button>
                </div>
                <button type="submit" className="ag-btn ag-btn-cyan ag-btn-lg" disabled={busy}>
                  {busy ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}

          {mode === 'reset' && (
            <>
              <div className="ag-tag">SET NEW PASSWORD</div>
              <h2 style={{ margin: '8px 0 4px' }}>Reset Password</h2>
              <p className="ag-muted-xs" style={{ marginBottom: 14 }}>
                Choose a new password for your Auction Game account.
              </p>
              <form className="ag-stack" onSubmit={handleResetSubmit}>
                <div>
                  <label className="ag-label" htmlFor="agResetNew">New Password</label>
                  <input
                    id="agResetNew"
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                </div>
                <div>
                  <label className="ag-label" htmlFor="agResetConf">Confirm Password</label>
                  <input
                    id="agResetConf"
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                  />
                </div>
                <button type="submit" className="ag-btn ag-btn-gold ag-btn-lg" disabled={busy}>
                  {busy ? 'Updating...' : 'Save New Password'}
                </button>
              </form>
            </>
          )}

          {err && <div className="ag-error" style={{ marginTop: 12 }}>{err}</div>}
          {notice && mode !== 'pending' && (
            <div className="ag-notice-ok" style={{ marginTop: 12 }}>{notice}</div>
          )}
        </div>
      </div>
      <div className="ag-bottom-left">
        <span className="ag-version-pill">{liveAppVersion}</span>
      </div>
    </div>
  );
}

export function AuctionProfileModal({
  user,
  authToken,
  inActiveRoom = false,
  activeRoomId = null,
  onClose,
  onUserUpdated,
  onLogout,
  onOpenStore
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [teamName, setTeamName] = useState(user?.teamName || '');
  const [busy, setBusy] = useState(false);
  const [equipBusy, setEquipBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);

  if (!user) return null;
  const avatarSrc = getAvatarSrc(user);
  const stats = user.stats || {};
  const gamesPlayed = Number(stats.gamesPlayed || 0);
  const coins = Number(user.coins || 0);
  const isAdminOwner = String(user.email || '').trim().toLowerCase() === 'karthik.hamsanarayanan@gmail.com';
  const baseOwned = Array.isArray(user.ownedItems) ? user.ownedItems : ['default'];
  const ownedItems = isAdminOwner
    ? Array.from(new Set([...baseOwned, 'default', 'thor_mallet']))
    : baseOwned;
  const equippedMallet = user.equippedMallet === 'thor_mallet' && ownedItems.includes('thor_mallet') ? 'thor_mallet' : 'default';
  const ownsThor = ownedItems.includes('thor_mallet');
  const wantsTeamRename = teamName.trim() !== user.teamName;
  const lacksCoins = wantsTeamRename && coins < 100;

  async function handleEquipMallet(itemId) {
    setErr('');
    setNotice('');
    setEquipBusy(true);
    try {
      const res = await fetch('/api/auction/profile/equip-item', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ itemId, roomId: activeRoomId || undefined })
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'Failed to equip item.' }));
      if (!data.ok) {
        setErr(data.error || 'Could not equip item.');
        return;
      }
      onUserUpdated?.(data.user, null);
      setNotice(itemId === 'thor_mallet' ? "Thor's Thunder Mallet equipped!" : 'Default Wood Mallet equipped.');
    } finally {
      setEquipBusy(false);
    }
  }

  async function handleAvatarPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setNotice('');
    setAvatarBusy(true);
    try {
      const dataUri = await compressAvatarFile(file);
      const res = await fetch('/api/auction/profile/avatar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ dataUri })
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'Failed to upload photo.' }));
      if (!data.ok) {
        setErr(data.error || 'Could not update profile photo.');
        return;
      }
      onUserUpdated?.(data.user, null);
      setNotice('Profile photo updated.');
    } catch (uploadErr) {
      setErr(uploadErr?.message || 'Failed to compress image.');
    } finally {
      setAvatarBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setErr('');
    setNotice('');
    if (lacksCoins) {
      setErr(`You need at least 100 coins to change your Team Name (you currently have ${coins} coins).`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auction/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          firstName,
          lastName,
          teamName: wantsTeamRename ? teamName : undefined
        })
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'Failed to update profile.' }));
      if (!data.ok) {
        setErr(data.error || 'Update failed.');
        return;
      }
      onUserUpdated?.(data.user, data.token || null);
      setNotice(
        data.renamed
          ? 'Profile updated (-100 coins spent for Team Name change).'
          : 'Profile details updated.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ag-modal-bg" style={{ zIndex: 110 }} onClick={onClose}>
      <div className="ag-card ag-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10 }}>
          <div
            role="tablist"
            aria-label="Profile sections"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              flex: 1,
              padding: 4,
              borderRadius: 12,
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              gap: 4
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => { setActiveTab('profile'); setErr(''); setNotice(''); }}
              style={{
                padding: '9px 12px',
                borderRadius: 9,
                border: activeTab === 'profile' ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid transparent',
                background: activeTab === 'profile'
                  ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.24), rgba(37, 99, 235, 0.22))'
                  : 'transparent',
                color: activeTab === 'profile' ? '#e0f2fe' : '#94a3b8',
                fontWeight: 700,
                fontSize: '0.84rem',
                letterSpacing: '0.02em',
                cursor: 'pointer',
                transition: 'all 160ms ease',
                boxShadow: activeTab === 'profile' ? '0 2px 10px rgba(14, 165, 233, 0.18)' : 'none'
              }}
            >
              👤 Player Profile
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'items'}
              onClick={() => { setActiveTab('items'); setErr(''); setNotice(''); }}
              style={{
                padding: '9px 12px',
                borderRadius: 9,
                border: activeTab === 'items' ? '1px solid rgba(251, 191, 36, 0.5)' : '1px solid transparent',
                background: activeTab === 'items'
                  ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.24), rgba(217, 119, 6, 0.18))'
                  : 'transparent',
                color: activeTab === 'items' ? '#fef3c7' : '#94a3b8',
                fontWeight: 700,
                fontSize: '0.84rem',
                letterSpacing: '0.02em',
                cursor: 'pointer',
                transition: 'all 160ms ease',
                boxShadow: activeTab === 'items' ? '0 2px 10px rgba(245, 158, 11, 0.18)' : 'none'
              }}
            >
              🎒 Items ({ownedItems.length})
            </button>
          </div>
          <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close profile">✕</button>
        </div>

        <div className="ag-profile-hero">
          <div className="ag-avatar-edit-wrap">
            <div className="ag-avatar-circle is-lg">
              {avatarSrc ? <img src={avatarSrc} alt={user.teamName} /> : <span>{getInitials(user)}</span>}
            </div>
            <button
              type="button"
              className="ag-avatar-edit-btn"
              onClick={() => fileRef.current?.click()}
              disabled={avatarBusy}
              title="Change profile photo"
              aria-label="Edit profile photo"
            >
              {avatarBusy ? '...' : '✎'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarPick}
            />
          </div>

          <div className="ag-profile-hero-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1.15rem' }}>{user.teamName}</strong>
              {user.badge && <AuctionRankBadge badge={user.badge} />}
            </div>
            <div className="ag-muted-xs" style={{ marginTop: 2 }}>{user.email}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <span className="ag-coin-pill is-lg">🪙 {coins} Coins</span>
              {!user.badge && (
                <span className="ag-muted-xs">
                  Badge unlocks after 10 games ({gamesPlayed}/10)
                </span>
              )}
            </div>
          </div>
        </div>

        {activeTab === 'items' ? (
          <div style={{ marginTop: 14 }} className="ag-stack">
            <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Choose your auction mallet animation. Everyone in the room sees your equipped mallet when you win a player!
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(15,23,42,0.68)',
                border: equippedMallet === 'default' ? '1px solid rgba(251,191,36,0.65)' : '1px solid rgba(148,163,184,0.2)'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🔨 Classic Wood Mallet</div>
                <div className="ag-muted-xs" style={{ marginTop: 2 }}>Standard IPL Prime auction gavel animation</div>
              </div>
              <button
                type="button"
                className={`ag-btn ${equippedMallet === 'default' ? 'ag-btn-gold' : 'ag-btn-cyan'}`}
                disabled={equipBusy || equippedMallet === 'default'}
                onClick={() => handleEquipMallet('default')}
                style={{ minWidth: 96 }}
              >
                {equippedMallet === 'default' ? 'Equipped' : 'Equip'}
              </button>
            </div>

            {ownsThor ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.85), rgba(30,58,138,0.3))',
                  border: equippedMallet === 'thor_mallet' ? '1px solid rgba(56,189,248,0.8)' : '1px solid rgba(56,189,248,0.28)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ThorMalletIcon size={48} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#7dd3fc' }}>⚡ Thor&apos;s Thunder Mallet</div>
                    <div className="ag-muted-xs" style={{ marginTop: 2 }}>
                      Mjolnir 3-hit lightning strike + helicopter spin &amp; 1s full-screen thunder on big buys
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={`ag-btn ${equippedMallet === 'thor_mallet' ? 'ag-btn-gold' : 'ag-btn-cyan'}`}
                  disabled={equipBusy || equippedMallet === 'thor_mallet'}
                  onClick={() => handleEquipMallet('thor_mallet')}
                  style={{ minWidth: 96 }}
                >
                  {equippedMallet === 'thor_mallet' ? 'Equipped' : 'Equip'}
                </button>
              </div>
            ) : (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'rgba(15,23,42,0.5)',
                  border: '1px dashed rgba(148,163,184,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap'
                }}
              >
                <span className="ag-muted-xs">Items you purchase in the Store will appear here.</span>
                {onOpenStore && (
                  <button type="button" className="ag-btn ag-btn-cyan" onClick={() => onOpenStore()}>
                    🛒 Visit Store
                  </button>
                )}
              </div>
            )}

            {err && <div className="ag-error">{err}</div>}
            {notice && <div className="ag-notice-ok">{notice}</div>}
          </div>
        ) : (
          <>
            <form className="ag-stack" style={{ marginTop: 14 }} onSubmit={handleSaveProfile}>
          <div>
            <label className="ag-label" htmlFor="agProfEmail">Email (Permanent)</label>
            <input id="agProfEmail" value={user.email} disabled readOnly className="ag-input-readonly" />
          </div>
          <div className="ag-two-col">
            <div>
              <label className="ag-label" htmlFor="agProfFirst">First Name</label>
              <input id="agProfFirst" maxLength={30} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label className="ag-label" htmlFor="agProfLast">Last Name</label>
              <input id="agProfLast" maxLength={30} value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <label className="ag-label" htmlFor="agProfTeam" style={{ marginBottom: 0 }}>Team Name</label>
              <span className="ag-muted-xs" style={{ color: coins >= 100 ? '#fbbf24' : '#fca5a5', fontWeight: 700 }}>
                Costs 100 Coins ({coins}/100)
              </span>
            </div>
            <input
              id="agProfTeam"
              maxLength={22}
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              disabled={inActiveRoom}
              required
            />
            {inActiveRoom && (
              <div className="ag-muted-xs" style={{ marginTop: 4 }}>
                Team Name cannot be renamed while inside an active auction room.
              </div>
            )}
            {!inActiveRoom && lacksCoins && (
              <div className="ag-coin-warn">
                You need at least 100 coins to change your Team Name.
              </div>
            )}
          </div>

          {err && <div className="ag-error">{err}</div>}
          {notice && <div className="ag-notice-ok">{notice}</div>}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button type="submit" className="ag-btn ag-btn-gold" disabled={busy || lacksCoins}>
              {busy ? 'Saving...' : wantsTeamRename ? 'Save Profile (-100 Coins)' : 'Save Details'}
            </button>
            <button
              type="button"
              className="ag-btn ag-btn-danger-outline"
              onClick={onLogout}
              disabled={inActiveRoom}
              title={inActiveRoom ? 'Quit the active room before signing out' : 'Sign out of your account'}
            >
              Sign Out
            </button>
          </div>
        </form>

        <div className="ag-stats-mini-box">
          <div className="ag-stats-mini-title">Career Auction Stats</div>
          <div className="ag-stats-mini-grid">
            <div><span>Games</span><strong>{gamesPlayed}</strong></div>
            <div><span>Wins</span><strong style={{ color: '#4ade80' }}>{stats.wins || 0}</strong></div>
            <div><span>Losses</span><strong style={{ color: '#f87171' }}>{stats.losses || 0}</strong></div>
            <div><span>Quits</span><strong>{stats.quits || 0}</strong></div>
            <div><span>Win %</span><strong style={{ color: '#fbbf24' }}>{stats.winPct || 0}%</strong></div>
            <div><span>Top 3 Finishes</span><strong>{(stats.wins || 0) + (stats.podium2 || 0) + (stats.podium3 || 0)}</strong></div>
            <div><span>Best Score</span><strong>{stats.bestScore || 0}</strong></div>
            <div><span>Avg Score</span><strong>{stats.avgScore || 0}</strong></div>
            <div><span>Win Streak</span><strong>{stats.curWinStreak || 0} (Best {stats.bestWinStreak || 0})</strong></div>
            <div><span>Coins Earned</span><strong>{stats.totalCoinsEarned || 0}</strong></div>
            <div><span>Biggest Buy</span><strong>{stats.highestBuyPrice ? `₹${Number(stats.highestBuyPrice).toLocaleString('en-IN')}` : '-'}</strong></div>
            <div><span>Fav Captain</span><strong>{stats.favoriteCaptain || '-'}</strong></div>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}

export function PublicProfileModal({ team, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(team?.accountEmailKey));
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    const key = team?.accountEmailKey;
    if (!key) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErr('');
    fetch(`/api/auction/profile/public/${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok && data.profile) setProfile(data.profile);
        else setErr(data?.error || 'Could not load player profile.');
      })
      .catch(() => {
        if (active) setErr('Could not load player profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [team?.accountEmailKey]);

  if (!team) return null;

  const displayName = profile?.teamName || team.name || 'Manager';
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ').trim();
  const badge = profile?.badge || team.badge || null;
  const stats = profile?.stats || {};
  const gamesPlayed = Number(stats.gamesPlayed || 0);
  const avatarSrc = team.avatarUrl || (profile?.hasAvatar && profile?.emailKey
    ? `/api/auction/avatar/${encodeURIComponent(profile.emailKey)}${profile.avatarVersion ? `?v=${profile.avatarVersion}` : ''}`
    : null);
  const equippedMallet = profile?.equippedMallet || team.equippedMallet || 'default';

  return (
    <div className="ag-modal-bg" style={{ zIndex: 110 }} onClick={onClose}>
      <div className="ag-card ag-profile-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10 }}>
          <div className="ag-tag">MANAGER PROFILE</div>
          <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="ag-profile-hero">
          <div className="ag-profile-avatar-wrap" style={{ cursor: 'default' }}>
            {avatarSrc ? (
              <img src={avatarSrc} alt={displayName} className="ag-profile-avatar-img" />
            ) : (
              <div className="ag-profile-avatar-fallback" style={{ background: team.theme?.color || '#38bdf8', color: '#090d16' }}>
                {displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1.1rem', color: '#f8fafc' }}>{displayName}</strong>
              {badge && <AuctionRankBadge badge={badge} />}
            </div>
            {fullName && (
              <div className="ag-muted-xs" style={{ marginTop: 2 }}>{fullName}</div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
              <span className="ag-muted-xs">{team.isHost ? 'Room Admin' : 'Manager'}</span>
              {equippedMallet === 'thor_mallet' && (
                <span className="ag-badge-pill" style={{ background: 'rgba(56, 189, 248, 0.16)', borderColor: 'rgba(56, 189, 248, 0.45)', color: '#7dd3fc', fontSize: '0.68rem', padding: '2px 8px', borderRadius: 999, border: '1px solid' }}>
                  ⚡ Thor&apos;s Mallet
                </span>
              )}
              {!badge && (
                <span className="ag-muted-xs">Badge unlocks after 10 games ({gamesPlayed}/10)</span>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="ag-muted-xs" style={{ padding: '18px 0', textAlign: 'center' }}>
            Loading career auction stats...
          </div>
        ) : err ? (
          <div className="ag-muted-xs" style={{ padding: '14px 0', textAlign: 'center', color: '#fca5a5' }}>
            {err}
          </div>
        ) : !team.accountEmailKey ? (
          <div className="ag-muted-xs" style={{ padding: '14px 0', textAlign: 'center' }}>
            Guest manager - no career stats linked.
          </div>
        ) : (
          <div className="ag-stats-mini-box" style={{ marginTop: 12 }}>
            <div className="ag-stats-mini-title">Career Auction Stats</div>
            <div className="ag-stats-mini-grid">
              <div><span>Games</span><strong>{gamesPlayed}</strong></div>
              <div><span>Wins</span><strong style={{ color: '#4ade80' }}>{stats.wins || 0}</strong></div>
              <div><span>Losses</span><strong style={{ color: '#f87171' }}>{stats.losses || 0}</strong></div>
              <div><span>Quits</span><strong>{stats.quits || 0}</strong></div>
              <div><span>Win %</span><strong style={{ color: '#fbbf24' }}>{stats.winPct || 0}%</strong></div>
              <div><span>Top 3 Finishes</span><strong>{(stats.wins || 0) + (stats.podium2 || 0) + (stats.podium3 || 0)}</strong></div>
              <div><span>Best Score</span><strong>{stats.bestScore || 0}</strong></div>
              <div><span>Avg Score</span><strong>{stats.avgScore || 0}</strong></div>
              <div><span>Win Streak</span><strong>{stats.curWinStreak || 0} (Best {stats.bestWinStreak || 0})</strong></div>
              <div><span>Coins Earned</span><strong>{stats.totalCoinsEarned || 0}</strong></div>
              <div><span>Biggest Buy</span><strong>{stats.highestBuyPrice ? `₹${Number(stats.highestBuyPrice).toLocaleString('en-IN')}` : '-'}</strong></div>
              <div><span>Fav Captain</span><strong>{stats.favoriteCaptain || '-'}</strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AuctionStoreModal({
  user,
  authToken,
  onClose,
  onUserUpdated,
  onOpenItems
}) {
  const [storeTab, setStoreTab] = useState('mallets');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [previewMode, setPreviewMode] = useState(null); // null | 'normal' | 'super'
  const [previewRunKey, setPreviewRunKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');

  if (!user) return null;
  const coins = Number(user.coins || 0);
  const isAdminOwner = String(user.email || '').trim().toLowerCase() === 'karthik.hamsanarayanan@gmail.com';
  const ownedItems = Array.isArray(user.ownedItems) ? user.ownedItems : ['default'];
  const ownsThor = isAdminOwner || ownedItems.includes('thor_mallet');
  const price = 250;
  const canAfford = coins >= price;

  async function handleBuy(itemId) {
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const res = await fetch('/api/auction/store/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ itemId })
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'Purchase failed.' }));
      if (!data.ok) {
        setErr(data.error || 'Could not complete purchase.');
        return;
      }
      onUserUpdated?.(data.user, null);
      setNotice("Purchased & equipped Thor's Thunder Mallet! Switch anytime in Profile -> Items.");
    } finally {
      setBusy(false);
    }
  }

  function triggerPreview(mode) {
    setPreviewMode(mode);
    setPreviewRunKey((k) => k + 1);
  }

  const STORE_TABS = [
    { id: 'mallets', label: '🔨 Mallets' },
    { id: 'themes', label: '🎨 Themes' },
    { id: 'celebrations', label: '🎉 Effects' },
    { id: 'badges', label: '🏅 Badges' }
  ];

  const COMING_SOON_BY_TAB = {
    themes: [
      { icon: '🏟️', title: 'Wankhede Floodlight Arena', desc: 'Golden stadium floodlight table skin & emerald pitch felt.' },
      { icon: '🌌', title: 'Asgardian Bifrost Table', desc: 'Deep cosmic indigo table with glowing rune rim.' }
    ],
    celebrations: [
      { icon: '🎆', title: 'IPL Trophy Fireworks', desc: 'Full-screen golden pyrotechnics on blockbuster wins.' },
      { icon: '🔥', title: 'Blazing Sixer Trail', desc: 'Flaming ember burst when you outbid a rival.' }
    ],
    badges: [
      { icon: '👑', title: 'Auction Mogul Flair', desc: 'Animated gold crown emblem beside your team name.' },
      { icon: '⚡', title: 'Thunderbolt Crest', desc: 'Electric blue animated crest in live rooms & standings.' }
    ]
  };

  return (
    <div className="ag-modal-bg" style={{ zIndex: 112 }} onClick={onClose}>
      <div
        className="ag-card ag-profile-modal"
        style={{ maxWidth: 620, width: '94vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="ag-tag ag-tag-cyan">🛒 AUCTION STORE</div>
            <span className="ag-coin-pill">🪙 {coins} Coins</span>
          </div>
          <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close store">✕</button>
        </div>

        <div
          role="tablist"
          aria-label="Store categories"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 4,
            padding: 4,
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.18)',
            marginBottom: 14
          }}
        >
          {STORE_TABS.map((t) => {
            const active = storeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStoreTab(t.id);
                  setSelectedItemId(null);
                  setPreviewMode(null);
                }}
                style={{
                  padding: '8px 6px',
                  borderRadius: 9,
                  border: active ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid transparent',
                  background: active
                    ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.24), rgba(37, 99, 235, 0.22))'
                    : 'transparent',
                  color: active ? '#e0f2fe' : '#94a3b8',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  transition: 'all 150ms ease'
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {storeTab === 'mallets' && selectedItemId !== 'thor_mallet' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <button
              type="button"
              onClick={() => { setSelectedItemId('thor_mallet'); setPreviewMode(null); }}
              style={{
                textAlign: 'left',
                padding: 16,
                borderRadius: 16,
                background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(30, 58, 138, 0.35))',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 8px 24px rgba(29, 78, 216, 0.18)',
                transition: 'transform 140ms ease, border-color 140ms ease'
              }}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.06em', color: '#7dd3fc' }}>MYTHIC SKIN</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: ownsThor ? 'rgba(34, 197, 94, 0.18)' : 'rgba(251, 191, 36, 0.18)',
                    color: ownsThor ? '#86efac' : '#fde68a',
                    border: ownsThor ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(251, 191, 36, 0.4)'
                  }}
                >
                  {ownsThor ? '✓ Owned' : `🪙 ${price}`}
                </span>
              </div>

              <div
                style={{
                  width: 96,
                  height: 76,
                  borderRadius: 14,
                  background: 'radial-gradient(circle, rgba(56,189,248,0.22), rgba(15,23,42,0.5))',
                  border: '1px solid rgba(56,189,248,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ThorMalletIcon size={76} />
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#e0f2fe' }}>⚡ Thor&apos;s Thunder Mallet</div>
                <div className="ag-muted-xs" style={{ marginTop: 3 }}>Tap to view details &amp; live preview</div>
              </div>
            </button>

            <div
              style={{
                padding: 16,
                borderRadius: 16,
                background: 'rgba(15, 23, 42, 0.55)',
                border: '1px dashed rgba(148, 163, 184, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                textAlign: 'center',
                minHeight: 190
              }}
            >
              <div style={{ fontSize: '2rem', opacity: 0.75 }}>🏆</div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#cbd5e1' }}>Golden Trophy Gavel</div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: 'rgba(148,163,184,0.12)', color: '#94a3b8' }}>
                COMING SOON
              </span>
              <div className="ag-muted-xs">More custom auction mallets dropping soon!</div>
            </div>
          </div>
        )}

        {storeTab === 'mallets' && selectedItemId === 'thor_mallet' && (
          <div className="ag-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="ag-btn"
                style={{ padding: '5px 12px', fontSize: '0.78rem', background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(148,163,184,0.28)', color: '#cbd5e1' }}
                onClick={() => { setSelectedItemId(null); setPreviewMode(null); }}
              >
                ← Back to Mallets
              </button>
              <span style={{ fontSize: '0.74rem', color: '#7dd3fc', fontWeight: 700 }}>VISIBLE TO ALL ROOM PLAYERS</span>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: 'linear-gradient(135deg, rgba(15,23,42,0.92), rgba(29,78,216,0.28))',
                border: '1px solid rgba(56,189,248,0.42)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: 82,
                    height: 68,
                    borderRadius: 12,
                    background: 'radial-gradient(circle, rgba(56,189,248,0.24), rgba(15,23,42,0.65))',
                    border: '1px solid rgba(56,189,248,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <ThorMalletIcon size={66} />
                </div>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontWeight: 800, fontSize: '1.08rem', color: '#e0f2fe' }}>⚡ Thor&apos;s Thunder Mallet</div>
                  <p className="ag-muted-xs" style={{ marginTop: 4, lineHeight: 1.45 }}>
                    Replaces the classic wooden gavel with forged Uru Mjolnir! Sparks on 1-2-3 normal buys, and unleashes a 9-spin sky-lightning charge + 1s full-screen dark-blue thunder explosion on Super Buys.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14, alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="ag-btn ag-btn-cyan"
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                    onClick={() => triggerPreview('normal')}
                  >
                    ▶ Preview Normal
                  </button>
                  <button
                    type="button"
                    className="ag-btn"
                    style={{
                      padding: '8px 12px',
                      fontSize: '0.8rem',
                      background: 'linear-gradient(135deg, rgba(37,99,235,0.45), rgba(29,78,216,0.55))',
                      border: '1px solid rgba(96,165,250,0.6)',
                      color: '#eff6ff'
                    }}
                    onClick={() => triggerPreview('super')}
                  >
                    ⚡ Preview Super Buy
                  </button>
                </div>

                {ownsThor ? (
                  <button type="button" className="ag-btn ag-btn-gold" onClick={() => onOpenItems?.()}>
                    Equip in Profile → Items
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ag-btn ag-btn-gold"
                    disabled={busy || !canAfford}
                    onClick={() => handleBuy('thor_mallet')}
                  >
                    {busy ? 'Buying...' : canAfford ? `Buy · ${price} 🪙` : `Need ${price} 🪙`}
                  </button>
                )}
              </div>
            </div>

            {previewMode && (
              <div
                style={{
                  borderRadius: 14,
                  padding: '16px 12px',
                  background: 'radial-gradient(circle at 50% 35%, #172554 0%, #0b1120 70%, #050814 100%)',
                  border: '1px solid rgba(56,189,248,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 195
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: '#93c5fd', textTransform: 'uppercase' }}>
                  {previewMode === 'super' ? '⚡ Live Super Buy Preview (9-Spin Charge + Thunder)' : '🔨 Live Normal Buy Preview (1-2-3 Sparks)'}
                </div>
                <ThorMalletSold key={`${previewMode}-${previewRunKey}`} isSuper={previewMode === 'super'} />
              </div>
            )}
          </div>
        )}

        {storeTab !== 'mallets' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            {(COMING_SOON_BY_TAB[storeTab] || []).map((card) => (
              <div
                key={card.title}
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px dashed rgba(148, 163, 184, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>{card.icon}</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'rgba(148,163,184,0.14)', color: '#94a3b8' }}>
                    COMING SOON
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#e2e8f0', marginTop: 2 }}>{card.title}</div>
                <div className="ag-muted-xs">{card.desc}</div>
              </div>
            ))}
          </div>
        )}

        {err && <div className="ag-error" style={{ marginTop: 10 }}>{err}</div>}
        {notice && <div className="ag-notice-ok" style={{ marginTop: 10 }}>{notice}</div>}
      </div>
    </div>
  );
}
