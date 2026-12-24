import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const ADMIN_APPROVAL_EMAIL = 'karthik.hamsanarayanan@gmail.com';
export const TEAM_RENAME_COST_COINS = 100;
export const MIN_GAMES_FOR_BADGE = 10;
export const TOURNAMENT_CHAMPION_COINS = 10;
export const ORANGE_CAP_COINS = 5;
export const PURPLE_CAP_COINS = 5;
export const POTT_COINS = 5;
export const STORE_ITEMS = [
  {
    id: 'thor_mallet',
    name: "Thor's Thunder Mallet",
    category: 'mallet',
    price: 250,
    description: 'Mjolnir 3-hit Uru hammer strike with sparks, plus a fast spin & 1s full-screen dark-blue thunder on big buys.'
  }
];

export function resolveOwnedItems(user) {
  const owned = new Set(Array.isArray(user?.ownedItems) ? user.ownedItems : []);
  owned.add('default');
  if (normalizeEmail(user?.email) === normalizeEmail(ADMIN_APPROVAL_EMAIL)) {
    for (const item of STORE_ITEMS) {
      owned.add(item.id);
    }
  }
  return Array.from(owned);
}

export function resolveEquippedMallet(user, ownedItems = resolveOwnedItems(user)) {
  const eq = String(user?.equippedMallet || 'default');
  return eq === 'thor_mallet' && ownedItems.includes('thor_mallet') ? 'thor_mallet' : 'default';
}

const USERS_NODE = 'auction_users';
const AVATARS_NODE = 'auction_avatars';
const PENDING_OTP_NODE = 'auction_pending_otp';
const RESET_TOKENS_NODE = 'auction_reset_tokens';
const EMAIL_FAILURES_NODE = 'auction_email_failures';
const MAX_EMAIL_FAILURES = 2;
const MAX_OTP_SENDS_PER_WINDOW = 2;

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const SESSION_TTL = '30d';

const memoryUsers = new Map();
const memoryAvatars = new Map();
const memoryPendingOtp = new Map();
const memoryResetTokens = new Map();
const memoryEmailFailures = new Map();

function getJwtSecret() {
  return process.env.AUCTION_JWT_SECRET || process.env.JWT_SECRET || 'knaray_auction_fallback_secret_v3';
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function makeEmailKey(email) {
  const norm = normalizeEmail(email);
  return crypto.createHash('sha256').update(norm).digest('hex').slice(0, 28);
}

export function sanitizeTeamName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, 22);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function computeWinPercent(stats = {}) {
  const played = Number(stats.gamesPlayed || 0);
  if (played <= 0) return 0;
  return Math.round((Number(stats.wins || 0) / played) * 1000) / 10;
}

export function resolveAuctioneerBadge(stats = {}) {
  const played = Number(stats.gamesPlayed || 0);
  if (played < MIN_GAMES_FOR_BADGE) return null;
  const winPct = computeWinPercent(stats);
  if (winPct >= 80) return { label: 'Grandmaster', tier: 'grandmaster' };
  if (winPct >= 65) return { label: 'Mastermind', tier: 'mastermind' };
  if (winPct >= 50) return { label: 'Pro Auctioneer', tier: 'pro' };
  if (winPct >= 25) return { label: 'Sasta Auctioneer', tier: 'sasta' };
  if (winPct >= 10) return { label: 'Noob Auctioneer', tier: 'noob' };
  return { label: 'Benchwarmer', tier: 'bench' };
}

export function computeCoinsForRank({ rank, totalScore, teamCount, disqualified }) {
  if (disqualified || !rank || rank < 1) return 0;
  const count = Number(teamCount || 0);
  if (count <= 2) return 0;
  if (count === 3 && rank !== 1) return 0;
  if (rank > 3) return 0;

  const score = Number(totalScore || 0);
  let tierIdx = 4;
  if (score > 1000) tierIdx = 0;
  else if (score >= 950) tierIdx = 1;
  else if (score >= 900) tierIdx = 2;
  else if (score >= 850) tierIdx = 3;

  if (rank === 1) return [25, 22, 20, 17, 14][tierIdx];
  if (rank === 2) return [15, 13, 11, 9, 7][tierIdx];
  return [9, 8, 6, 5, 4][tierIdx];
}

export function computeTournamentCoinBonuses({ teamId, teamCount, disqualified, season }) {
  if (disqualified || !teamId || !season || Number(teamCount || 0) <= 2) {
    return { total: 0, champion: 0, orangeCap: 0, purpleCap: 0, pott: 0, reasons: [] };
  }
  const champion = season?.champion?.teamId === teamId ? TOURNAMENT_CHAMPION_COINS : 0;
  const orangeCap = season?.awards?.orangeCap?.teamId === teamId ? ORANGE_CAP_COINS : 0;
  const purpleCap = season?.awards?.purpleCap?.teamId === teamId ? PURPLE_CAP_COINS : 0;
  const pott = season?.awards?.playerOfTournament?.teamId === teamId ? POTT_COINS : 0;
  const reasons = [];
  if (champion > 0) reasons.push(`🏆 Champion (+${champion})`);
  if (orangeCap > 0) reasons.push(`🧡 Orange Cap (+${orangeCap})`);
  if (purpleCap > 0) reasons.push(`💜 Purple Cap (+${purpleCap})`);
  if (pott > 0) reasons.push(`🌟 POTT (+${pott})`);
  return {
    total: champion + orangeCap + purpleCap + pott,
    champion,
    orangeCap,
    purpleCap,
    pott,
    reasons
  };
}

export function computeMatchCoinBreakdown({ teamId, rank, totalScore, teamCount, disqualified, season }) {
  const rankCoins = computeCoinsForRank({ rank, totalScore, teamCount, disqualified });
  const tourney = computeTournamentCoinBonuses({ teamId, teamCount, disqualified, season });
  return {
    rankCoins,
    tournamentCoins: tourney.total,
    tournamentCoinReasons: tourney.reasons,
    totalCoins: rankCoins + tourney.total
  };
}

function defaultStats() {
  return {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    quits: 0,
    podium2: 0,
    podium3: 0,
    totalCoinsEarned: 0,
    bestScore: 0,
    totalScoreSum: 0,
    curWinStreak: 0,
    bestWinStreak: 0,
    highestBuyPrice: 0,
    captainCounts: {}
  };
}

export function buildPublicUser(user) {
  if (!user) return null;
  const stats = { ...defaultStats(), ...(user.stats || {}) };
  const gamesPlayed = Number(stats.gamesPlayed || 0);
  const winPct = computeWinPercent(stats);
  const avgScore = gamesPlayed > 0 ? Math.round((Number(stats.totalScoreSum || 0) / gamesPlayed) * 10) / 10 : 0;
  let favoriteCaptain = null;
  let topCapCount = 0;
  for (const [capName, cnt] of Object.entries(stats.captainCounts || {})) {
    if (Number(cnt || 0) > topCapCount) {
      topCapCount = Number(cnt || 0);
      favoriteCaptain = capName;
    }
  }
  const badge = resolveAuctioneerBadge(stats);
  const ownedItems = resolveOwnedItems(user);
  const equippedMallet = resolveEquippedMallet(user, ownedItems);
  return {
    emailKey: user.emailKey,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    teamName: user.teamName,
    status: user.status,
    coins: Number(user.coins || 0),
    ownedItems,
    equippedMallet,
    sessionSig: user.activeSessionId ? String(user.activeSessionId).slice(-10) : null,
    hasAvatar: Boolean(user.avatarUpdatedAt),
    avatarVersion: user.avatarUpdatedAt || 0,
    badge,
    stats: {
      gamesPlayed,
      wins: Number(stats.wins || 0),
      losses: Number(stats.losses || 0),
      quits: Number(stats.quits || 0),
      podium2: Number(stats.podium2 || 0),
      podium3: Number(stats.podium3 || 0),
      winPct,
      totalCoinsEarned: Number(stats.totalCoinsEarned || 0),
      bestScore: Number(stats.bestScore || 0),
      avgScore,
      curWinStreak: Number(stats.curWinStreak || 0),
      bestWinStreak: Number(stats.bestWinStreak || 0),
      highestBuyPrice: Number(stats.highestBuyPrice || 0),
      favoriteCaptain
    }
  };
}

function parseDeviceLabel(userAgent = '') {
  const ua = String(userAgent || '');
  if (!ua) return 'another device';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android Mobile';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux PC';
  return 'another device';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createAccountService(getRtdb = () => null, { getTransporter = () => null } = {}) {
  async function readNode(nodePath, memMap, key) {
    const rtdb = getRtdb();
    if (!rtdb) return memMap.get(key) || null;
    const res = await rtdb.getWithEtag(`${nodePath}/${key}`);
    return res.exists ? res.data : null;
  }

  async function writeNode(nodePath, memMap, key, val) {
    const rtdb = getRtdb();
    if (!rtdb) {
      if (val === null) memMap.delete(key);
      else memMap.set(key, structuredClone(val));
      return val;
    }
    if (val === null) {
      await rtdb.remove(`${nodePath}/${key}`);
      return null;
    }
    await rtdb.set(`${nodePath}/${key}`, val);
    return val;
  }

  async function listAllUsers() {
    const rtdb = getRtdb();
    if (!rtdb) return Array.from(memoryUsers.values()).map((u) => structuredClone(u));
    const res = await rtdb.getWithEtag(USERS_NODE);
    if (!res.exists || !res.data || typeof res.data !== 'object') return [];
    return Object.values(res.data).filter(Boolean);
  }

  async function runUserTx(emailKey, mutator) {
    const rtdb = getRtdb();
    if (!rtdb) {
      const cur = memoryUsers.get(emailKey);
      if (!cur) return { error: 'Account not found.', status: 404 };
      const draft = structuredClone(cur);
      const res = await mutator(draft);
      if (res?.error) return res;
      memoryUsers.set(emailKey, draft);
      return { user: draft, ...res };
    }

    for (let attempt = 0; attempt < 6; attempt++) {
      const snap = await rtdb.getWithEtag(`${USERS_NODE}/${emailKey}`);
      if (!snap.exists || !snap.data) return { error: 'Account not found.', status: 404 };
      const draft = structuredClone(snap.data);
      const res = await mutator(draft);
      if (res?.error) return res;
      const putRes = await rtdb.putWithEtag(`${USERS_NODE}/${emailKey}`, draft, snap.etag);
      if (!putRes.preconditionFailed) {
        return { user: draft, ...res };
      }
    }
    return { error: 'Could not update profile due to concurrent update. Please try again.', status: 409 };
  }

  function signSessionToken(user) {
    return jwt.sign(
      {
        uid: user.emailKey,
        email: user.email,
        teamName: user.teamName,
        tv: Number(user.tokenVersion || 1),
        sid: user.activeSessionId || null
      },
      getJwtSecret(),
      { expiresIn: SESSION_TTL }
    );
  }

  function verifySessionToken(token) {
    if (!token) return null;
    try {
      return jwt.verify(token, getJwtSecret());
    } catch {
      return null;
    }
  }

  function readSessionFromRequest(req) {
    const authHdr = String(req?.headers?.authorization || '');
    const bearer = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : null;
    const token = bearer || req?.cookies?.auction_user_token || req?.body?.authToken || null;
    const decoded = verifySessionToken(token);
    if (!decoded?.uid) return null;
    return {
      emailKey: decoded.uid,
      tv: Number(decoded.tv || 1),
      sid: decoded.sid || null
    };
  }

  async function isEmailSuppressed(email) {
    const clean = normalizeEmail(email);
    if (!clean || clean === normalizeEmail(ADMIN_APPROVAL_EMAIL)) return null;
    const key = makeEmailKey(clean);
    const rec = await readNode(EMAIL_FAILURES_NODE, memoryEmailFailures, key);
    if (rec && (rec.blocked || Number(rec.count || 0) >= MAX_EMAIL_FAILURES)) {
      return rec;
    }
    return null;
  }

  async function recordEmailFailure(email, err) {
    const clean = normalizeEmail(email);
    if (!clean || clean === normalizeEmail(ADMIN_APPROVAL_EMAIL)) return null;
    const key = makeEmailKey(clean);
    const existing = await readNode(EMAIL_FAILURES_NODE, memoryEmailFailures, key);
    const nextCount = Number(existing?.count || 0) + 1;
    const rec = {
      emailKey: key,
      count: nextCount,
      blocked: nextCount >= MAX_EMAIL_FAILURES,
      lastCode: String(err?.responseCode || err?.code || '').slice(0, 24),
      lastError: String(err?.response || err?.message || 'SMTP delivery failed').slice(0, 180),
      lastFailedAt: Date.now()
    };
    await writeNode(EMAIL_FAILURES_NODE, memoryEmailFailures, key, rec);
    return rec;
  }

  async function clearEmailFailure(email) {
    const clean = normalizeEmail(email);
    if (!clean || clean === normalizeEmail(ADMIN_APPROVAL_EMAIL)) return;
    const key = makeEmailKey(clean);
    const existing = await readNode(EMAIL_FAILURES_NODE, memoryEmailFailures, key);
    if (existing) {
      await writeNode(EMAIL_FAILURES_NODE, memoryEmailFailures, key, null);
    }
  }

  async function sendMailSafe({ to, subject, html, trackFailure = true }) {
    const cleanTo = normalizeEmail(to);
    if (trackFailure) {
      const suppressed = await isEmailSuppressed(cleanTo);
      if (suppressed) {
        return {
          sent: false,
          blocked: true,
          error: 'Email delivery to this address is paused after repeated failures (inbox may be full or unreachable). Please use a different email address.'
        };
      }
    }

    const transporter = typeof getTransporter === 'function' ? getTransporter() : getTransporter;
    if (!transporter) {
      console.log(`[AUCTION EMAIL DEV PREVIEW] to=${to} | subject=${subject}`);
      return { sent: false, devPreview: true };
    }

    try {
      await transporter.sendMail({
        from: `"IPL Prime Auction" <${ADMIN_APPROVAL_EMAIL}>`,
        to,
        subject,
        html
      });
      if (trackFailure) await clearEmailFailure(cleanTo);
      return { sent: true };
    } catch (err) {
      if (trackFailure) {
        const rec = await recordEmailFailure(cleanTo, err);
        if (rec?.blocked) {
          console.warn(`[AUCTION EMAIL SUPPRESSED] key=${rec.emailKey} after ${rec.count} failures (${rec.lastCode || 'ERR'})`);
          return {
            sent: false,
            blocked: true,
            error: 'Could not deliver email to this address after 2 attempts. No more emails will be sent to it - please check inbox storage or use a different email.'
          };
        }
      }
      throw err;
    }
  }

  async function registerStart({ firstName, lastName, teamName, email, password }) {
    const cleanFirst = String(firstName || '').trim().slice(0, 30);
    const cleanLast = String(lastName || '').trim().slice(0, 30);
    const cleanTeam = sanitizeTeamName(teamName);
    const cleanEmail = normalizeEmail(email);
    const rawPass = String(password ?? '');

    if (!cleanFirst || !cleanLast) return { error: 'Please enter your first name and last name.' };
    if (!cleanTeam || cleanTeam.length < 2) return { error: 'Please choose a Team Name (2 to 22 characters).' };
    if (!isValidEmail(cleanEmail)) return { error: 'Please enter a valid email address.' };
    if (!rawPass) return { error: 'Please enter a password.' };

    const emailKey = makeEmailKey(cleanEmail);
    const existing = await readNode(USERS_NODE, memoryUsers, emailKey);
    if (existing) {
      if (existing.status === 'PENDING_ADMIN') {
        return { error: 'This email is already registered and waiting for admin approval.' };
      }
      if (existing.status === 'APPROVED') {
        return { error: 'An account with this email already exists. Please log in.' };
      }
    }

    const allUsers = await listAllUsers();
    const teamTaken = allUsers.some(
      (u) => u.emailKey !== emailKey && u.status !== 'REJECTED' && String(u.teamName || '').toLowerCase() === cleanTeam.toLowerCase()
    );
    if (teamTaken) {
      return { error: `Team Name "${cleanTeam}" is already taken by another player.` };
    }

    const existingPending = await readNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey);
    const activePending = existingPending && existingPending.expiresAt > Date.now() ? existingPending : null;
    const prevSendCount = Number(activePending?.sendCount || 0);
    if (activePending && prevSendCount >= MAX_OTP_SENDS_PER_WINDOW) {
      return { error: 'OTP was already sent twice recently. Check your inbox/spam (or storage space) and wait 10 minutes before trying again.' };
    }

    const suppressed = await isEmailSuppressed(cleanEmail);
    if (suppressed) {
      return { error: 'Email delivery to this address is paused after repeated failures (inbox may be full or unreachable). Please use a different email address.' };
    }

    const otp = String(crypto.randomInt(1000, 10000));
    const passwordHash = await bcrypt.hash(rawPass, 10);
    const otpHash = await bcrypt.hash(otp, 6);

    await writeNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey, {
      emailKey,
      email: cleanEmail,
      firstName: cleanFirst,
      lastName: cleanLast,
      teamName: cleanTeam,
      passwordHash,
      otpHash,
      attempts: 0,
      sendCount: prevSendCount + 1,
      expiresAt: Date.now() + OTP_TTL_MS,
      createdAt: Date.now()
    });

    const mailRes = await sendMailSafe({
      to: cleanEmail,
      subject: `Your Auction Game OTP Code: ${otp}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:12px;">
          <h2 style="color:#fbbf24;margin-top:0;">IPL Prime Auction - Verify Your Email</h2>
          <p>Hi ${escapeHtml(cleanFirst)},</p>
          <p>Use this 4-digit OTP to complete registration for team <strong>${escapeHtml(cleanTeam)}</strong>:</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;padding:16px;background:#1e293b;border:1px solid #fbbf24;border-radius:10px;color:#fbbf24;margin:18px 0;">
            ${otp}
          </div>
          <p style="color:#94a3b8;font-size:13px;">This code expires in 10 minutes.</p>
        </div>
      `
    }).catch((err) => {
      console.error('OTP email error:', err?.message || err);
      return { error: 'Failed to send OTP email. Check server mail setup.' };
    });

    if (mailRes?.blocked) return { error: mailRes.error, status: 400 };
    if (mailRes?.error) return { error: mailRes.error, status: 500 };

    return {
      ok: true,
      email: cleanEmail,
      teamName: cleanTeam,
      message: mailRes?.devPreview
        ? `Dev mode OTP generated (check server console): ${otp}`
        : `A 4-digit OTP has been sent to ${cleanEmail}.`
    };
  }

  async function verifyOtp({ email, otp, baseUrl }) {
    const cleanEmail = normalizeEmail(email);
    const cleanOtp = String(otp || '').trim();
    if (!isValidEmail(cleanEmail) || !/^\d{4}$/.test(cleanOtp)) {
      return { error: 'Enter your email and the 4-digit OTP code.' };
    }

    const emailKey = makeEmailKey(cleanEmail);
    const pending = await readNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey);
    if (!pending) {
      return { error: 'No pending OTP found. Please register again.' };
    }
    if (Date.now() > Number(pending.expiresAt || 0)) {
      await writeNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey, null);
      return { error: 'OTP expired. Please register again to get a fresh 4-digit OTP.' };
    }
    if (Number(pending.attempts || 0) >= 6) {
      await writeNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey, null);
      return { error: 'Too many invalid OTP attempts. Please register again.' };
    }

    const matched = await bcrypt.compare(cleanOtp, pending.otpHash);
    if (!matched) {
      await writeNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey, {
        ...pending,
        attempts: Number(pending.attempts || 0) + 1
      });
      return { error: 'Incorrect 4-digit OTP. Please check your email and try again.' };
    }

    const approvalToken = crypto.randomBytes(24).toString('hex');
    const userDoc = {
      emailKey,
      email: pending.email,
      firstName: pending.firstName,
      lastName: pending.lastName,
      teamName: pending.teamName,
      passwordHash: pending.passwordHash,
      status: 'PENDING_ADMIN',
      approvalToken,
      tokenVersion: 1,
      coins: 0,
      avatarUpdatedAt: 0,
      stats: defaultStats(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await writeNode(USERS_NODE, memoryUsers, emailKey, userDoc);
    await writeNode(PENDING_OTP_NODE, memoryPendingOtp, emailKey, null);

    const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
    const approveUrl = `${cleanBase}/api/auction/auth/admin-decision?emailKey=${encodeURIComponent(emailKey)}&action=approve&token=${encodeURIComponent(approvalToken)}`;
    const rejectUrl = `${cleanBase}/api/auction/auth/admin-decision?emailKey=${encodeURIComponent(emailKey)}&action=reject&token=${encodeURIComponent(approvalToken)}`;

    await sendMailSafe({
      to: ADMIN_APPROVAL_EMAIL,
      subject: `Auction Game Access Request: ${pending.firstName} ${pending.lastName} (${pending.teamName})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:12px;">
          <h2 style="color:#fbbf24;margin-top:0;">New Auction Player Registration</h2>
          <p><strong>First Name:</strong> ${escapeHtml(pending.firstName)}</p>
          <p><strong>Last Name:</strong> ${escapeHtml(pending.lastName)}</p>
          <p><strong>Team Name:</strong> ${escapeHtml(pending.teamName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(pending.email)}</p>
          <p><strong>Email OTP Status:</strong> Verified</p>
          <hr style="border-color:#334155;margin:20px 0;" />
          <p>Approve this user to let them log in and play IPL Prime Auction:</p>
          <div style="margin-top:16px;">
            <a href="${approveUrl}" style="display:inline-block;padding:12px 24px;background:#16a34a;color:#ffffff;font-weight:bold;text-decoration:none;border-radius:8px;margin-right:12px;">Approve Player</a>
            <a href="${rejectUrl}" style="display:inline-block;padding:12px 20px;background:#dc2626;color:#ffffff;font-weight:bold;text-decoration:none;border-radius:8px;">Reject</a>
          </div>
        </div>
      `
    }).catch((err) => {
      console.error('Admin approval email error:', err?.message || err);
    });

    return {
      ok: true,
      pendingApproval: true,
      message: 'Your request has been sent to the admin. Once approved, you shall be able to log in.'
    };
  }

  async function processAdminDecision({ emailKey, action, token, baseUrl }) {
    const cleanKey = String(emailKey || '').trim();
    const cleanToken = String(token || '').trim();
    const act = action === 'reject' ? 'reject' : action === 'approve' ? 'approve' : null;
    if (!cleanKey || !cleanToken || !act) {
      return { ok: false, html: '<h2>Invalid or incomplete approval link.</h2>', status: 400 };
    }

    const user = await readNode(USERS_NODE, memoryUsers, cleanKey);
    if (!user) {
      return { ok: false, html: '<h2>User account not found.</h2>', status: 404 };
    }
    if (!user.approvalToken || user.approvalToken !== cleanToken) {
      const msg = user.status === 'APPROVED'
        ? `${escapeHtml(user.teamName)} (${escapeHtml(user.email)}) is already approved.`
        : 'Approval link already used or expired.';
      return { ok: user.status === 'APPROVED', html: `<h2>${msg}</h2>`, status: 200 };
    }

    const nextStatus = act === 'approve' ? 'APPROVED' : 'REJECTED';
    await writeNode(USERS_NODE, memoryUsers, cleanKey, {
      ...user,
      status: nextStatus,
      approvalToken: null,
      approvedAt: nextStatus === 'APPROVED' ? Date.now() : null,
      updatedAt: Date.now()
    });

    if (nextStatus === 'APPROVED') {
      const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
      const playUrl = `${cleanBase}/auction_game`;
      await sendMailSafe({
        to: user.email,
        subject: `Approved! Welcome to IPL Prime Auction (${user.teamName})`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:12px;">
            <h2 style="color:#4ade80;margin-top:0;">You're Approved to Play!</h2>
            <p>Hi ${escapeHtml(user.firstName)},</p>
            <p>The admin has approved your account for team <strong>${escapeHtml(user.teamName)}</strong>.</p>
            <p>You can now log in using your email (<strong>${escapeHtml(user.email)}</strong>) or team name and password.</p>
            <a href="${playUrl}" style="display:inline-block;margin-top:14px;padding:12px 24px;background:#f59e0b;color:#111827;font-weight:bold;text-decoration:none;border-radius:8px;">Open Auction Game</a>
          </div>
        `
      }).catch(() => {});
    }

    return {
      ok: true,
      status: 200,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:40px auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:12px;text-align:center;">
          <h2 style="color:${nextStatus === 'APPROVED' ? '#4ade80' : '#f87171'};">
            ${nextStatus === 'APPROVED' ? 'Player Approved' : 'Player Rejected'}
          </h2>
          <p><strong>${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</strong> (${escapeHtml(user.teamName)})</p>
          <p style="color:#94a3b8;">${escapeHtml(user.email)}</p>
          <p>${nextStatus === 'APPROVED' ? 'They can now log in and play the Auction Game.' : 'Access has been declined.'}</p>
        </div>
      `
    };
  }

  async function login({
    identifier,
    email,
    password,
    deviceId = null,
    userAgent = '',
    forceTakeover = false,
    findActiveRoom = null
  }) {
    const rawId = String(identifier || email || '').trim();
    const rawPass = String(password ?? '');
    if (!rawId || !rawPass) {
      return { error: 'Please enter your email (or team name) and password.' };
    }

    let user = null;
    if (isValidEmail(rawId)) {
      user = await readNode(USERS_NODE, memoryUsers, makeEmailKey(rawId));
    } else {
      const all = await listAllUsers();
      user = all.find((u) => String(u.teamName || '').toLowerCase() === rawId.toLowerCase()) || null;
    }

    if (!user) return { error: 'Invalid email/username or password.' };

    const passOk = await bcrypt.compare(rawPass, user.passwordHash);
    if (!passOk) return { error: 'Invalid email/username or password.' };

    if (user.status === 'PENDING_ADMIN') {
      return {
        error: 'Your account is waiting for admin approval. You can log in once approved.',
        pendingApproval: true
      };
    }
    if (user.status !== 'APPROVED') {
      return { error: 'Your registration was declined by the admin.' };
    }

    const cleanDeviceId = String(deviceId || '').trim().slice(0, 64) || null;
    const deviceLabel = parseDeviceLabel(userAgent);
    const activeRoom = typeof findActiveRoom === 'function'
      ? await findActiveRoom(user.emailKey).catch(() => null)
      : null;
    const isDifferentDevice = !cleanDeviceId || !user.activeDeviceId || user.activeDeviceId !== cleanDeviceId;
    const hasOtherActiveSession = Boolean(user.activeSessionId && isDifferentDevice);

    if (!forceTakeover && hasOtherActiveSession) {
      const otherDev = user.activeDeviceLabel || 'another device';
      const msg = activeRoom
        ? `Your account is currently playing in Room ${activeRoom.roomId} on ${otherDev}. Continuing here will remove your game from that device and resume it on this device.`
        : `Your account is currently logged in on ${otherDev}. Continuing here will sign out the other device and return it to the login screen.`;
      return {
        ok: false,
        status: 200,
        sessionConflict: true,
        inActiveGame: Boolean(activeRoom),
        activeRoom,
        otherDevice: otherDev,
        error: msg
      };
    }

    const nextSessionId = crypto.randomBytes(16).toString('hex');
    const now = Date.now();
    const txRes = await runUserTx(user.emailKey, (draft) => {
      draft.tokenVersion = Number(draft.tokenVersion || 1) + 1;
      draft.activeSessionId = nextSessionId;
      draft.activeDeviceId = cleanDeviceId || nextSessionId;
      draft.activeDeviceLabel = deviceLabel;
      draft.activeSessionAt = now;
      draft.updatedAt = now;
    });
    if (txRes.error) return txRes;

    const token = signSessionToken(txRes.user);
    return {
      ok: true,
      token,
      nextSessionId,
      user: buildPublicUser(txRes.user)
    };
  }

  async function logout({ emailKey, sid } = {}) {
    if (!emailKey) return { ok: true };
    await runUserTx(emailKey, (draft) => {
      if (sid && draft.activeSessionId && draft.activeSessionId !== sid) {
        return { noChange: true };
      }
      draft.activeSessionId = null;
      draft.activeDeviceId = null;
      draft.activeDeviceLabel = null;
      draft.updatedAt = Date.now();
    }).catch(() => {});
    return { ok: true };
  }

  async function forgotPassword({ email, baseUrl }) {
    const cleanEmail = normalizeEmail(email);
    if (!isValidEmail(cleanEmail)) return { error: 'Please enter a valid email address.' };

    const emailKey = makeEmailKey(cleanEmail);
    const user = await readNode(USERS_NODE, memoryUsers, emailKey);
    if (!user || user.status !== 'APPROVED') {
      // Do not reveal account existence strongly, or guide clearly if pending
      if (user?.status === 'PENDING_ADMIN') {
        return { error: 'Your account is still awaiting admin approval before password reset.' };
      }
      return { ok: true, message: 'If that approved email is registered, a password reset link has been sent.' };
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    await writeNode(RESET_TOKENS_NODE, memoryResetTokens, resetToken, {
      emailKey,
      email: user.email,
      expiresAt: Date.now() + RESET_TTL_MS
    });

    const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
    const resetUrl = `${cleanBase}/auction_game?resetToken=${encodeURIComponent(resetToken)}`;

    const mailRes = await sendMailSafe({
      to: user.email,
      subject: 'Reset Your Auction Game Password',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:12px;">
          <h2 style="color:#fbbf24;margin-top:0;">Password Reset Request</h2>
          <p>Hi ${escapeHtml(user.firstName)},</p>
          <p>Click the button below to choose a new password for team <strong>${escapeHtml(user.teamName)}</strong>:</p>
          <a href="${resetUrl}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#f59e0b;color:#111827;font-weight:bold;text-decoration:none;border-radius:8px;">Reset Password</a>
          <p style="color:#94a3b8;font-size:13px;">This link expires in 30 minutes.</p>
        </div>
      `
    }).catch((err) => {
      console.error('Reset email error:', err?.message || err);
      return { error: 'Failed to send reset email.' };
    });

    if (mailRes?.blocked) return { error: mailRes.error, status: 400 };
    if (mailRes?.error) return { error: mailRes.error, status: 500 };

    return {
      ok: true,
      message: mailRes?.devPreview
        ? `Dev reset link ready (check console): ${resetUrl}`
        : `Password reset link sent to ${user.email}.`
    };
  }

  async function resetPassword({ token, newPassword }) {
    const cleanToken = String(token || '').trim();
    const rawPass = String(newPassword ?? '');
    if (!cleanToken) return { error: 'Missing password reset token.' };
    if (!rawPass) return { error: 'Please enter a new password.' };

    const rec = await readNode(RESET_TOKENS_NODE, memoryResetTokens, cleanToken);
    if (!rec) return { error: 'Invalid or already used password reset link.' };
    if (Date.now() > Number(rec.expiresAt || 0)) {
      await writeNode(RESET_TOKENS_NODE, memoryResetTokens, cleanToken, null);
      return { error: 'This password reset link has expired. Please request a new one.' };
    }

    const passwordHash = await bcrypt.hash(rawPass, 10);
    const out = await runUserTx(rec.emailKey, (user) => {
      user.passwordHash = passwordHash;
      user.tokenVersion = Number(user.tokenVersion || 1) + 1;
      user.updatedAt = Date.now();
    });
    await writeNode(RESET_TOKENS_NODE, memoryResetTokens, cleanToken, null);
    if (out.error) return out;

    return { ok: true, message: 'Password updated! You can now log in with your new password.' };
  }

  async function authenticateRequestDetailed(req) {
    const sess = readSessionFromRequest(req);
    if (!sess?.emailKey) return { user: null, sessionReplaced: false, error: null };

    const user = await readNode(USERS_NODE, memoryUsers, sess.emailKey);
    if (!user || user.status !== 'APPROVED') return { user: null, sessionReplaced: false, error: null };
    if (sess.tv !== Number(user.tokenVersion || 1) || (user.activeSessionId && sess.sid !== user.activeSessionId)) {
      return {
        user: null,
        sessionReplaced: true,
        error: 'You were signed out because your account continued on another device.'
      };
    }
    return { user, sessionReplaced: false, error: null };
  }

  async function authenticateRequest(req) {
    const res = await authenticateRequestDetailed(req);
    return res.user;
  }

  async function updateProfile({ emailKey, firstName, lastName, teamName }) {
    const cleanFirst = firstName !== undefined ? String(firstName || '').trim().slice(0, 30) : undefined;
    const cleanLast = lastName !== undefined ? String(lastName || '').trim().slice(0, 30) : undefined;
    const cleanTeam = teamName !== undefined ? sanitizeTeamName(teamName) : undefined;

    if (cleanFirst !== undefined && !cleanFirst) return { error: 'First name cannot be empty.' };
    if (cleanLast !== undefined && !cleanLast) return { error: 'Last name cannot be empty.' };

    const curUser = await readNode(USERS_NODE, memoryUsers, emailKey);
    if (!curUser) return { error: 'Account not found.', status: 404 };

    const wantsTeamChange = Boolean(cleanTeam !== undefined && cleanTeam !== curUser.teamName);
    if (wantsTeamChange) {
      if (cleanTeam.length < 2) return { error: 'Team Name must be at least 2 characters.' };
      if (Number(curUser.coins || 0) < TEAM_RENAME_COST_COINS) {
        return {
          error: `You need at least ${TEAM_RENAME_COST_COINS} coins to change your Team Name (you have ${Number(curUser.coins || 0)} coins).`,
          needsCoins: true
        };
      }
      const allUsers = await listAllUsers();
      const conflict = allUsers.some(
        (u) => u.emailKey !== emailKey && u.status !== 'REJECTED' && String(u.teamName || '').toLowerCase() === cleanTeam.toLowerCase()
      );
      if (conflict) {
        return { error: `Team Name "${cleanTeam}" is already taken.` };
      }
    }

    let renamed = false;
    const txRes = await runUserTx(emailKey, (user) => {
      if (cleanFirst !== undefined) user.firstName = cleanFirst;
      if (cleanLast !== undefined) user.lastName = cleanLast;
      if (cleanTeam !== undefined && cleanTeam !== user.teamName) {
        if (Number(user.coins || 0) < TEAM_RENAME_COST_COINS) {
          return {
            error: `You need at least ${TEAM_RENAME_COST_COINS} coins to change your Team Name.`,
            needsCoins: true
          };
        }
        user.coins = Number(user.coins || 0) - TEAM_RENAME_COST_COINS;
        user.teamName = cleanTeam;
        renamed = true;
      }
      user.updatedAt = Date.now();
    });

    if (txRes.error) return txRes;
    const token = signSessionToken(txRes.user);
    return {
      ok: true,
      renamed,
      coinsSpent: renamed ? TEAM_RENAME_COST_COINS : 0,
      token,
      user: buildPublicUser(txRes.user)
    };
  }

  async function saveAvatar({ emailKey, dataUri }) {
    const raw = String(dataUri || '').trim();
    if (!raw.startsWith('data:image/')) {
      return { error: 'Please upload a valid image file.' };
    }
    // Keep avatars lightweight (< ~32 KB base64)
    if (raw.length > 48000) {
      return { error: 'Profile photo is too large. Please pick a smaller image.' };
    }
    const now = Date.now();
    await writeNode(AVATARS_NODE, memoryAvatars, emailKey, { dataUri: raw, updatedAt: now });
    const txRes = await runUserTx(emailKey, (user) => {
      user.avatarUpdatedAt = now;
      user.updatedAt = now;
    });
    if (txRes.error) return txRes;
    return { ok: true, user: buildPublicUser(txRes.user) };
  }

  async function getAvatar(emailKey) {
    const cleanKey = String(emailKey || '').trim();
    if (!cleanKey) return null;
    const rec = await readNode(AVATARS_NODE, memoryAvatars, cleanKey);
    return rec?.dataUri || null;
  }

  async function getPublicProfile(emailKey) {
    const cleanKey = String(emailKey || '').trim();
    if (!cleanKey) return { ok: false, error: 'Invalid player key.' };
    const user = await readNode(USERS_NODE, memoryUsers, cleanKey);
    if (!user) return { ok: false, error: 'Profile not found.' };
    const pub = buildPublicUser(user);
    return {
      ok: true,
      profile: {
        emailKey: pub.emailKey,
        firstName: pub.firstName || '',
        lastName: pub.lastName || '',
        teamName: pub.teamName || '',
        hasAvatar: Boolean(pub.hasAvatar),
        avatarVersion: pub.avatarVersion || 0,
        equippedMallet: pub.equippedMallet || 'default',
        badge: pub.badge || null,
        stats: pub.stats || {}
      }
    };
  }

  // Record completed match stats & coin rewards once per room (never double-counted)
  async function recordRoomOutcome({ roomTeams = [], standings = [], season = null }) {
    const teamCount = roomTeams.length;
    const standingByTeamId = new Map((standings || []).map((s) => [s.teamId, s]));
    const summaryByEmailKey = {};

    for (const tm of roomTeams) {
      const emailKey = tm?.accountEmailKey;
      if (!emailKey) continue;

      const stEntry = standingByTeamId.get(tm.id) || null;
      const didQuit = Boolean(tm.quit);
      const isWinner = Boolean(stEntry?.isWinner && !didQuit && !tm.disqualified);
      const rank = stEntry?.rank || null;
      const totalScore = Number(stEntry?.totalScore || 0);
      const disqualified = Boolean(didQuit || tm.disqualified || stEntry?.disqualified);
      const coinBreakdown = computeMatchCoinBreakdown({
        teamId: tm.id,
        rank,
        totalScore,
        teamCount,
        disqualified,
        season
      });
      const coinsEarned = coinBreakdown.totalCoins;

      const capId = tm.roles?.captainId || null;
      const capObj = capId ? (tm.squad || []).find((p) => p?.id === capId) : null;
      const capName = capObj?.name || null;
      const maxPaid = (tm.squad || []).reduce((mx, p) => Math.max(mx, Number(p?.boughtPrice || 0)), 0);

      const txRes = await runUserTx(emailKey, (user) => {
        const s = { ...defaultStats(), ...(user.stats || {}) };
        s.captainCounts = { ...(s.captainCounts || {}) };
        s.gamesPlayed = Number(s.gamesPlayed || 0) + 1;
        if (didQuit) s.quits = Number(s.quits || 0) + 1;
        if (isWinner) {
          s.wins = Number(s.wins || 0) + 1;
          s.curWinStreak = Number(s.curWinStreak || 0) + 1;
          s.bestWinStreak = Math.max(Number(s.bestWinStreak || 0), s.curWinStreak);
        } else {
          // Both losses and mid-game quits count as a loss toward Win %
          s.losses = Number(s.losses || 0) + 1;
          s.curWinStreak = 0;
        }
        if (!disqualified && rank === 2) s.podium2 = Number(s.podium2 || 0) + 1;
        if (!disqualified && rank === 3) s.podium3 = Number(s.podium3 || 0) + 1;

        if (totalScore > 0 && !didQuit) {
          s.bestScore = Math.max(Number(s.bestScore || 0), totalScore);
          s.totalScoreSum = Number(s.totalScoreSum || 0) + totalScore;
        }
        if (maxPaid > Number(s.highestBuyPrice || 0)) {
          s.highestBuyPrice = maxPaid;
        }
        if (capName) {
          s.captainCounts[capName] = Number(s.captainCounts[capName] || 0) + 1;
        }
        s.totalCoinsEarned = Number(s.totalCoinsEarned || 0) + coinsEarned;

        user.stats = s;
        user.coins = Number(user.coins || 0) + coinsEarned;
        user.updatedAt = Date.now();
      }).catch(() => null);

      if (txRes?.user) {
        const pub = buildPublicUser(txRes.user);
        summaryByEmailKey[emailKey] = {
          coinsEarned,
          coinsTotal: pub.coins,
          badge: pub.badge,
          gamesPlayed: pub.stats.gamesPlayed,
          winPct: pub.stats.winPct
        };
      }
    }

    return summaryByEmailKey;
  }

  async function buyStoreItem({ emailKey, itemId }) {
    const item = STORE_ITEMS.find((it) => it.id === itemId);
    if (!item) return { error: 'Store item not found.' };

    const out = await runUserTx(emailKey, (user) => {
      const owned = resolveOwnedItems(user);
      if (owned.includes(item.id)) {
        return { error: `You already own ${item.name}. Equip it in Profile -> Items!` };
      }
      const balance = Number(user.coins || 0);
      if (balance < item.price) {
        return {
          error: `You need ${item.price} coins to buy ${item.name} (you currently have ${balance} coins).`,
          needsCoins: true
        };
      }
      user.coins = balance - item.price;
      user.ownedItems = Array.from(new Set([...owned, item.id]));
      if (item.category === 'mallet') user.equippedMallet = item.id;
      user.updatedAt = Date.now();
    });
    if (out.error) return out;
    return { ok: true, item, user: buildPublicUser(out.user) };
  }

  async function equipItem({ emailKey, itemId }) {
    const cleanId = String(itemId || 'default').trim();
    if (cleanId !== 'default' && !STORE_ITEMS.some((it) => it.id === cleanId)) {
      return { error: 'Unknown item.' };
    }

    const out = await runUserTx(emailKey, (user) => {
      const owned = resolveOwnedItems(user);
      if (!owned.includes(cleanId)) {
        return { error: 'You do not own this item yet. Unlock it in the Store first!' };
      }
      user.equippedMallet = cleanId;
      user.updatedAt = Date.now();
    });
    if (out.error) return out;
    return { ok: true, equippedMallet: cleanId, user: buildPublicUser(out.user) };
  }

  return {
    registerStart,
    verifyOtp,
    processAdminDecision,
    login,
    logout,
    forgotPassword,
    resetPassword,
    readSessionFromRequest,
    authenticateRequestDetailed,
    authenticateRequest,
    updateProfile,
    saveAvatar,
    getAvatar,
    getPublicProfile,
    buyStoreItem,
    equipItem,
    recordRoomOutcome
  };
}
