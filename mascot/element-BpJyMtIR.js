// src/core/rules.ts
var e = 36e5, t = 9 * e, n = 5 * e, r = {
	hunger: {
		awake: 9,
		asleep: 2.5,
		chill: 12
	},
	mood: {
		awake: 5,
		asleep: 1,
		chill: 2
	},
	hygiene: {
		awake: 3,
		asleep: 1,
		perScrap: 2.5
	},
	energy: {
		awake: 5,
		asleepGain: 16
	}
}, i = {
	hygieneBelow: 30,
	hungerAtMost: 5,
	chancePerHourFactor: 1.2,
	healthLossPerHour: 12,
	healthGainPerHour: 4,
	thriveAbove: 50
}, a = {
	everyMs: 4 * e,
	hungerAbove: 20,
	max: 4,
	sweepHygiene: 6,
	sweepXp: 2
}, o = {
	hunger: 45,
	hygiene: 35,
	mood: 35
}, s = {
	feed: 6,
	clean: 5,
	meds: 8,
	hatch: 1,
	gameBase: 4,
	gameMaxBonus: 12,
	chill: 6
}, c = [
	{
		id: "cookie",
		hunger: 30,
		mood: 5,
		energy: 0,
		hygiene: 0
	},
	{
		id: "ramen",
		hunger: 45,
		mood: 8,
		energy: 0,
		hygiene: -5
	},
	{
		id: "snack",
		hunger: 15,
		mood: 15,
		energy: 5,
		hygiene: 0
	}
], l = {
	freshAbove: 90,
	gain: 35
}, u = { health: 25 }, d = {
	moodBase: 8,
	moodPerPoint: 2,
	moodMax: 35,
	energyCost: 10,
	minEnergy: 15
}, f = {
	windowMs: 8e3,
	max: 4,
	moodLoss: 3
}, p = {
	durationMs: 4 * e,
	mood: 35
}, m = {
	archive: 5,
	kiosk: 10
}, h = [
	{
		bond: 2,
		id: "cowboy"
	},
	{
		bond: 3,
		id: "spray"
	},
	{
		bond: 4,
		id: "real"
	},
	{
		bond: 5,
		id: "flag"
	},
	{
		bond: 6,
		id: "vitruv"
	},
	{
		bond: 7,
		id: "sa"
	},
	{
		bond: 8,
		id: "1312"
	},
	{
		bond: 10,
		id: "king"
	}
], g = {
	low: 25,
	bored: 45,
	happyMood: 85,
	happyHunger: 60
};
// src/core/rng.ts
function _(e) {
	let t = e >>> 0;
	return () => {
		t = t + 0x6d2b79f5 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function v(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
// src/rewards/types.ts
function y() {
	return {
		account: null,
		levelIndex: 0,
		levelName: "",
		peakIndex: 0,
		pieces: [],
		openings: [],
		issuedAt: null,
		room: "street",
		wall: [],
		seen: [],
		pending: []
	};
}
// src/rewards/resolve.ts
function b(e, t, n) {
	let r = !e.account, i = t.tiers.length ? t.tiers[t.tiers.length - 1].index : 0, a = (e) => Math.max(0, Math.min(i, Math.floor(e || 0))), o = r ? 0 : a(e.levelIndex), s = r ? 0 : t.roomsFollow === "peak" ? a(Math.max(e.peakIndex, e.levelIndex)) : o, c = (e) => !n || n.some((t) => a(t.index) === e.index || t.index > i && e.index === i), l = (t) => n?.find((e) => e.index === t.index)?.name ?? (e.levelIndex === t.index ? e.levelName : ""), u = t.tiers.filter((e) => e.index <= s), d = [t.guest.room, ...u.map((e) => e.room)], f = new Set(u.flatMap((e) => e.abilities)), p = u[u.length - 1], m = t.tiers.filter((e) => e.index <= o).pop();
	return {
		rooms: d,
		room: d.includes(e.room) ? e.room : d[d.length - 1],
		seal: m ? m.seal : null,
		wallSlots: p ? p.wallSlots : t.guest.wallSlots,
		abilities: f,
		locked: t.tiers.filter((e) => e.index > s && c(e)).map((e) => ({
			room: e.room,
			index: e.index,
			name: l(e),
			invitationOnly: !!e.invitationOnly
		})),
		ladder: t.tiers.filter(c).map((e) => ({
			tier: e,
			name: l(e),
			open: e.index <= s
		}))
	};
}
function x(e, t) {
	for (let n of t?.rules || []) {
		let t = n.match;
		if (t.any || t.keyPrefix && e.key.startsWith(t.keyPrefix) || t.category && e.category === t.category) return n;
	}
	return {
		match: { any: !0 },
		motif: null,
		stickers: []
	};
}
function S(e, t) {
	if (t <= 0) return 0;
	let n = new Date(e);
	return Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 864e5) % t;
}
// src/rewards/card.ts
var C = (e) => `piece:${e.orderRef}:${e.key}`, w = (e) => `room:${e}`;
function ee(e, t, n) {
	let r = structuredClone(e), i = [], a = b(e, n), o = () => {
		let e = b(r, n).rooms.filter((e) => !a.rooms.includes(e) && !r.seen.includes(w(e)));
		e.length && (r.pending = r.pending.filter((e) => !e.startsWith("room:")), r.pending.unshift(w(e[e.length - 1])), i.push({
			type: "room_new",
			rooms: e
		}));
	}, s = (e) => {
		let t = [];
		for (let n of e) n && typeof n.key == "string" && typeof n.orderRef == "string" && (r.pieces.some((e) => e.key === n.key && e.orderRef === n.orderRef) || (r.pieces.push({ ...n }), !r.seen.includes(C(n)) && !r.pending.includes(C(n)) && (r.pending.push(C(n)), t.push(n))));
		t.length && i.push({
			type: "piece_new",
			pieces: t
		});
	}, c = () => {
		let e = new Set(r.pieces.map(C));
		r.wall = r.wall.map((t) => t && t.startsWith("piece:") && !e.has(t) ? null : t), r.pending = r.pending.filter((t) => !t.startsWith("piece:") || e.has(t));
	};
	switch (t.type) {
		case "card.account":
			if (t.account !== r.account) return {
				card: { ...T(t.account) },
				events: []
			};
			break;
		case "card.sync": {
			let e = t.entitlements;
			if (!e || e.v !== 1 || !e.level) break;
			t.account !== r.account && Object.assign(r, T(t.account));
			let n = e.level.index < r.levelIndex;
			r.levelIndex = Math.max(0, Math.floor(e.level.index)), r.levelName = String(e.level.name || ""), r.peakIndex = Math.max(r.levelIndex, Math.floor(e.level.peakIndex || 0)), r.issuedAt = e.issuedAt || null;
			let a = Array.isArray(e.pieces) ? e.pieces : [];
			r.pieces = r.pieces.filter((e) => a.some((t) => t.key === e.key && t.orderRef === e.orderRef)), c(), s(a);
			for (let t of e.openings || []) r.openings.some((e) => e.id === t.id) || (r.openings.push({
				id: t.id,
				at: t.at
			}), i.push({
				type: "opening_stamp",
				id: t.id,
				at: t.at
			}));
			n && i.push({
				type: "card_lower",
				index: r.levelIndex
			}), o();
			break;
		}
		case "card.level": {
			if (!r.account) break;
			let e = t.index < r.levelIndex;
			r.levelIndex = Math.max(0, Math.floor(t.index)), r.levelName = String(t.name || ""), r.peakIndex = Math.max(r.peakIndex, r.levelIndex, Math.floor(t.peakIndex || 0)), e && i.push({
				type: "card_lower",
				index: r.levelIndex
			}), o();
			break;
		}
		case "card.piece.add":
			if (!r.account || !b(r, n).abilities.has("drawers")) break;
			s(t.pieces);
			break;
		case "card.piece.remove": {
			let e = r.pieces.length;
			r.pieces = r.pieces.filter((e) => e.orderRef !== t.orderRef), r.pieces.length !== e && (c(), i.push({
				type: "piece_removed",
				orderRef: t.orderRef
			}));
			break;
		}
		case "card.opening":
			if (!r.account || r.openings.some((e) => e.id === t.id)) break;
			r.openings.push({
				id: t.id,
				at: t.at
			}), i.push({
				type: "opening_stamp",
				id: t.id,
				at: t.at
			});
			break;
		case "card.room.select":
			b(r, n).rooms.includes(t.room) && (r.room = t.room);
			break;
		case "card.wall.set": {
			let e = b(r, n).wallSlots;
			if (t.slot < 0 || t.slot >= e) break;
			for (; r.wall.length < e;) r.wall.push(null);
			t.item && (r.wall = r.wall.map((e) => e === t.item ? null : e)), r.wall[t.slot] = t.item;
			break;
		}
		case "card.reveal.done": {
			let e = t.id.startsWith("room:") ? [t.id, ...b(r, n).rooms.map(w)] : [t.id];
			r.pending = r.pending.filter((t) => !e.includes(t));
			for (let t of e) r.seen.includes(t) || r.seen.push(t);
			t.id.startsWith("room:") && (r.room = t.id.slice(5));
			break;
		}
	}
	return {
		card: r,
		events: i
	};
}
function T(e) {
	return {
		account: e,
		levelIndex: 0,
		levelName: "",
		peakIndex: 0,
		pieces: [],
		openings: [],
		issuedAt: null,
		room: "street",
		wall: [],
		seen: [],
		pending: []
	};
}
function te(e) {
	let t = T(null);
	if (!e || typeof e != "object") return t;
	let n = (e) => Array.isArray(e) ? e : [];
	return {
		account: typeof e.account == "string" ? e.account : null,
		levelIndex: Number.isFinite(e.levelIndex) ? e.levelIndex : 0,
		levelName: typeof e.levelName == "string" ? e.levelName : "",
		peakIndex: Number.isFinite(e.peakIndex) ? e.peakIndex : 0,
		pieces: n(e.pieces).filter((e) => e && typeof e.key == "string" && typeof e.orderRef == "string"),
		openings: n(e.openings).filter((e) => e && typeof e.id == "string"),
		issuedAt: typeof e.issuedAt == "string" ? e.issuedAt : null,
		room: typeof e.room == "string" ? e.room : "street",
		wall: n(e.wall).map((e) => typeof e == "string" ? e : null),
		seen: n(e.seen).filter((e) => typeof e == "string"),
		pending: n(e.pending).filter((e) => typeof e == "string")
	};
}
// src/core/state.ts
function ne() {
	return {
		counts: {
			fed: 0,
			played: 0,
			cleaned: 0,
			slept: 0,
			runs: 0,
			neglectedHours: 0,
			pokes: 0
		},
		bestScore: 0,
		foods: {},
		hours: Array(24).fill(0),
		recent: [],
		notes: {},
		lastOpenDay: null
	};
}
function E(e) {
	return {
		v: 2,
		stage: "egg",
		born: e,
		lastSeen: e,
		stats: {
			hunger: 80,
			energy: 80,
			mood: 80,
			hygiene: 80,
			health: 100
		},
		sick: !1,
		scraps: [],
		bond: 1,
		xp: 0,
		coins: 0,
		stash: {
			archive: !1,
			kiosk: !1
		},
		chillUntil: 0,
		sleepStart: null,
		sleepDur: 0,
		awakeUntil: 0,
		stickers: [],
		unlocks: [],
		lastPoop: e,
		eggTaps: 0,
		pokes: [],
		milestones: [],
		careDays: [],
		mem: ne(),
		sound: !0,
		card: y()
	};
}
function re(e) {
	return structuredClone(e);
}
var ie = "sa_mummy_v1", D = "sa_mascot_v2";
function O(t, n) {
	if (!t || typeof t != "object") return null;
	let r = t;
	if (!r.stats || typeof r.stats != "object") return null;
	let i = E(typeof r.born == "number" ? r.born : n), a = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, o = (e) => Math.max(0, Math.min(100, e)), s = {
		...i,
		stage: [
			"egg",
			"alive",
			"dead",
			"gone"
		].includes(r.stage) ? r.stage : "egg",
		lastSeen: a(r.lastSeen, n),
		stats: {
			hunger: o(a(r.stats.hunger, 80)),
			energy: o(a(r.stats.energy, 80)),
			mood: o(a(r.stats.mood, 80)),
			hygiene: o(a(r.stats.hygiene, 80)),
			health: o(a(r.stats.health, 100))
		},
		sick: !!r.sick,
		scraps: Array.isArray(r.scraps) ? r.scraps.slice(0, 4).map((e) => ({
			x: a(e?.x, 40),
			y: a(e?.y, 8)
		})) : [],
		bond: Math.max(1, Math.round(a(r.v === 2 ? r.bond : r.level, 1))),
		xp: Math.max(0, a(r.xp, 0)),
		coins: Math.max(0, Math.floor(a(r.coins, 0))),
		chillUntil: a(r.chillUntil, 0),
		sleepStart: typeof r.sleepStart == "number" ? r.sleepStart : null,
		sleepDur: a(r.sleepDur, 0),
		awakeUntil: a(r.awakeUntil, 0),
		stickers: Array.isArray(r.stickers) ? r.stickers.filter((e) => typeof e == "string") : [],
		lastPoop: a(r.lastPoop, n),
		eggTaps: a(r.eggTaps, 0),
		sound: r.sound !== !1
	};
	return r.v === 2 ? (s.stash = {
		archive: !!r.stash?.archive,
		kiosk: !!r.stash?.kiosk
	}, s.unlocks = Array.isArray(r.unlocks) ? r.unlocks.filter((e) => typeof e == "string") : [], s.milestones = Array.isArray(r.milestones) ? r.milestones : [], s.careDays = Array.isArray(r.careDays) ? r.careDays : [], s.mem = {
		...ne(),
		...r.mem || {}
	}, typeof r.diedAt == "number" && (s.diedAt = r.diedAt), s.card = te(r.card)) : typeof r.diedAt == "number" && (s.diedAt = r.diedAt), s.sleepDur > 324e5 && (s.sleepDur = 9 * e), s;
}
function ae(e) {
	let t = JSON.stringify(e), n = new TextEncoder().encode(t), r = "";
	return n.forEach((e) => r += String.fromCharCode(e)), btoa(r);
}
function oe(e, t) {
	try {
		let n = atob(e.trim()), r = Uint8Array.from(n, (e) => e.charCodeAt(0));
		return O(JSON.parse(new TextDecoder().decode(r)), t);
	} catch {
		return null;
	}
}
// src/core/sim.ts
function k(e) {
	let t = new Date(e).getHours();
	return t >= 22 || t < 8;
}
function se(e) {
	let t = new Date(e);
	return t.getHours() >= 22 ? (t.setHours(22, 0, 0, 0), t.getTime()) : (t.setDate(t.getDate() - 1), t.setHours(22, 0, 0, 0), t.getTime());
}
function ce(e) {
	let t = new Date(e);
	return t.getHours() >= 22 && t.setDate(t.getDate() + 1), t.setHours(8, 0, 0, 0), t.getTime();
}
function A(e, t) {
	return !!e.sleepStart && t >= e.sleepStart && t < e.sleepStart + e.sleepDur;
}
function j(e, n) {
	return e.stage !== "alive" || A(e, n) || !k(n) || e.awakeUntil && n < e.awakeUntil || e.sleepStart && e.sleepStart >= se(n) ? !1 : (e.sleepStart = n, e.sleepDur = t, !0);
}
function le(t, n, o, s, c) {
	let l = n / e, u = t.stats, d = A(t, o - 1);
	j(t, o) && c?.push({
		type: "slept",
		at: o,
		auto: !0
	});
	let f = A(t, o);
	d && !f && t.stage === "alive" && c?.push({
		type: "woke",
		at: o
	});
	let p = o < (t.chillUntil || 0);
	u.hunger = Math.max(0, u.hunger - (f ? r.hunger.asleep : p ? r.hunger.chill : r.hunger.awake) * l), u.mood = Math.max(0, u.mood - (f ? r.mood.asleep : p ? r.mood.chill : r.mood.awake) * l), u.hygiene = Math.max(0, u.hygiene - (f ? r.hygiene.asleep : r.hygiene.awake + t.scraps.length * r.hygiene.perScrap) * l), u.energy = f ? Math.min(100, u.energy + r.energy.asleepGain * l) : Math.max(0, u.energy - r.energy.awake * l), !t.sick && (u.hygiene < i.hygieneBelow || u.hunger <= i.hungerAtMost) && s() < i.chancePerHourFactor * l && (t.sick = !0, c?.push({
		type: "sick",
		at: o
	})), t.sick || u.hunger <= 0 || u.energy <= 0 ? u.health = Math.max(0, u.health - i.healthLossPerHour * l) : u.hunger > i.thriveAbove && u.mood > i.thriveAbove && u.hygiene > i.thriveAbove && (u.health = Math.min(100, u.health + i.healthGainPerHour * l)), u.health <= 0 && t.stage === "alive" ? (t.stage = "dead", t.diedAt = o, c?.push({
		type: "died",
		at: o
	})) : (!f && t.stage === "alive" && (u.hunger < g.low || u.hygiene < g.low || u.mood < g.low || u.energy < g.low) && (t.mem.counts.neglectedHours += l), !f && o - t.lastPoop > a.everyMs && u.hunger > a.hungerAbove && (t.lastPoop = o, t.scraps.length < a.max && (t.scraps.push({
		x: 12 + s() * 66,
		y: 4 + s() * 14
	}), c?.push({
		type: "scrap",
		at: o
	}))));
}
function ue(e, t, n, r) {
	let i = re(e), a = [];
	if (i.stage !== "alive" && i.stage !== "egg") return i.lastSeen = n, {
		state: i,
		events: a
	};
	let o = n - t, s = i.mem.counts.neglectedHours;
	for (; o < n;) {
		let e = Math.min(3e5, n - o);
		if (le(i, e, o, r, a), o += e, i.stage === "dead") break;
	}
	let c = i.mem.counts.neglectedHours - s;
	return c >= 1 && a.push({
		type: "neglected_hours",
		at: n,
		hours: Math.round(c)
	}), i.lastSeen = n, {
		state: i,
		events: a
	};
}
function M(e, t, n) {
	return ue(e, Math.max(0, t - e.lastSeen), t, n);
}
// src/core/actions.ts
var N = (e) => Math.max(0, Math.min(100, e)), de = (e) => {
	let t = new Date(e);
	return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
};
function P(e, t, n, r) {
	e.xp += t;
	let i = e.bond * 40;
	if (e.xp >= i && e.bond < 10) {
		e.xp -= i, e.bond++, r.push({
			type: "leveled",
			at: n,
			bond: e.bond
		});
		for (let t of h) t.bond === e.bond && !e.stickers.includes(t.id) && (e.stickers.push(t.id), r.push({
			type: "sticker_unlocked",
			at: n,
			id: t.id,
			source: "bond"
		}));
		fe(e, `bond_${e.bond}`, n, r, e.bond === 5 || e.bond === 10);
	}
}
function fe(e, t, n, r, i = !0) {
	i && !e.milestones.includes(t) && (e.milestones.push(t), r.push({
		type: "milestone",
		at: n,
		id: t
	}));
}
function F(e, t, n) {
	let r = de(t);
	e.careDays.includes(r) || (e.careDays.push(r), e.careDays.length > 60 && e.careDays.shift()), fe(e, "care_7_days", t, n, e.careDays.length >= 7);
}
function pe(e, t, n) {
	e.mem.recent.push([t, n]), e.mem.recent.length > 20 && e.mem.recent.shift();
}
function I(e, t, n) {
	return e.stage === "dead" || e.stage === "gone" ? (n.push({
		type: "refused",
		at: t,
		reason: "gone"
	}), !0) : e.stage === "egg" ? (n.push({
		type: "refused",
		at: t,
		reason: "egg"
	}), !0) : (j(e, t), A(e, t) ? (n.push({
		type: "refused",
		at: t,
		reason: "sleeping"
	}), !0) : !1);
}
function L(e, r, i, h) {
	let g = re(e), _ = [], v = g.stats;
	switch (r.type) {
		case "egg_tap":
			if (g.stage !== "egg") break;
			g.eggTaps++, _.push({
				type: "egg_tap",
				at: i,
				taps: g.eggTaps
			}), g.eggTaps >= 3 && (g.stage = "alive", _.push({
				type: "hatched",
				at: i
			}), P(g, s.hatch, i, _));
			break;
		case "feed": {
			if (I(g, i, _)) break;
			let e = c.find((e) => e.id === r.food);
			if (!e) break;
			if (v.hunger > 95) {
				_.push({
					type: "refused",
					at: i,
					reason: "not_hungry"
				});
				break;
			}
			v.hunger = N(v.hunger + e.hunger), v.mood = N(v.mood + e.mood), v.energy = N(v.energy + e.energy), v.hygiene = N(v.hygiene + e.hygiene), g.mem.counts.fed++, g.mem.foods[e.id] = (g.mem.foods[e.id] || 0) + 1, _.push({
				type: "fed",
				at: i,
				food: e.id
			}), P(g, s.feed, i, _), F(g, i, _);
			break;
		}
		case "sweep":
			if (g.stage !== "alive" || !g.scraps[r.index]) break;
			g.scraps.splice(r.index, 1), v.hygiene = N(v.hygiene + a.sweepHygiene), _.push({
				type: "swept",
				at: i
			}), P(g, a.sweepXp, i, _);
			break;
		case "clean":
			if (I(g, i, _)) break;
			if (!g.scraps.length && v.hygiene > l.freshAbove) {
				_.push({
					type: "refused",
					at: i,
					reason: "already_fresh"
				});
				break;
			}
			g.scraps = [], v.hygiene = N(v.hygiene + l.gain), g.mem.counts.cleaned++, _.push({
				type: "cleaned",
				at: i
			}), P(g, s.clean, i, _), F(g, i, _);
			break;
		case "lights":
			if (g.stage !== "alive") break;
			if (j(g, i), A(g, i)) g.sleepStart = null, g.sleepDur = 0, k(i) && (g.awakeUntil = ce(i)), _.push({
				type: "woke",
				at: i,
				byUser: !0
			});
			else {
				if (v.hunger < o.hunger) {
					_.push({
						type: "refused",
						at: i,
						reason: "too_hungry_to_sleep"
					});
					break;
				}
				if (v.hygiene < o.hygiene) {
					_.push({
						type: "refused",
						at: i,
						reason: "too_dirty_to_sleep"
					});
					break;
				}
				if (v.mood < o.mood) {
					_.push({
						type: "refused",
						at: i,
						reason: "too_upset_to_sleep"
					});
					break;
				}
				g.awakeUntil = 0, g.sleepStart = i, g.sleepDur = k(i) ? t : n, g.mem.counts.slept++, _.push({
					type: "slept",
					at: i
				});
			}
			break;
		case "meds":
			if (g.stage !== "alive") break;
			if (!g.sick) {
				_.push({
					type: "refused",
					at: i,
					reason: "not_sick"
				});
				break;
			}
			g.sick = !1, v.health = N(v.health + u.health), _.push({
				type: "cured",
				at: i
			}), P(g, s.meds, i, _), F(g, i, _);
			break;
		case "poke":
			if (g.stage !== "alive" || A(g, i)) break;
			g.pokes = g.pokes.filter((e) => i - e < f.windowMs), g.pokes.push(i), g.mem.counts.pokes++, g.pokes.length > f.max && i >= (g.chillUntil || 0) ? (g.pokes = [], v.mood = N(v.mood - f.moodLoss), _.push({
				type: "angry",
				at: i
			})) : _.push({
				type: "poked",
				at: i,
				variant: h() < .5 ? "love" : "lookup"
			});
			break;
		case "game_check":
			if (I(g, i, _)) break;
			v.energy < d.minEnergy && _.push({
				type: "refused",
				at: i,
				reason: "too_tired"
			});
			break;
		case "game_finish": {
			if (g.stage !== "alive") break;
			let e = Math.max(0, Math.floor(r.score));
			if (r.quit && e <= 0) break;
			v.mood = N(v.mood + Math.min(d.moodMax, d.moodBase + e * d.moodPerPoint)), v.energy = N(v.energy - d.energyCost), g.coins += e, g.mem.counts.played++, g.mem.bestScore = Math.max(g.mem.bestScore, e), _.push({
				type: "played",
				at: i,
				game: r.game,
				score: e,
				coins: e
			}), P(g, s.gameBase + Math.min(s.gameMaxBonus, e), i, _), F(g, i, _);
			break;
		}
		case "supply_buy": {
			if (I(g, i, _)) break;
			if (i < g.chillUntil) {
				_.push({
					type: "refused",
					at: i,
					reason: "already_chill"
				});
				break;
			}
			let e = r.stop;
			if (g.stash[e]) {
				_.push({
					type: "refused",
					at: i,
					reason: "already_bought"
				});
				break;
			}
			if (e === "kiosk" && !g.stash.archive) {
				_.push({
					type: "refused",
					at: i,
					reason: "order"
				});
				break;
			}
			let t = m[e];
			if (g.coins < t) {
				_.push({
					type: "refused",
					at: i,
					reason: "no_coins"
				});
				break;
			}
			g.coins -= t, g.stash[e] = !0, _.push({
				type: "bought",
				at: i,
				stop: e,
				cost: t
			});
			break;
		}
		case "supply_home":
			if (g.stage !== "alive" || !g.stash.archive || !g.stash.kiosk) break;
			g.stash = {
				archive: !1,
				kiosk: !1
			}, g.chillUntil = i + p.durationMs, v.mood = N(v.mood + p.mood), g.mem.counts.runs++, _.push({
				type: "chill",
				at: i,
				until: g.chillUntil
			}), P(g, s.chill, i, _);
			break;
		case "die_runaway":
			if (g.stage !== "dead") break;
			g.stage = "gone", _.push({
				type: "ran_away",
				at: i
			});
			break;
		case "revive": {
			if (g.stage !== "dead" && g.stage !== "gone") break;
			let e = E(i);
			return e.unlocks = g.unlocks, e.sound = g.sound, e.mem = g.mem, e.milestones = g.milestones, e.card = g.card, _.push({
				type: "revived",
				at: i
			}), {
				state: e,
				events: _
			};
		}
		case "unlock":
			for (let e of r.ids) g.unlocks.includes(e) || (g.unlocks.push(e), _.push({
				type: "sticker_unlocked",
				at: i,
				id: e,
				source: r.source
			}));
			break;
		case "sound": g.sound = r.on;
	}
	for (let e of _) e.type !== "refused" && e.type !== "egg_tap" && pe(g, e.type, i);
	return {
		state: g,
		events: _
	};
}
// src/core/view.ts
function me(e, t) {
	let n = e.stats;
	return e.stage === "gone" ? "gone" : e.stage === "dead" ? "dead" : e.stage === "egg" ? "egg" : A(e, t) ? "sleep" : n.health < g.low ? "critical" : e.sick ? "sick" : n.hunger < g.low ? "hungry" : n.energy < g.low ? "sleepy" : n.hygiene < g.low ? "dirty" : n.mood < g.low ? "sad" : n.mood < g.bored ? "bored" : n.mood > g.happyMood && n.hunger > g.happyHunger ? "happy" : t < e.chillUntil ? "chill" : "idle";
}
function he(e) {
	if (e.stage !== "alive") return [];
	let t = [], n = e.stats;
	return n.hunger < g.low && t.push("food"), (n.hygiene < g.low || e.scraps.length >= 3) && t.push("clean"), n.energy < g.low && t.push("sleep"), e.sick && t.push("meds"), n.mood < g.low && t.push("play"), t;
}
function R(e, t) {
	if (e.stage === "egg") return "egg";
	if (e.stage !== "alive") return "gone";
	if (A(e, t)) return "asleep";
	let n = e.stats;
	if (n.health < g.low) return "critical";
	let r = (n.hunger + n.mood + n.hygiene + n.energy) / 4;
	return r > 70 && !e.sick ? "great" : r > 40 ? "ok" : "low";
}
function ge(e) {
	switch (e) {
		case "happy": return {
			lid: 0,
			tilt: .15,
			arousal: .6,
			valence: 1,
			gazeY: -.3
		};
		case "chill": return {
			lid: .45,
			tilt: .2,
			arousal: -.4,
			valence: .6,
			gazeY: .1
		};
		case "sleepy": return {
			lid: .6,
			tilt: .3,
			arousal: -.8,
			valence: -.1,
			gazeY: .4
		};
		case "sleep": return {
			lid: 1,
			tilt: .35,
			arousal: -1,
			valence: 0,
			gazeY: .5
		};
		case "hungry": return {
			lid: .1,
			tilt: -.1,
			arousal: .3,
			valence: -.5,
			gazeY: .6
		};
		case "sad": return {
			lid: .35,
			tilt: -.25,
			arousal: -.5,
			valence: -.8,
			gazeY: .7
		};
		case "bored": return {
			lid: .4,
			tilt: .1,
			arousal: -.3,
			valence: -.2,
			gazeY: 0
		};
		case "dirty": return {
			lid: .2,
			tilt: -.15,
			arousal: 0,
			valence: -.4,
			gazeY: .5
		};
		case "sick":
		case "critical": return {
			lid: .5,
			tilt: -.3,
			arousal: -.7,
			valence: -.7,
			gazeY: .5
		};
		default: return {
			lid: 0,
			tilt: 0,
			arousal: 0,
			valence: 0,
			gazeY: 0
		};
	}
}
// src/brain/intent.ts
var _e = [
	"idle",
	"walk",
	"sit",
	"sleep",
	"eat",
	"wash",
	"wave",
	"cheer",
	"dance",
	"sick",
	"hatch",
	"love",
	"sleepy",
	"lookup"
], ve = [
	"nod",
	"shake",
	"jump",
	"shrug",
	"point",
	"hide",
	"stomp",
	"slump",
	"shiver",
	"wave"
], ye = [
	"question",
	"exclaim",
	"heart",
	"zzz",
	"sparkle",
	"cloud",
	"sweat",
	"note",
	"clock",
	"dots"
], be = [
	"food",
	"clean",
	"sleep",
	"meds",
	"play",
	"heart",
	"sparkle",
	"clock",
	"drop",
	"box",
	"sticker",
	"sun",
	"moon",
	"cloud",
	"question",
	"exclaim",
	"coin",
	"home",
	"archive",
	"star",
	"dots"
], z = {
	bubbleText: 40,
	icons: 3,
	memValue: 80,
	memKey: 24,
	ttlMin: 800,
	ttlMax: 12e3
}, xe = /* @__PURE__ */ "mummy,mumie,mummies,weed,bud,cbd,thc,high,stoned,smoke,joint,blunt,drug,plug,police,hash,kush,dope,rus,skæv,ryge,smøg,heal,cure,medic,health,sund,helbred,virkning,effect,price,pris,kr.,dkk,€,$,discount,rabat,sale,udsalg,gratis,free,%,http,www,.com,.dk,fuck,shit,lort,pis,bitch,cunt,kill,dræb,buy,køb".split(","), Se = (e) => typeof e == "number" && Number.isFinite(e) ? Math.max(-1, Math.min(1, e)) : void 0, B = (e, t) => typeof t == "string" && e.includes(t);
function Ce(e) {
	if (e.length > z.bubbleText || e !== e.toUpperCase() || /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(e.replace(/[✦]/g, ""))) return !1;
	let t = e.toLowerCase();
	for (let e of xe) if (e.length <= 3 && /^[a-zæøå]+$/.test(e)) {
		if (RegExp(`(^|[^a-zæøå])${e}([^a-zæøå]|$)`).test(t)) return !1;
	} else if (t.includes(e)) return !1;
	return !/\d+\s*(mg|ml|g\b|%)/i.test(e);
}
function V(e) {
	if (!e || typeof e != "object") return null;
	let t = e, n = { ttlMs: 3e3 };
	if (typeof t.ttlMs == "number" && Number.isFinite(t.ttlMs) && (n.ttlMs = Math.max(z.ttlMin, Math.min(z.ttlMax, t.ttlMs))), B(_e, t.pose) && (n.pose = t.pose), B(ve, t.gesture) && (n.gesture = t.gesture), B(ye, t.emote) && (n.emote = t.emote), t.expression && typeof t.expression == "object") {
		let e = {};
		for (let n of [
			"gazeX",
			"gazeY",
			"lid",
			"tilt",
			"arousal",
			"valence"
		]) {
			let r = Se(t.expression[n]);
			r !== void 0 && (e[n] = r);
		}
		Object.keys(e).length && (n.expression = e);
	}
	if (t.bubble && typeof t.bubble == "object") {
		let e = Array.isArray(t.bubble.icons) ? t.bubble.icons.filter((e) => B(be, e)).slice(0, z.icons) : [], r;
		if (typeof t.bubble.text == "string") {
			let e = t.bubble.text.trim().replace(/\s+/g, " ");
			e && Ce(e) && (r = e);
		}
		(e.length || r) && (n.bubble = {
			icons: e,
			...r ? { text: r } : {}
		});
	}
	if (t.memory && typeof t.memory == "object" && typeof t.memory.key == "string" && typeof t.memory.value == "string") {
		let e = t.memory.key.slice(0, z.memKey).replace(/[^a-z0-9_]/gi, ""), r = t.memory.value.slice(0, z.memValue);
		e && Ce(r.toUpperCase().slice(0, z.bubbleText)) && (n.memory = {
			key: e,
			value: r
		});
	}
	return n.pose || n.gesture || n.emote || n.expression || n.bubble || n.memory ? n : null;
}
// src/brain/bank.ts
function we(e) {
	let t = {}, n = [];
	for (let [r, i] of Object.entries(e.lines)) t[r] = i.map((e, t) => {
		let [i, a = "", o = ""] = e.split("~"), s = {
			id: `${r}:${t}`,
			sit: r,
			text: i.trim(),
			icons: a.split(",").map((e) => e.trim()).filter(Boolean),
			tags: o.split(",").map((e) => e.trim()).filter(Boolean)
		};
		return n.push(s), s;
	});
	return {
		lang: e.lang,
		bySit: t,
		all: n
	};
}
function Te(e, t) {
	let n = !0, r = e.replace(/\{(\w+)\}/g, (e, r) => {
		let i = t[r];
		return i == null || i === "" ? (n = !1, "") : String(i).toUpperCase();
	});
	return n ? r : null;
}
function H(e) {
	return e >= 5 && e < 11 ? "morning" : e >= 11 && e < 18 ? "day" : e >= 18 && e < 22 ? "evening" : "night";
}
function Ee(e, t) {
	let n = H(t.hour);
	for (let r of e) {
		if ([
			"morning",
			"day",
			"evening",
			"night"
		].includes(r) && r !== n) return !1;
		let e = /^b(\d+)$/.exec(r);
		if (e && t.bond < +e[1] || [
			"great",
			"ok",
			"low"
		].includes(r) && t.mood && r !== t.mood) return !1;
	}
	return !0;
}
var De = {
	lang: "en",
	format: "TEXT~icons~tags  (icons: kommasepareret fra ICONS; tags: morning|day|evening|night|b2..b10|great|ok|low)",
	lines: /* @__PURE__ */ JSON.parse("{\"greet_morning\":[\"MORNING. THE ARCHIVE IS AWAKE~sun\",\"UP BEFORE YOU. AS ALWAYS~sun,clock\",\"DAY {d}. STILL HERE~sun~b2\",\"COFFEE? NO. FOOD~food,sun\",\"SUN IS UP. SO AM I~sun\",\"FIRST LIGHT. FIRST SNACK?~food,sun\",\"MORNING SHIFT STARTS NOW~clock\",\"YOU CAME EARLY. RESPECT~sun,star~b3\",\"BRIGHT OUT. BRIGHT IN HERE~sun,sparkle\",\"GOOD. YOU REMEMBERED ME~heart,sun~b4\"],\"greet_day\":[\"OH. IT IS YOU~question\",\"MIDDAY CHECK-IN. NOTED~clock\",\"THE ARCHIVE SAYS HI~archive\",\"BACK FOR A VISIT?~home\",\"I KEPT YOUR SPOT WARM~home,heart~b3\",\"AFTERNOON. NOTHING BURNED~clock\",\"HELLO AGAIN, KEEPER~heart~b2\",\"YOU. ME. THE ARCHIVE~archive,heart\",\"LUNCH HOUR. FOR ME~food,clock\",\"ALL QUIET. UNTIL NOW~exclaim\"],\"greet_evening\":[\"EVENING. LIGHTS SOON~moon\",\"LONG DAY? MINE TOO~moon,cloud\",\"THE ARCHIVE GETS COZY NOW~moon,home\",\"DINNER SERVICE OPEN~food,moon\",\"SUNSET SHIFT. CHECKING IN~moon\",\"YOU MADE IT BACK~home,heart~b2\",\"QUIET HOURS ARE NEAR~moon,clock\",\"EVENING ROUNDS. NO NOTES~moon\",\"STAY A BIT. IT IS NICE~heart,moon~b3\"],\"greet_night\":[\"WHY ARE WE AWAKE~moon,question\",\"NIGHT VISIT. BOLD~moon\",\"THE ARCHIVE SLEEPS. I DON'T~moon,archive\",\"SHHH. NIGHT MODE~moon\",\"LATE. VERY LATE~moon,clock\",\"NIGHT OWL SPOTTED~moon,question\",\"THE STARS WATCH THE SHELVES~moon,star\",\"GO TO BED. ME TOO~moon,sleep\"],\"return_short\":[\"THAT WAS QUICK~clock\",\"MISSED ME ALREADY?~heart,question\",\"BACK SO SOON~home\",\"I DID NOTHING. AS PLANNED~cloud\",\"YOU WERE GONE {h} HOURS~clock\",\"NO CHANGES. ALL STABLE~archive\",\"RIGHT WHERE YOU LEFT ME~home\"],\"return_long\":[\"{d} DAYS. NO VISIT~clock,cloud\",\"YOU WERE AWAY {d} DAYS~clock\",\"{d} DAYS. I COUNTED~clock~b2\",\"THE ARCHIVE GOT DUSTY~archive,cloud\",\"OH. YOU STILL EXIST~question\",\"I WROTE IT ALL DOWN. ALL OF IT~archive\",\"LONG TIME. SIT DOWN~home,clock\",\"WELCOME BACK, STRANGER~home\",\"{d} DAYS. NO FOOD. JUST SAYING~food,clock\",\"I KEPT THE LIGHTS ON~sun,home~b3\"],\"return_neglect\":[\"{h} HOURS. NOBODY CAME~cloud,clock\",\"I WAITED. AND WAITED~clock,cloud\",\"STOMACH: EMPTY. ARCHIVE: EMPTY~food,cloud\",\"NOTE TO FILE: ABANDONED~archive,cloud\",\"WE NEED TO TALK. LATER~exclaim\",\"EVERYTHING HURTS A LITTLE~cloud\",\"YOU OWE ME A SNACK~food,exclaim\",\"NOT MAD. JUST HUNGRY~food\"],\"hungry\":[\"FEED ME~food\",\"EMPTY. TOTALLY EMPTY~food\",\"IS THAT A SNACK?~food,question\",\"STOMACH IS FILING A REPORT~food,archive\",\"FOOD. NOW. PLEASE~food,exclaim\",\"THE RAMEN WON'T COOK ITSELF~food\",\"RUNNING ON NOTHING~food,cloud\",\"I CAN HEAR MY STOMACH~food\",\"SNACK TIME WAS AN HOUR AGO~food,clock\",\"TINY BODY. BIG HUNGER~food\",\"FEEDING HOURS: NOW~food,clock\",\"IF YOU LOVE ME, COOKIE~food,heart~b3\",\"THINKING ONLY OF COOKIES~food\",\"RAMEN. RAMEN. RAMEN~food\",\"THE FRIDGE IS CALLING~food\",\"I WOULD EAT A STICKER~food,sticker\"],\"dirty\":[\"SO DIRTY…~clean\",\"SCRAPS EVERYWHERE~clean,exclaim\",\"I AM NOT A STORAGE ROOM~clean\",\"CLEAN UP, KEEPER~clean\",\"THIS SMELLS LIKE A BASEMENT~clean,cloud\",\"THE ARCHIVE NEEDS A SWEEP~clean,archive\",\"DUST IN MY SEAMS~clean\",\"SCRUB ME. GENTLY~clean,heart\",\"WHO LEFT THIS HERE~clean,question\",\"CLEANING DAY IS OVERDUE~clean,clock\",\"I LEAVE A TRAIL NOW~clean,cloud\",\"THE SEAMS ARE GREY~clean\"],\"sleepy\":[\"SLEEPY…~sleep\",\"EYES CLOSING. SLOWLY~sleep\",\"LIGHTS OFF SOON?~sleep,moon\",\"NAP O'CLOCK~sleep,clock\",\"RUNNING ON FUMES~sleep,cloud\",\"TOO TIRED TO BE TIRED~sleep\",\"FIVE MORE MINUTES~sleep,clock\",\"THE PUFFER NEEDS A REST~sleep\"],\"sad\":[\"PLAY WITH ME?~play\",\"FEELING FLAT TODAY~cloud\",\"A LITTLE GAME WOULD HELP~play,heart\",\"NOBODY PLAYS WITH ME~play,cloud\",\"GREY CLOUD OVER HERE~cloud\",\"CHEER ME UP. I DARE YOU~play\",\"I MISS THE GOOD DAYS~cloud,heart\",\"SOME FUN WOULD BE NICE~play\",\"THE ARCHIVE FEELS BIG TODAY~archive,cloud\",\"A HUG? NO ARMS FOR THAT~heart,cloud\"],\"bored\":[\"BORED. VERY BORED~cloud\",\"COUNTED ALL THE SHELVES. TWICE~archive\",\"ANYTHING HAPPENING?~question\",\"SAME WALL. SAME VIEW~cloud\",\"ENTERTAIN ME, KEEPER~play\",\"I COULD USE A GAME~play\",\"STARING AT THE GRAFFITI~cloud\",\"ZONING OUT~cloud\",\"IS IT TUESDAY? FEELS TUESDAY~question,clock\",\"WHAT IF WE PLAYED A GAME~play,question\",\"DOING ABSOLUTELY NOTHING~cloud\",\"THE CLOCK MOVES SLOWLY~clock\"],\"sick\":[\"NEED MEDS…~meds\",\"NOT FEELING GREAT~meds,cloud\",\"SOMETHING IS OFF~meds,question\",\"HELP. A LITTLE~meds\",\"PATCH ME UP~meds\",\"SHIVERING IN HERE~meds,cloud\",\"UNDER THE WEATHER~meds,cloud\",\"A PLASTER WOULD BE NICE~meds\"],\"critical\":[\"!!! CRITICAL !!!~exclaim,meds\",\"NOT DOING WELL. AT ALL~exclaim\",\"HELP. NOW~exclaim,meds\",\"FADING A BIT~cloud,exclaim\",\"PLEASE LOOK AFTER ME~heart,exclaim\",\"THIS IS SERIOUS~exclaim\"],\"happy\":[\"LIFE IS GOOD~heart,sparkle\",\"TOP CONDITION~star\",\"FULL. CLEAN. RESTED~sparkle\",\"THIS IS THE GOOD STUFF~heart\",\"100 PERCENT MASCOT~star,sparkle\",\"BEST KEEPER IN THE CITY~heart,star~b4\",\"GLOWING. BASICALLY~sparkle\",\"NOTHING TO REPORT. ALL GOOD~archive,heart\",\"FEELING KING SIZE~star\",\"SHINY AND PROUD~sparkle\",\"I APPROVE OF TODAY~star,sun\",\"PEAK MASCOT ENERGY~star,sparkle\",\"NO NOTES TODAY~star\",\"EVERYTHING IS IN ITS PLACE~archive,heart\"],\"idle\":[\"…~dots\",\"JUST ARCHIVING~archive\",\"HMM~question\",\"ON PATROL~archive\",\"THINKING ABOUT SNACKS~food,cloud\",\"WATCHING THE SHELVES~archive\",\"ALL QUIET IN THE ARCHIVE~archive\",\"TAP ME IF YOU NEED ME~heart\",\"I HEAR THE CITY~cloud\",\"KEEPING THINGS IN ORDER~archive\",\"SPOTTED A NEW STICKER~sticker\",\"SORTING. ALWAYS SORTING~archive\",\"SUNLIGHT ON THE SHELVES~sun~day\",\"MOON ON THE SHELVES~moon~night\",\"QUIET MORNING~sun~morning\",\"EVENING HUM~moon~evening\",\"THE GRAFFITI CHANGED AGAIN~sparkle\",\"STILL HERE. STILL PUFFY~heart\",\"COUNTING STICKERS~sticker\",\"ONE SEAM LOOSE. FINE~cloud\",\"LISTENING TO THE SHELVES~archive\",\"PUFFED UP AND PROUD~star\",\"GUARDING THE GOOD STUFF~archive,star\",\"WAITING FOR THE NEXT DROP~drop,clock\",\"THE WALLS ARE TALKING~cloud\",\"SMALL BUT IMPORTANT~star\",\"HOOD UP. EYES OPEN~question\",\"ARCHIVE STATUS: FINE~archive\",\"PRETENDING TO WORK~archive,cloud\",\"TAP TAP. ANYONE?~question\",\"DUSTING THE TOP SHELF~archive\",\"A PIGEON LOOKED IN. RUDE~question\",\"HUMMING ON THE INSIDE~cloud\",\"MY HOOD IS ON POINT~star\",\"ONE MORE LAP OF THE ARCHIVE~archive\",\"PUFFER STATUS: PUFFY~star\"],\"chill\":[\"CHILL MODE~cloud,heart\",\"SNACK MODE: ACTIVE~food,sparkle\",\"SO RELAXED RIGHT NOW~cloud\",\"NO STRESS IN THE ARCHIVE~archive,cloud\",\"JUST VIBING~sparkle\",\"POKE ALL YOU WANT. I'M CALM~heart\",\"THIS IS THE LIFE~sparkle,cloud\",\"SNACKS FIRST. WORRIES NEVER~food\",\"LAZY AND PROUD~cloud,star\"],\"fed\":[\"NOM NOM~food,heart\",\"DELICIOUS~food,sparkle\",\"THANK YOU, KEEPER~heart\",\"THAT HIT THE SPOT~food,star\",\"MORE TOMORROW~food,clock\",\"CRUMBS ON THE ARCHIVE~food,archive\",\"FUELLED UP~food,sparkle\",\"FILED UNDER: TASTY~food,archive\",\"{food} AGAIN. GOOD CHOICE~food\",\"PROPER MEAL~food,star\",\"SMALL BITES. BIG JOY~food,heart\",\"PLATE CLEAN~food,sparkle\"],\"fed_fav\":[\"{food}! MY FAVOURITE~food,heart\",\"YOU KNOW ME TOO WELL~heart~b3\",\"{food} NUMBER {n}. LEGEND~food,star\",\"ALWAYS {food}. ALWAYS~food,heart\",\"THE USUAL. PERFECT~food,heart\"],\"not_hungry\":[\"NOT HUNGRY~food\",\"FULL. TOTALLY FULL~food\",\"NO ROOM LEFT~food,exclaim\",\"MAYBE LATER~clock\",\"STILL DIGESTING~food,clock\"],\"cleaned\":[\"SCRUB SCRUB~clean,sparkle\",\"SPARKLING~sparkle\",\"FRESH AS NEW~clean,sparkle\",\"THE ARCHIVE THANKS YOU~archive,heart\",\"CLEAN. FINALLY~clean\",\"LIKE A NEW STICKER~sticker,sparkle\",\"SHINY SEAMS~sparkle\"],\"swept\":[\"ONE LESS SCRAP~clean\",\"GOT IT~clean,star\",\"TIDY~clean\",\"THAT ONE WAS GROSS~clean,cloud\",\"NICE SWEEP~clean,sparkle\"],\"already_fresh\":[\"ALREADY FRESH~sparkle\",\"SPOTLESS. LOOK~sparkle\",\"NOTHING TO CLEAN~clean\",\"I SHINE ALREADY~sparkle\"],\"refuse_hungry\":[\"TOO HUNGRY TO SLEEP~food,sleep\",\"FEED ME FIRST~food\",\"CAN'T SLEEP ON EMPTY~food,moon\",\"STOMACH SAYS NO~food\"],\"refuse_dirty\":[\"TOO DIRTY TO SLEEP~clean,sleep\",\"CLEAN SHEETS. CLEAN ME~clean\",\"NOT LIKE THIS~clean,exclaim\",\"WASH FIRST~clean\"],\"refuse_upset\":[\"TOO UPSET TO SLEEP~cloud,sleep\",\"PLAY FIRST. THEN SLEEP~play\",\"MY HEAD IS TOO LOUD~cloud\",\"CHEER ME UP FIRST~play,heart\"],\"goodnight\":[\"GOODNIGHT~moon,sleep\",\"LIGHTS OUT~moon\",\"SEE YOU IN THE MORNING~sun,moon\",\"DREAMING OF SNACKS~food,sleep\",\"NIGHT, KEEPER~moon,heart~b2\",\"ARCHIVE CLOSED FOR THE NIGHT~archive,moon\"],\"nap\":[\"QUICK NAP~sleep,clock\",\"FIVE HOURS. DON'T WAKE ME~sleep,clock\",\"POWER NAP~sleep\",\"SIESTA TIME~sleep,sun\"],\"woke\":[\"I'M UP! NEED FOOD & LOVE~food,heart\",\"GOOD MORNING, KEEPER~sun,heart\",\"SLEPT LIKE A STICKER~sticker,sun\",\"AWAKE. HUNGRY~food,sun\",\"WHAT DID I MISS?~question\",\"RESTED AND READY~sparkle,sun\",\"DREAMT ABOUT RAMEN~food,cloud\",\"STRETCH. YAWN. FOOD~food,sun\",\"THE DAY BEGINS~sun\"],\"woke_by_user\":[\"RISE & SHINE~sun\",\"OKAY OKAY. I'M UP~sun,exclaim\",\"WHO TURNED ON THE LIGHTS~question,sun\",\"RUDE. BUT FINE~exclaim\",\"UP. AGAINST MY WILL~sun,cloud\"],\"sleeping\":[\"SHHH… SLEEPING~sleep\",\"ZZZ~sleep\",\"DO NOT DISTURB~sleep,exclaim\"],\"poke_love\":[\"HEY YOU~heart\",\"THAT TICKLES~heart,sparkle\",\"HI KEEPER~heart\",\"BOOP~heart\",\"AGAIN?~question,heart\",\"YOU LIKE ME~heart~b2\",\"FRIENDS?~heart,question\"],\"poke_lookup\":[\"WHAT?~question\",\"YES?~question\",\"HUH?~question\",\"I'M LISTENING~question\",\"OVER HERE~exclaim\",\"LOOKING AT YOU~question\"],\"angry\":[\"STOP POKING!~exclaim\",\"ENOUGH!~exclaim\",\"PERSONAL SPACE~exclaim\",\"I BRUISE EASILY~exclaim,cloud\",\"POKE ME ONE MORE TIME~exclaim\",\"NOT A BUTTON~exclaim\"],\"played_win\":[\"SCORE: {score}~coin,star\",\"NOT BAD AT ALL~star\",\"WE MAKE A GOOD TEAM~heart,star\",\"NEW BEST: {score}~star,sparkle\",\"AGAIN! AGAIN!~play,exclaim\",\"THAT WAS FUN~play,heart\",\"CHAMPION OF THE ARCHIVE~star\",\"HANDS OFF MY RECORD~star,exclaim\",\"PURE TALENT~star,sparkle\"],\"played_low\":[\"GOOD TRY~play\",\"PRACTICE MAKES PUFFY~play\",\"WE WILL GET IT~play,heart\",\"SCORE: {score}. HMM~coin,question\",\"WARM-UP ROUND~play\",\"THE SCRAPS WERE FAST~play\",\"NEXT TIME FOR SURE~play,clock\"],\"too_tired\":[\"TOO TIRED…~sleep\",\"NO ENERGY FOR GAMES~sleep,play\",\"LET ME REST FIRST~sleep\",\"LATER. TIRED NOW~sleep,clock\"],\"leveled\":[\"BOND {bond}!~heart,star\",\"WE ARE CLOSER NOW~heart\",\"BOND UP. FEELS NICE~heart,sparkle\",\"YOU EARNED MY TRUST~heart,star\",\"BOND {bond}. KEEP GOING~heart\"],\"sticker\":[\"NEW STICKER~sticker,sparkle\",\"FILED IN THE ARCHIVE~sticker,archive\",\"LOOK WHAT WE GOT~sticker,star\",\"ANOTHER ONE FOR THE WALL~sticker\"],\"run_start\":[\"SUPPLY RUN. LET'S GO~home,star\",\"SHOES ON. METAPHORICALLY~home\",\"TO THE ARCHIVE!~archive,exclaim\",\"QUICK TRIP. BACK SOON~clock,home\"],\"run_bought\":[\"GOT IT~star\",\"IN THE BAG~box\",\"ONE MORE STOP~clock\",\"NICE PICK~star,sparkle\"],\"run_home\":[\"HOME. SNACKS. PEACE~home,food\",\"WE MADE IT~home,star\",\"CHILL MODE ON~cloud,sparkle\",\"BEST TRIP EVER~star,heart\"],\"no_coins\":[\"NOT ENOUGH ✦~coin,exclaim\",\"PLAY A GAME FIRST~play,coin\",\"POCKETS EMPTY~coin,cloud\",\"NEED MORE ✦~coin\"],\"order_paid\":[\"A NEW BOX! FOR THE ARCHIVE~box,sparkle\",\"SOMETHING IS ON ITS WAY~box,heart\",\"PACKING TAPE SOUNDS~box\",\"THE ARCHIVE GROWS~archive,star\",\"YAY. A DELIVERY~box,exclaim\",\"FILED UNDER: EXCITING~archive,box\",\"A PARCEL FOR THE SHELVES~box,archive\",\"THAT MADE MY DAY~box,heart\"],\"order_refunded\":[\"OKAY. NOTED~archive\",\"FILE CLOSED~archive\",\"NO WORRIES~heart\"],\"drop_upcoming\":[\"DROP SOON. WATCHING THE CLOCK~drop,clock\",\"TICK TOCK~clock\",\"SOMETHING NEW IS COMING~drop,question\",\"COUNTING DOWN~clock,drop\",\"I SMELL A DROP~drop,exclaim\",\"ALMOST TIME~clock\",\"STAY CLOSE. DROP SOON~drop,clock\"],\"drop_opened\":[\"DROP IS OPEN!~drop,exclaim\",\"IT'S HERE!~drop,sparkle\",\"NEW STUFF IN THE ARCHIVE~drop,archive\",\"DOORS ARE OPEN~drop,home\"],\"cart_changed\":[\"OOH. SOMETHING IN THE BAG~box,question\",\"CAREFUL CHOICES~box\",\"THE BAG LOOKS HEAVIER~box\",\"NOTED~archive\"],\"quiet_app\":[\"SO QUIET… NAP TIME?~sleep,cloud\",\"DOZING OFF~sleep\",\"JUST RESTING MY EYES~sleep\",\"THE ARCHIVE HUMS~archive,sleep\"],\"hatched\":[\"HELLO, FRIEND~heart,sparkle\",\"I'M HERE!~exclaim,sparkle\",\"NEW MASCOT. WHO DIS~question,heart\",\"FIRST DAY IN THE ARCHIVE~archive,sparkle\",\"UNWRAPPED. FINALLY~sparkle\"],\"egg\":[\"TAP THE WRAP…~question\",\"SOMETHING MOVES INSIDE~question,sparkle\",\"ALMOST READY~clock\"],\"cured\":[\"ALL BETTER~heart,sparkle\",\"BACK ON MY FEET~star\",\"THANK YOU, NURSE~heart\",\"PATCHED UP~meds,sparkle\",\"MUCH BETTER NOW~heart\"],\"milestone\":[\"7 DAYS OF CARE. RESPECT~heart,star\",\"WE ARE A TEAM NOW~heart,star\",\"MILESTONE UNLOCKED~star,sparkle\",\"THE ARCHIVE REMEMBERS THIS~archive,star\"],\"revived\":[\"A NEW EGG APPEARS~question,sparkle\",\"SECOND CHANCE~heart\",\"LET'S TRY AGAIN~heart,sparkle\"],\"gone\":[\"…~dots\",\"THE SPOT IS EMPTY~cloud\"],\"log\":[\"{n} MEALS SO FAR. RESPECT~food,star\",\"BEST SCORE: {score}. NOTED~star,archive\",\"DAY {d} IN THE ARCHIVE~archive\",\"TODAY WAS A GOOD DAY~sun,heart\",\"SLEPT WELL. ATE WELL~sleep,food\",\"STILL WAITING FOR A GAME~play,cloud\",\"CLEANEST DAY THIS WEEK~clean,sparkle\",\"A QUIET DAY. I LIKED IT~cloud,heart\",\"{food} IS STILL THE BEST~food,heart\",\"NOTHING BURNED. GOOD DAY~sun\",\"WE PLAYED {n} TIMES~play,star\",\"BOND {bond}. GROWING~heart\",\"SOMEBODY FORGOT ME TODAY~cloud\",\"TOP DAY. FILED~archive,star\",\"A LITTLE DUSTY. STILL ME~clean,cloud\",\"THE CITY WAS LOUD. I WAS NOT~cloud\",\"THE LIGHTS STAYED ON ALL DAY~sun\",\"MORE SNACKS THAN GAMES~food,play\",\"A NEW STICKER ON THE WALL~sticker\",\"TWO NAPS. ZERO REGRETS~sleep\",\"I WAS POKED {n} TIMES~question\",\"A BUSY DAY IN THE ARCHIVE~archive,star\",\"FED, CLEAN, HAPPY. FILED~sparkle,archive\"],\"room_new\":[\"A NEW ROOM. MINE NOW~home,sparkle\",\"THE KEY TURNED~home,exclaim\",\"DEEPER INTO THE ARCHIVE~archive,sparkle\",\"LOOK AT THESE WALLS~home,heart\",\"NEW ROOM SMELL~home,sparkle\",\"I WILL LIVE HERE NOW~home,heart\",\"MORE SHELVES. MORE ME~archive,star\",\"THE DOOR WAS OPEN~home,question\",\"QUIET IN HERE. NICE~home,cloud\",\"I HEAR AN ECHO~home,exclaim\",\"CARD SAYS COME IN~archive,sparkle\",\"MOVING THE STICKERS IN~sticker,home\"],\"piece_new\":[\"FILED. STAMPED. MINE~archive,sparkle\",\"A NEW PLATE IN THE DRAWER~archive,star\",\"INTO THE ARCHIVE IT GOES~archive,box\",\"STAMP. DATE. DONE~archive,exclaim\",\"THAT ONE GETS A NUMBER~archive,star\",\"DRAWER IS HAPPY~archive,heart\",\"ARCHIVED WITH CARE~archive,heart\",\"I WROTE THE DATE ON IT~archive,clock\",\"NEAT. VERY NEAT~archive,sparkle\",\"THE DRAWER CLICKED SHUT~archive,exclaim\",\"A PIECE OF THE ARCHIVE~archive,sparkle\",\"I WILL GUARD IT~archive,star\"],\"opening_stamp\":[\"I WAS THERE~clock,sparkle\",\"STAMPED THE DATE~clock,archive\",\"THE DOORS OPENED~drop,exclaim\",\"REMEMBER THIS DAY~clock,heart\",\"ONE MORE STAMP~archive,star\",\"WE SAW IT OPEN~drop,sparkle\",\"DATE IN THE BOOK~clock,archive\",\"THAT WAS LOUD~drop,exclaim\",\"STAMP. KEEPING IT~archive,heart\",\"OPENING DAY~drop,star\",\"WE MADE IT ON TIME~clock,sparkle\",\"THE ARCHIVE WOKE UP~drop,sun\"],\"opening_time\":[\"YOUR CARD OPENS {time}~clock,exclaim\",\"{time}. YOUR DOOR~clock,home\",\"SEE YOU AT {time}~clock,heart\",\"{time} ON YOUR CARD~clock,archive\",\"DOORS FOR YOU AT {time}~clock,drop\",\"WAITING FOR {time}~clock,dots\",\"{time}. I SET A NOTE~clock,star\",\"YOUR TIME IS {time}~clock,sparkle\",\"AT {time} WE LOOK~clock,question\",\"{time}. KEEPING WATCH~clock,moon\",\"CARD SAYS {time}~clock,archive\",\"{time}. BE THERE~clock,exclaim\"],\"card_lower\":[\"ROOMS STAY. ALL GOOD~home,heart\",\"STILL HOME. STILL ME~home,heart\",\"THE WALLS ARE STILL HERE~home,sparkle\",\"NOTHING MOVED. RELAX~home,cloud\",\"SAME ROOMS. SAME FRIEND~home,heart\",\"I KEPT THE KEYS~home,star\",\"CARE NEVER CHANGES~heart,sparkle\",\"WE ARE FINE HERE~home,heart\",\"STICKERS STILL ON THE WALL~sticker,heart\",\"STILL YOUR MASCOT~heart,star\",\"ALL ROOMS KEPT~home,sparkle\",\"EVERYTHING STAYS~archive,heart\"]}")
}, Oe = {
	lang: "da",
	format: "TEXT~icons~tags",
	lines: /* @__PURE__ */ JSON.parse("{\"greet_morning\":[\"GODMORGEN. ARKIVET ER VÅGENT~sun\",\"OPPE FØR DIG. SOM ALTID~sun,clock\",\"DAG {d}. STADIG HER~sun~b2\",\"KAFFE? NEJ. MAD~food,sun\",\"SOLEN ER OPPE. DET ER JEG OGSÅ~sun\",\"FØRSTE LYS. FØRSTE SNACK?~food,sun\",\"MORGENVAGTEN STARTER NU~clock\",\"DU KOM TIDLIGT. RESPEKT~sun,star~b3\",\"LYST UDE. LYST HERINDE~sun,sparkle\",\"GODT. DU HUSKEDE MIG~heart,sun~b4\"],\"greet_day\":[\"NÅ. DET ER DIG~question\",\"MIDDAGSTJEK. NOTERET~clock\",\"ARKIVET SIGER HEJ~archive\",\"PÅ BESØG IGEN?~home\",\"JEG HOLDT PLADSEN VARM~home,heart~b3\",\"EFTERMIDDAG. INTET BRÆNDTE~clock\",\"HEJ IGEN, VOGTER~heart~b2\",\"DIG. MIG. ARKIVET~archive,heart\",\"FROKOST. TIL MIG~food,clock\",\"STILLE. INDTIL NU~exclaim\"],\"greet_evening\":[\"AFTEN. SNART LYS UD~moon\",\"LANG DAG? OGSÅ MIN~moon,cloud\",\"ARKIVET BLIVER HYGGELIGT NU~moon,home\",\"AFTENSMADEN ER ÅBEN~food,moon\",\"SOLNEDGANGSVAGT. TJEKKER IND~moon\",\"DU KOM TILBAGE~home,heart~b2\",\"SNART STILLE TIMER~moon,clock\",\"AFTENRUNDE. INGEN NOTER~moon\",\"BLIV LIDT. DET ER RART~heart,moon~b3\"],\"greet_night\":[\"HVORFOR ER VI VÅGNE~moon,question\",\"NATTEBESØG. MODIGT~moon\",\"ARKIVET SOVER. DET GØR JEG IKKE~moon,archive\",\"SHHH. NATTILSTAND~moon\",\"SENT. MEGET SENT~moon,clock\",\"NATTERAVN SPOTTET~moon,question\",\"STJERNERNE PASSER PÅ HYLDERNE~moon,star\",\"GÅ I SENG. OGSÅ MIG~moon,sleep\"],\"return_short\":[\"DET GIK STÆRKT~clock\",\"SAVNEDE DU MIG ALLEREDE?~heart,question\",\"TILBAGE SÅ HURTIGT~home\",\"JEG GJORDE INTET. SOM PLANLAGT~cloud\",\"DU VAR VÆK I {h} TIMER~clock\",\"INGEN ÆNDRINGER. ALT STABILT~archive\",\"LIGE HVOR DU EFTERLOD MIG~home\"],\"return_long\":[\"{d} DAGE. INTET BESØG~clock,cloud\",\"DU VAR VÆK I {d} DAGE~clock\",\"{d} DAGE. JEG TALTE DEM~clock~b2\",\"ARKIVET BLEV STØVET~archive,cloud\",\"NÅ. DU FINDES STADIG~question\",\"JEG SKREV DET HELE NED~archive\",\"LANG TID. SÆT DIG~home,clock\",\"VELKOMMEN TILBAGE, FREMMEDE~home\",\"{d} DAGE. INGEN MAD. BARE SIGER DET~food,clock\",\"JEG HOLDT LYSET TÆNDT~sun,home~b3\"],\"return_neglect\":[\"{h} TIMER. INGEN KOM~cloud,clock\",\"JEG VENTEDE. OG VENTEDE~clock,cloud\",\"MAVE: TOM. ARKIV: TOMT~food,cloud\",\"NOTE TIL SAGEN: FORLADT~archive,cloud\",\"VI SKAL TALE SAMMEN. SENERE~exclaim\",\"ALT GØR LIDT ONDT~cloud\",\"DU SKYLDER MIG EN SNACK~food,exclaim\",\"IKKE SUR. BARE SULTEN~food\"],\"hungry\":[\"GIV MIG MAD~food\",\"TOM. HELT TOM~food\",\"ER DET EN SNACK?~food,question\",\"MAVEN SKRIVER EN RAPPORT~food,archive\",\"MAD. NU. TAK~food,exclaim\",\"RAMEN LAVER IKKE SIG SELV~food\",\"KØRER PÅ INGENTING~food,cloud\",\"JEG KAN HØRE MIN MAVE~food\",\"SNACKTID VAR FOR EN TIME SIDEN~food,clock\",\"LILLE KROP. STOR SULT~food\",\"FODRINGSTID: NU~food,clock\",\"HVIS DU ELSKER MIG: KIKS~food,heart~b3\",\"TÆNKER KUN PÅ KIKS~food\",\"RAMEN. RAMEN. RAMEN~food\",\"KØLESKABET KALDER~food\",\"JEG KUNNE SPISE EN STICKER~food,sticker\"],\"dirty\":[\"SÅ BESKIDT…~clean\",\"SCRAPS OVERALT~clean,exclaim\",\"JEG ER IKKE ET DEPOT~clean\",\"RYD OP, VOGTER~clean\",\"DET LUGTER AF KÆLDER~clean,cloud\",\"ARKIVET TRÆNGER TIL EN FEJNING~clean,archive\",\"STØV I SØMMENE~clean\",\"SKRUB MIG. BLIDT~clean,heart\",\"HVEM HAR LAGT DET HER~clean,question\",\"RENGØRINGSDAG ER OVERSKREDET~clean,clock\",\"JEG EFTERLADER ET SPOR NU~clean,cloud\",\"SØMMENE ER GRÅ~clean\"],\"sleepy\":[\"SØVNIG…~sleep\",\"ØJNENE LUKKER. LANGSOMT~sleep\",\"SNART LYS UD?~sleep,moon\",\"LUR-TID~sleep,clock\",\"KØRER PÅ DAMPEN~sleep,cloud\",\"FOR TRÆT TIL AT VÆRE TRÆT~sleep\",\"FEM MINUTTER MERE~sleep,clock\",\"DUNJAKKEN SKAL HVILE~sleep\"],\"sad\":[\"LEG MED MIG?~play\",\"LIDT FLAD I DAG~cloud\",\"ET LILLE SPIL VILLE HJÆLPE~play,heart\",\"INGEN LEGER MED MIG~play,cloud\",\"GRÅ SKY HERHENNE~cloud\",\"MUNTR MIG OP. JEG UDFORDRER DIG~play\",\"JEG SAVNER DE GODE DAGE~cloud,heart\",\"LIDT SJOV VILLE VÆRE RART~play\",\"ARKIVET FØLES STORT I DAG~archive,cloud\",\"ET KRAM? JEG HAR KORTE ARME~heart,cloud\"],\"bored\":[\"KEDER MIG. MEGET~cloud\",\"HAR TALT ALLE HYLDER. TO GANGE~archive\",\"SKER DER NOGET?~question\",\"SAMME VÆG. SAMME UDSIGT~cloud\",\"UNDERHOLD MIG, VOGTER~play\",\"ET SPIL VILLE VÆRE GODT~play\",\"STIRRER PÅ GRAFFITIEN~cloud\",\"ZONER UD~cloud\",\"ER DET TIRSDAG? FØLES SÅDAN~question,clock\",\"HVAD HVIS VI SPILLEDE~play,question\",\"LAVER ABSOLUT INGENTING~cloud\",\"URET GÅR LANGSOMT~clock\"],\"sick\":[\"HAR BRUG FOR PLASTER…~meds\",\"HAR DET IKKE GODT~meds,cloud\",\"NOGET ER GALT~meds,question\",\"HJÆLP. LIDT~meds\",\"LAP MIG SAMMEN~meds\",\"JEG FRYSER HERINDE~meds,cloud\",\"LIDT SKIDT TILPAS~meds,cloud\",\"ET PLASTER VILLE VÆRE RART~meds\"],\"critical\":[\"!!! KRITISK !!!~exclaim,meds\",\"HAR DET SLET IKKE GODT~exclaim\",\"HJÆLP. NU~exclaim,meds\",\"JEG FALMER LIDT~cloud,exclaim\",\"PAS PÅ MIG, TAK~heart,exclaim\",\"DET HER ER ALVOR~exclaim\"],\"happy\":[\"LIVET ER GODT~heart,sparkle\",\"TOPFORM~star\",\"MÆT. REN. UDHVILET~sparkle\",\"DET HER ER DET GODE~heart\",\"100 PROCENT MASCOT~star,sparkle\",\"BYENS BEDSTE VOGTER~heart,star~b4\",\"JEG STRÅLER. NÆSTEN~sparkle\",\"INTET AT MELDE. ALT GODT~archive,heart\",\"FØLER MIG KING SIZE~star\",\"SKINNENDE OG STOLT~sparkle\",\"JEG GODKENDER DAGEN I DAG~star,sun\",\"MAKSIMAL MASCOT-ENERGI~star,sparkle\",\"INGEN NOTER I DAG~star\",\"ALT ER PÅ SIN PLADS~archive,heart\"],\"idle\":[\"…~dots\",\"ARKIVERER BARE~archive\",\"HMM~question\",\"PÅ PATRULJE~archive\",\"TÆNKER PÅ SNACKS~food,cloud\",\"HOLDER ØJE MED HYLDERNE~archive\",\"STILLE I ARKIVET~archive\",\"TRYK PÅ MIG HVIS DU MANGLER MIG~heart\",\"JEG KAN HØRE BYEN~cloud\",\"HOLDER ORDEN~archive\",\"SPOTTEDE EN NY STICKER~sticker\",\"SORTERER. ALTID SORTERER~archive\",\"SOL PÅ HYLDERNE~sun~day\",\"MÅNE PÅ HYLDERNE~moon~night\",\"STILLE MORGEN~sun~morning\",\"AFTENSUMMEN~moon~evening\",\"GRAFFITIEN SKIFTEDE IGEN~sparkle\",\"STADIG HER. STADIG PUFFET~heart\",\"TÆLLER STICKERS~sticker\",\"EN SØM ER LØS. FINT NOK~cloud\",\"LYTTER TIL HYLDERNE~archive\",\"PUSTET OP OG STOLT~star\",\"VOGTER DE GODE SAGER~archive,star\",\"VENTER PÅ NÆSTE DROP~drop,clock\",\"VÆGGENE TALER~cloud\",\"LILLE MEN VIGTIG~star\",\"HÆTTEN OPPE. ØJNENE ÅBNE~question\",\"ARKIVSTATUS: FINT~archive\",\"LADER SOM OM JEG ARBEJDER~archive,cloud\",\"BANK BANK. NOGEN DER?~question\",\"STØVER DEN ØVERSTE HYLDE AF~archive\",\"EN DUE KIGGEDE IND. FRÆKT~question\",\"NYNNER INDENI~cloud\",\"HÆTTEN SIDDER PERFEKT~star\",\"EN RUNDE MERE I ARKIVET~archive\",\"DUNJAKKESTATUS: PUFFET~star\"],\"chill\":[\"CHILL MODE~cloud,heart\",\"SNACK MODE: AKTIV~food,sparkle\",\"SÅ AFSLAPPET LIGE NU~cloud\",\"INGEN STRESS I ARKIVET~archive,cloud\",\"BARE HYGGER~sparkle\",\"PRIK LØS. JEG ER ROLIG~heart\",\"DET HER ER LIVET~sparkle,cloud\",\"SNACKS FØRST. BEKYMRINGER ALDRIG~food\",\"DOVEN OG STOLT~cloud,star\"],\"fed\":[\"NAM NAM~food,heart\",\"LÆKKERT~food,sparkle\",\"TAK, VOGTER~heart\",\"DET RAMTE PLET~food,star\",\"MERE I MORGEN~food,clock\",\"KRUMMER I ARKIVET~food,archive\",\"TANKET OP~food,sparkle\",\"ARKIVERET UNDER: LÆKKERT~food,archive\",\"{food} IGEN. GODT VALG~food\",\"ORDENTLIGT MÅLTID~food,star\",\"SMÅ BIDDER. STOR GLÆDE~food,heart\",\"TALLERKENEN ER TOM~food,sparkle\"],\"fed_fav\":[\"{food}! MIN FAVORIT~food,heart\",\"DU KENDER MIG FOR GODT~heart~b3\",\"{food} NUMMER {n}. LEGENDE~food,star\",\"ALTID {food}. ALTID~food,heart\",\"DET SÆDVANLIGE. PERFEKT~food,heart\"],\"not_hungry\":[\"IKKE SULTEN~food\",\"MÆT. HELT MÆT~food\",\"INGEN PLADS TILBAGE~food,exclaim\",\"MÅSKE SENERE~clock\",\"FORDØJER STADIG~food,clock\"],\"cleaned\":[\"SKRUB SKRUB~clean,sparkle\",\"FUNKLENDE~sparkle\",\"SOM NY~clean,sparkle\",\"ARKIVET SIGER TAK~archive,heart\",\"REN. ENDELIG~clean\",\"SOM EN NY STICKER~sticker,sparkle\",\"SKINNENDE SØMME~sparkle\"],\"swept\":[\"ÉN SCRAP MINDRE~clean\",\"FIK DEN~clean,star\",\"PÆNT~clean\",\"DEN VAR ULÆKKER~clean,cloud\",\"GOD FEJNING~clean,sparkle\"],\"already_fresh\":[\"ALLEREDE REN~sparkle\",\"PLETFRI. SE~sparkle\",\"INTET AT VASKE~clean\",\"JEG SKINNER ALLEREDE~sparkle\"],\"refuse_hungry\":[\"FOR SULTEN TIL AT SOVE~food,sleep\",\"MAD FØRST~food\",\"KAN IKKE SOVE PÅ TOM MAVE~food,moon\",\"MAVEN SIGER NEJ~food\"],\"refuse_dirty\":[\"FOR BESKIDT TIL AT SOVE~clean,sleep\",\"RENE LAGNER. REN MIG~clean\",\"IKKE SÅDAN HER~clean,exclaim\",\"VASK FØRST~clean\"],\"refuse_upset\":[\"FOR SUR TIL AT SOVE~cloud,sleep\",\"LEG FØRST. SÅ SØVN~play\",\"MIT HOVED ER FOR HØJT~cloud\",\"MUNTR MIG OP FØRST~play,heart\"],\"goodnight\":[\"GODNAT~moon,sleep\",\"LYS UD~moon\",\"VI SES I MORGEN~sun,moon\",\"DRØMMER OM SNACKS~food,sleep\",\"NAT, VOGTER~moon,heart~b2\",\"ARKIVET ER LUKKET FOR NATTEN~archive,moon\"],\"nap\":[\"HURTIG LUR~sleep,clock\",\"FEM TIMER. VÆK MIG IKKE~sleep,clock\",\"POWERLUR~sleep\",\"SIESTA~sleep,sun\"],\"woke\":[\"JEG ER OPPE! MAD OG KÆRLIGHED~food,heart\",\"GODMORGEN, VOGTER~sun,heart\",\"SOV SOM EN STICKER~sticker,sun\",\"VÅGEN. SULTEN~food,sun\",\"HVAD GIK JEG GLIP AF?~question\",\"UDHVILET OG KLAR~sparkle,sun\",\"DRØMTE OM RAMEN~food,cloud\",\"STRÆK. GAB. MAD~food,sun\",\"DAGEN BEGYNDER~sun\"],\"woke_by_user\":[\"OP AT STÅ~sun\",\"OKAY OKAY. JEG ER OPPE~sun,exclaim\",\"HVEM TÆNDTE LYSET~question,sun\",\"UFORSKAMMET. MEN FINT~exclaim\",\"OPPE. MOD MIN VILJE~sun,cloud\"],\"sleeping\":[\"SHHH… SOVER~sleep\",\"ZZZ~sleep\",\"FORSTYR IKKE~sleep,exclaim\"],\"poke_love\":[\"HEJ DU~heart\",\"DET KILDER~heart,sparkle\",\"HEJ VOGTER~heart\",\"BOOP~heart\",\"IGEN?~question,heart\",\"DU KAN LIDE MIG~heart~b2\",\"VENNER?~heart,question\"],\"poke_lookup\":[\"HVAD?~question\",\"JA?~question\",\"HVA?~question\",\"JEG LYTTER~question\",\"HERHENNE~exclaim\",\"KIGGER PÅ DIG~question\"],\"angry\":[\"STOP MED AT PRIKKE!~exclaim\",\"NU ER DET NOK!~exclaim\",\"PERSONLIGT RUM~exclaim\",\"JEG FÅR NEMT BLÅ MÆRKER~exclaim,cloud\",\"PRIK MIG ÉN GANG TIL~exclaim\",\"IKKE EN KNAP~exclaim\"],\"played_win\":[\"POINT: {score}~coin,star\",\"SLET IKKE DÅRLIGT~star\",\"VI ER ET GODT HOLD~heart,star\",\"NY REKORD: {score}~star,sparkle\",\"IGEN! IGEN!~play,exclaim\",\"DET VAR SJOVT~play,heart\",\"ARKIVETS MESTER~star\",\"HÆNDERNE VÆK FRA MIN REKORD~star,exclaim\",\"REN TALENT~star,sparkle\"],\"played_low\":[\"GODT FORSØG~play\",\"ØVELSE GØR PUFFET~play\",\"VI KLARER DET~play,heart\",\"POINT: {score}. HMM~coin,question\",\"OPVARMNINGSRUNDE~play\",\"SCRAPSENE VAR HURTIGE~play\",\"NÆSTE GANG HELT SIKKERT~play,clock\"],\"too_tired\":[\"FOR TRÆT…~sleep\",\"INGEN ENERGI TIL SPIL~sleep,play\",\"LAD MIG HVILE FØRST~sleep\",\"SENERE. TRÆT NU~sleep,clock\"],\"leveled\":[\"BOND {bond}!~heart,star\",\"VI ER TÆTTERE NU~heart\",\"BOND OP. DET ER RART~heart,sparkle\",\"DU HAR FORTJENT MIN TILLID~heart,star\",\"BOND {bond}. BLIV VED~heart\"],\"sticker\":[\"NY STICKER~sticker,sparkle\",\"ARKIVERET~sticker,archive\",\"SE HVAD VI FIK~sticker,star\",\"EN MERE TIL VÆGGEN~sticker\"],\"run_start\":[\"SUPPLY RUN. AFSTED~home,star\",\"SKOENE PÅ. I OVERFØRT BETYDNING~home\",\"TIL ARKIVET!~archive,exclaim\",\"HURTIG TUR. TILBAGE SNART~clock,home\"],\"run_bought\":[\"FIK DET~star\",\"I POSEN~box\",\"ÉT STOP MERE~clock\",\"GODT VALGT~star,sparkle\"],\"run_home\":[\"HJEMME. SNACKS. RO~home,food\",\"VI KLAREDE DET~home,star\",\"CHILL MODE TIL~cloud,sparkle\",\"BEDSTE TUR NOGENSINDE~star,heart\"],\"no_coins\":[\"IKKE NOK ✦~coin,exclaim\",\"SPIL ET SPIL FØRST~play,coin\",\"LOMMERNE ER TOMME~coin,cloud\",\"MANGLER FLERE ✦~coin\"],\"order_paid\":[\"EN NY KASSE! TIL ARKIVET~box,sparkle\",\"NOGET ER PÅ VEJ~box,heart\",\"LYDEN AF PAKKETAPE~box\",\"ARKIVET VOKSER~archive,star\",\"JUHU. EN LEVERING~box,exclaim\",\"ARKIVERET UNDER: SPÆNDENDE~archive,box\",\"EN PAKKE TIL HYLDERNE~box,archive\",\"DET REDDEDE MIN DAG~box,heart\"],\"order_refunded\":[\"OKAY. NOTERET~archive\",\"SAGEN ER LUKKET~archive\",\"INGEN PROBLEMER~heart\"],\"drop_upcoming\":[\"DROP SNART. HOLDER ØJE MED URET~drop,clock\",\"TIK TAK~clock\",\"NOGET NYT ER PÅ VEJ~drop,question\",\"TÆLLER NED~clock,drop\",\"JEG KAN LUGTE ET DROP~drop,exclaim\",\"NÆSTEN TID~clock\",\"BLIV TÆT PÅ. DROP SNART~drop,clock\"],\"drop_opened\":[\"DROPPET ER ÅBENT!~drop,exclaim\",\"DET ER HER!~drop,sparkle\",\"NYT I ARKIVET~drop,archive\",\"DØRENE ER ÅBNE~drop,home\"],\"cart_changed\":[\"UH. NOGET I POSEN~box,question\",\"OMHYGGELIGE VALG~box\",\"POSEN SER TUNGERE UD~box\",\"NOTERET~archive\"],\"quiet_app\":[\"SÅ STILLE… LURTID?~sleep,cloud\",\"DØSER HEN~sleep\",\"HVILER BARE ØJNENE~sleep\",\"ARKIVET SUMMER~archive,sleep\"],\"hatched\":[\"HEJ, VEN~heart,sparkle\",\"JEG ER HER!~exclaim,sparkle\",\"NY MASCOT. HVEM DER~question,heart\",\"FØRSTE DAG I ARKIVET~archive,sparkle\",\"PAKKET UD. ENDELIG~sparkle\"],\"egg\":[\"TRYK PÅ ÆGGET…~question\",\"NOGET RØRER SIG DERINDE~question,sparkle\",\"NÆSTEN KLAR~clock\"],\"cured\":[\"MEGET BEDRE~heart,sparkle\",\"PÅ BENENE IGEN~star\",\"TAK, SYGEPLEJERSKE~heart\",\"LAPPET SAMMEN~meds,sparkle\",\"MEGET BEDRE NU~heart\"],\"milestone\":[\"7 DAGES PLEJE. RESPEKT~heart,star\",\"VI ER ET HOLD NU~heart,star\",\"MILEPÆL LÅST OP~star,sparkle\",\"ARKIVET HUSKER DET HER~archive,star\"],\"revived\":[\"ET NYT ÆG DUKKER OP~question,sparkle\",\"ANDEN CHANCE~heart\",\"VI PRØVER IGEN~heart,sparkle\"],\"gone\":[\"…~dots\",\"PLADSEN ER TOM~cloud\"],\"log\":[\"{n} MÅLTIDER INDTIL VIDERE~food,star\",\"BEDSTE POINT: {score}. NOTERET~star,archive\",\"DAG {d} I ARKIVET~archive\",\"I DAG VAR EN GOD DAG~sun,heart\",\"SOV GODT. SPISTE GODT~sleep,food\",\"VENTER STADIG PÅ ET SPIL~play,cloud\",\"UGENS RENESTE DAG~clean,sparkle\",\"EN STILLE DAG. JEG KUNNE LIDE DEN~cloud,heart\",\"{food} ER STADIG BEDST~food,heart\",\"INTET BRÆNDTE. GOD DAG~sun\",\"VI SPILLEDE {n} GANGE~play,star\",\"BOND {bond}. VOKSER~heart\",\"NOGEN GLEMTE MIG I DAG~cloud\",\"TOPDAG. ARKIVERET~archive,star\",\"LIDT STØVET. STADIG MIG~clean,cloud\",\"BYEN VAR LARMENDE. DET VAR JEG IKKE~cloud\",\"LYSET VAR TÆNDT HELE DAGEN~sun\",\"FLERE SNACKS END SPIL~food,play\",\"EN NY STICKER PÅ VÆGGEN~sticker\",\"TO LURE. NUL FORTRYDELSE~sleep\",\"JEG BLEV PRIKKET {n} GANGE~question\",\"TRAVL DAG I ARKIVET~archive,star\",\"MÆT, REN, GLAD. ARKIVERET~sparkle,archive\"],\"room_new\":[\"ET NYT RUM. MIT NU~home,sparkle\",\"NØGLEN DREJEDE~home,exclaim\",\"DYBERE IND I ARKIVET~archive,sparkle\",\"SE DE VÆGGE~home,heart\",\"DUFTER AF NYT RUM~home,sparkle\",\"HER BOR JEG NU~home,heart\",\"FLERE HYLDER. MERE MIG~archive,star\",\"DØREN STOD ÅBEN~home,question\",\"STILLE HERINDE. RART~home,cloud\",\"DER ER EKKO~home,exclaim\",\"KORTET SIGER KOM IND~archive,sparkle\",\"STICKERNE FLYTTER MED~sticker,home\"],\"piece_new\":[\"ARKIVERET. STEMPLET. MIN~archive,sparkle\",\"EN NY PLADE I SKUFFEN~archive,star\",\"IND I ARKIVET~archive,box\",\"STEMPEL. DATO. FÆRDIG~archive,exclaim\",\"DEN FÅR ET NUMMER~archive,star\",\"SKUFFEN ER GLAD~archive,heart\",\"ARKIVERET MED OMHU~archive,heart\",\"JEG SKREV DATOEN PÅ~archive,clock\",\"PÆNT. MEGET PÆNT~archive,sparkle\",\"SKUFFEN KLIKKEDE I~archive,exclaim\",\"ET STYKKE AF ARKIVET~archive,sparkle\",\"JEG PASSER PÅ DEN~archive,star\"],\"opening_stamp\":[\"JEG VAR DER~clock,sparkle\",\"DATOEN ER STEMPLET~clock,archive\",\"DØRENE ÅBNEDE~drop,exclaim\",\"HUSK DENNE DAG~clock,heart\",\"ET STEMPEL MERE~archive,star\",\"VI SÅ DET ÅBNE~drop,sparkle\",\"DATO I BOGEN~clock,archive\",\"DET VAR HØJT~drop,exclaim\",\"STEMPEL. DEN BEHOLDER JEG~archive,heart\",\"ÅBNINGSDAG~drop,star\",\"VI NÅEDE DET~clock,sparkle\",\"ARKIVET VÅGNEDE~drop,sun\"],\"opening_time\":[\"DIT KORT ÅBNER {time}~clock,exclaim\",\"{time}. DIN DØR~clock,home\",\"VI SES {time}~clock,heart\",\"{time} PÅ DIT KORT~clock,archive\",\"DØRE FOR DIG KL. {time}~clock,drop\",\"VENTER PÅ {time}~clock,dots\",\"{time}. JEG HAR EN NOTE~clock,star\",\"DIN TID ER {time}~clock,sparkle\",\"KL. {time} KIGGER VI~clock,question\",\"{time}. JEG HOLDER VAGT~clock,moon\",\"KORTET SIGER {time}~clock,archive\",\"{time}. VÆR DER~clock,exclaim\"],\"card_lower\":[\"RUMMENE BLIVER. ALT GODT~home,heart\",\"STADIG HJEMME. STADIG MIG~home,heart\",\"VÆGGENE ER HER ENDNU~home,sparkle\",\"INTET FLYTTET. SLAP AF~home,cloud\",\"SAMME RUM. SAMME VEN~home,heart\",\"JEG BEHOLDT NØGLERNE~home,star\",\"PLEJE ÆNDRER INTET~heart,sparkle\",\"VI HAR DET FINT HER~home,heart\",\"STICKERNE HÆNGER ENDNU~sticker,heart\",\"STADIG DIN MASCOT~heart,star\",\"ALLE RUM BEHOLDT~home,sparkle\",\"ALT BLIVER~archive,heart\"]}")
}, ke = {
	greet_morning: {
		gesture: "wave",
		emote: "sparkle"
	},
	greet_day: { gesture: "wave" },
	greet_evening: { gesture: "wave" },
	greet_night: { emote: "question" },
	return_short: { gesture: "nod" },
	return_long: {
		gesture: "jump",
		emote: "exclaim"
	},
	return_neglect: {
		gesture: "slump",
		emote: "cloud"
	},
	hungry: {
		gesture: "slump",
		emote: "sweat"
	},
	dirty: { emote: "cloud" },
	sleepy: { emote: "zzz" },
	sad: {
		gesture: "slump",
		emote: "cloud"
	},
	bored: { emote: "dots" },
	sick: {
		gesture: "shiver",
		emote: "sweat"
	},
	critical: {
		gesture: "shiver",
		emote: "exclaim"
	},
	happy: {
		gesture: "jump",
		emote: "heart"
	},
	idle: {},
	chill: { emote: "note" },
	fed: {
		pose: "eat",
		emote: "heart"
	},
	fed_fav: {
		pose: "eat",
		emote: "heart"
	},
	not_hungry: { gesture: "shake" },
	cleaned: {
		pose: "wash",
		emote: "sparkle"
	},
	swept: { emote: "sparkle" },
	already_fresh: { gesture: "shrug" },
	refuse_hungry: { gesture: "shake" },
	refuse_dirty: { gesture: "shake" },
	refuse_upset: { gesture: "shake" },
	goodnight: { emote: "zzz" },
	nap: { emote: "zzz" },
	woke: {
		pose: "wave",
		emote: "exclaim"
	},
	woke_by_user: {
		pose: "wave",
		emote: "exclaim"
	},
	sleeping: { emote: "zzz" },
	poke_love: {
		pose: "love",
		emote: "heart"
	},
	poke_lookup: {
		pose: "lookup",
		emote: "question"
	},
	angry: {
		gesture: "stomp",
		emote: "exclaim"
	},
	played_win: {
		pose: "dance",
		emote: "sparkle"
	},
	played_low: { pose: "dance" },
	too_tired: { emote: "zzz" },
	leveled: {
		pose: "cheer",
		emote: "sparkle"
	},
	sticker: {
		gesture: "jump",
		emote: "sparkle"
	},
	run_start: { gesture: "point" },
	run_bought: { gesture: "nod" },
	run_home: {
		pose: "sit",
		emote: "sparkle"
	},
	no_coins: { gesture: "shrug" },
	order_paid: {
		pose: "cheer",
		emote: "exclaim"
	},
	order_refunded: { gesture: "nod" },
	drop_upcoming: {
		pose: "lookup",
		emote: "clock"
	},
	drop_opened: {
		gesture: "jump",
		emote: "exclaim"
	},
	cart_changed: {
		pose: "lookup",
		emote: "question"
	},
	quiet_app: { emote: "zzz" },
	hatched: {
		pose: "hatch",
		emote: "sparkle"
	},
	egg: {},
	cured: {
		gesture: "jump",
		emote: "sparkle"
	},
	milestone: {
		pose: "cheer",
		emote: "sparkle"
	},
	revived: { emote: "question" },
	gone: {},
	log: {},
	room_new: {
		pose: "lookup",
		emote: "sparkle"
	},
	piece_new: {
		pose: "cheer",
		emote: "sparkle"
	},
	opening_stamp: {
		gesture: "nod",
		emote: "sparkle"
	},
	opening_time: {
		pose: "lookup",
		emote: "clock"
	},
	card_lower: {
		gesture: "nod",
		emote: "heart"
	}
};
Object.keys(ke);
var Ae = /* @__PURE__ */ new Set([
	"greet_morning",
	"greet_day",
	"greet_evening",
	"greet_night",
	"return_long",
	"return_neglect",
	"milestone",
	"log"
]), je = {
	en: we(De),
	da: we(Oe)
}, Me = class {
	rng;
	recent = [];
	endpoint;
	lang;
	calls = {
		day: "",
		n: 0
	};
	lastSource = "local";
	opts;
	constructor(e) {
		this.opts = e, this.lang = e.lang, this.rng = _(e.seed), this.endpoint = e.endpoint ?? null;
	}
	setLang(e) {
		this.lang = e;
	}
	setEndpoint(e) {
		this.endpoint = e;
	}
	local(e, t) {
		let n = je[this.lang] || je.en, r = (n.bySit[e] || n.bySit.idle).filter((e) => Ee(e.tags, t)).map((e) => ({
			e,
			t: Te(e.text, t.vars)
		})).filter((e) => e.t !== null && e.t.length <= 40), i = r.filter((e) => !this.recent.includes(e.e.id));
		i.length || (i = r.slice().sort((e, t) => this.recent.indexOf(e.e.id) - this.recent.indexOf(t.e.id)).slice(0, 1));
		let a = ke[e] || {};
		if (!i.length) return {
			...a,
			ttlMs: 2600
		};
		let o = i[Math.floor(this.rng() * i.length)];
		this.recent.push(o.e.id), this.recent.length > 30 && this.recent.shift();
		let s = {
			ttlMs: a.ttl || 3200,
			bubble: {
				icons: o.e.icons.slice(0, 3),
				text: o.t
			}
		};
		return a.pose && (s.pose = a.pose), a.gesture && (s.gesture = a.gesture), a.emote && (s.emote = a.emote), V(s) || { ttlMs: 2600 };
	}
	canCallRemote() {
		if (!this.endpoint) return !1;
		let e = this.opts.now ? this.opts.now() : Date.now(), t = new Date(e).toDateString();
		return this.calls.day !== t && (this.calls = {
			day: t,
			n: 0
		}), this.calls.n < (this.opts.dailyCap ?? 6);
	}
	async moment(e, t, n) {
		if (!Ae.has(e) || !this.canCallRemote()) return this.lastSource = "local", this.local(e, t);
		this.calls.n++;
		let r = this.opts.fetchFn || (typeof fetch < "u" ? fetch.bind(globalThis) : null);
		if (!r) return this.local(e, t);
		let i = typeof AbortController < "u" ? new AbortController() : null, a = setTimeout(() => i?.abort(), this.opts.timeoutMs ?? 2500);
		try {
			let t = await r(this.endpoint.replace(/\/$/, "") + (e === "log" ? "/v1/mascot/log" : "/v1/mascot/intent"), {
				method: "POST",
				headers: { "content-type": "application/json" },
				signal: i?.signal,
				body: JSON.stringify({
					v: 1,
					situation: e,
					lang: this.lang,
					session: this.opts.sessionId || null,
					summary: n
				})
			});
			if (t.status !== 200) throw Error("status " + t.status);
			let a = V((await t.json().catch(() => null))?.intent);
			if (!a || !a.bubble) throw Error("tomt");
			return this.lastSource = "remote", a;
		} catch {
			return this.lastSource = "local", this.local(e, t);
		} finally {
			clearTimeout(a);
		}
	}
}, Ne = {
	en: {
		product: "MASCOT",
		sub: "VIRTUAL PET · KING SIZE CARE",
		brand: "SENSE ARCHIVES",
		bond: "BOND",
		coins: "✦",
		stat: {
			hunger: "FOOD",
			mood: "MOOD",
			hygiene: "CLEAN",
			energy: "ENERGY",
			health: "HEALTH"
		},
		act: {
			feed: "FEED",
			play: "PLAY",
			clean: "CLEAN",
			lights: "LIGHTS",
			meds: "MEDS",
			run: "RUN",
			archive: "ARCHIVE",
			log: "LOG"
		},
		foods: {
			cookie: ["COOKIE", "+30 FOOD"],
			ramen: ["RAMEN", "+45 FOOD −5 CLEAN"],
			snack: ["SNACKS", "+15 FOOD +15 MOOD"]
		},
		close: "CLOSE",
		feedTitle: "FEED",
		tapEgg: "TAP THE WRAP…",
		sleeping: "SHHH… SLEEPING",
		gone: "MASCOT LEFT THE ARCHIVE",
		goneSub: "IT GOT LONELY",
		comeBack: "TAP FOR A NEW EGG",
		dead: "GAME OVER",
		deadSub: "YOUR MASCOT IS GONE",
		startOver: "TAP TO START OVER",
		refused: {
			not_hungry: "NOT HUNGRY",
			already_fresh: "ALREADY FRESH",
			too_hungry_to_sleep: "TOO HUNGRY TO SLEEP",
			too_dirty_to_sleep: "TOO DIRTY TO SLEEP",
			too_upset_to_sleep: "TOO UPSET TO SLEEP",
			sleeping: "SHHH… SLEEPING",
			egg: "TAP THE WRAP…",
			gone: "…",
			too_tired: "TOO TIRED…",
			not_sick: "NOT SICK",
			no_coins: "NOT ENOUGH ✦",
			already_chill: "ALREADY CHILL…",
			already_bought: "GOT IT ALREADY",
			order: "ARCHIVE FIRST"
		},
		sound: "SOUND",
		on: "ON",
		off: "OFF",
		save: "SAVE CODE",
		load: "LOAD",
		copy: "COPY",
		invalid: "INVALID CODE",
		saveHelp: "COPY THIS CODE TO MOVE YOUR MASCOT — OR PASTE A CODE AND PRESS LOAD",
		archiveTitle: "ARCHIVE",
		locked: "LOCKED",
		bondN: (e) => `BOND ${e}`,
		fromShop: "FROM THE ARCHIVE",
		games: {
			says: "MASCOT SAYS",
			saysSub: "WATCH THE ORDER — REPEAT IT",
			jump: "SCRAP JUMP",
			jumpSub: "TAP TO JUMP OVER THE SCRAPS",
			tap: "TAP 'EM",
			tapSub: "TAP MASCOTS ✦ AVOID SCRAPS",
			round: "RND",
			exit: "EXIT",
			score: "SCORE"
		},
		run: {
			title: "SUPPLY RUN",
			archive: "SENSE ARCHIVES",
			archiveSub: "STICKER PACK −5✦",
			kiosk: "KIOSK",
			kioskSub: "SNACKS −10✦",
			home: "HOME",
			hint1: "1 · GRAB A STICKER PACK AT SENSE ARCHIVES",
			hint2: "2 · SNACKS AT THE KIOSK",
			hint3: "GOT IT ALL — HEAD HOME",
			chilling: "SETTLING IN…",
			noCoins: "NOT ENOUGH ✦ — PLAY GAMES TO EARN",
			done: "CHILL MODE · 4H · SNACK MODE ON"
		},
		log: {
			title: "ARCHIVE LOG",
			save: "SAVE IMAGE",
			share: "SHARE",
			day: "DAY"
		},
		reduced: "CALM MODE",
		mini: {
			open: "OPEN",
			mood: {
				great: "DOING GREAT",
				ok: "DOING OK",
				low: "NEEDS YOU",
				critical: "CRITICAL",
				asleep: "ASLEEP",
				egg: "WAITING TO HATCH",
				gone: "AWAY"
			}
		},
		card: {
			rooms: "ROOMS",
			theCard: "THE CARD",
			locked: "LOCKED",
			byInvitation: "BY INVITATION",
			guest: "NO CARD · THE STREET",
			careNever: "CARE NEVER CHANGES YOUR CARD.",
			roomsKept: (e) => `CARD: ${e} · ROOMS KEPT`,
			seeCard: "SEE CARD",
			enter: "ENTER",
			archived: "ARCHIVED",
			tabs: {
				stickers: "STICKERS",
				pieces: "PIECES",
				stamps: "STAMPS"
			},
			noDrawers: "NO DRAWERS ON THE STREET",
			noPieces: "THE DRAWERS ARE WAITING",
			noStamps: "NO STAMPS YET",
			opening: "OPENING",
			curate: "CURATE WALL",
			pickSlot: "PICK A SPOT, THEN A PIECE",
			empty: "EMPTY",
			opened: "THE CARD OPENED",
			pressed: "PRESSED",
			skip: "SKIP",
			more: (e) => `+${e}`,
			level: "LEVEL",
			room: "ROOM",
			gives: "OPENS",
			roomName: {
				street: "THE STREET",
				"front-desk": "FRONT DESK",
				"reading-room": "READING ROOM",
				stacks: "THE STACKS",
				vault: "THE VAULT"
			},
			ability: {
				drawers: "DRAWERS",
				stamp: "STAMPS",
				"night-lamp": "NIGHT LAMP",
				"opening-time": "YOUR OPENING TIME",
				"log-edition": "EDITION LOG",
				patrol: "PATROL",
				"vault-door": "VAULT DOOR",
				"log-inverted": "INVERTED LOG"
			},
			newRoom: "NEW ROOM"
		},
		bondUp: (e) => `BOND ${e}!`,
		newSticker: "NEW STICKER",
		hello: "HELLO, FRIEND",
		welcome: "WELCOME BACK",
		stickers: {
			cowboy: "COWBOY",
			spray: "SPRAY CAN",
			real: "REAL RECOGNIZE REAL",
			flag: "RACE FLAG",
			vitruv: "VITRUVIUS",
			sa: "SA MONOGRAM",
			1312: "1312",
			king: "KING SIZE"
		}
	},
	da: {
		product: "MASCOT",
		sub: "VIRTUELT KÆLEDYR · KING SIZE CARE",
		brand: "SENSE ARCHIVES",
		bond: "BOND",
		coins: "✦",
		stat: {
			hunger: "MAD",
			mood: "HUMØR",
			hygiene: "REN",
			energy: "ENERGI",
			health: "HELBRED"
		},
		act: {
			feed: "MAD",
			play: "LEG",
			clean: "VASK",
			lights: "LYS",
			meds: "PLASTER",
			run: "TUR",
			archive: "ARKIV",
			log: "LOG"
		},
		foods: {
			cookie: ["KIKS", "+30 MAD"],
			ramen: ["RAMEN", "+45 MAD −5 REN"],
			snack: ["SNACKS", "+15 MAD +15 HUMØR"]
		},
		close: "LUK",
		feedTitle: "MAD",
		tapEgg: "TRYK PÅ ÆGGET…",
		sleeping: "SHHH… SOVER",
		gone: "MASCOT FORLOD ARKIVET",
		goneSub: "DEN BLEV ENSOM",
		comeBack: "TRYK FOR ET NYT ÆG",
		dead: "GAME OVER",
		deadSub: "DIN MASCOT ER VÆK",
		startOver: "TRYK FOR AT STARTE FORFRA",
		refused: {
			not_hungry: "IKKE SULTEN",
			already_fresh: "ALLEREDE REN",
			too_hungry_to_sleep: "FOR SULTEN TIL AT SOVE",
			too_dirty_to_sleep: "FOR BESKIDT TIL AT SOVE",
			too_upset_to_sleep: "FOR SUR TIL AT SOVE",
			sleeping: "SHHH… SOVER",
			egg: "TRYK PÅ ÆGGET…",
			gone: "…",
			too_tired: "FOR TRÆT…",
			not_sick: "IKKE SYG",
			no_coins: "IKKE NOK ✦",
			already_chill: "ALLEREDE CHILL…",
			already_bought: "HAR DET ALLEREDE",
			order: "ARKIVET FØRST"
		},
		sound: "LYD",
		on: "TIL",
		off: "FRA",
		save: "GEMME-KODE",
		load: "HENT",
		copy: "KOPIÉR",
		invalid: "UGYLDIG KODE",
		saveHelp: "KOPIÉR KODEN FOR AT FLYTTE DIN MASCOT — ELLER INDSÆT EN KODE OG TRYK HENT",
		archiveTitle: "ARKIV",
		locked: "LÅST",
		bondN: (e) => `BOND ${e}`,
		fromShop: "FRA ARKIVET",
		games: {
			says: "MASCOT SIGER",
			saysSub: "SE RÆKKEFØLGEN — GENTAG DEN",
			jump: "SCRAP-HOP",
			jumpSub: "TRYK FOR AT HOPPE OVER",
			tap: "TRYK DEM",
			tapSub: "TRYK PÅ MASCOTS ✦ UNDGÅ SCRAPS",
			round: "RUNDE",
			exit: "UD",
			score: "POINT"
		},
		run: {
			title: "SUPPLY RUN",
			archive: "SENSE ARCHIVES",
			archiveSub: "STICKERPAKKE −5✦",
			kiosk: "KIOSK",
			kioskSub: "SNACKS −10✦",
			home: "HJEM",
			hint1: "1 · HENT EN STICKERPAKKE I SENSE ARCHIVES",
			hint2: "2 · SNACKS I KIOSKEN",
			hint3: "ALT ER HENTET — GÅ HJEM",
			chilling: "FINDER RO…",
			noCoins: "IKKE NOK ✦ — SPIL FOR AT TJENE",
			done: "CHILL MODE · 4 T · SNACK MODE"
		},
		log: {
			title: "ARCHIVE LOG",
			save: "GEM BILLEDE",
			share: "DEL",
			day: "DAG"
		},
		reduced: "ROLIG",
		mini: {
			open: "ÅBN",
			mood: {
				great: "HAR DET GODT",
				ok: "HAR DET OK",
				low: "MANGLER DIG",
				critical: "KRITISK",
				asleep: "SOVER",
				egg: "VENTER PÅ AT KLÆKKE",
				gone: "VÆK"
			}
		},
		card: {
			rooms: "RUM",
			theCard: "KORTET",
			locked: "LÅST",
			byInvitation: "PÅ INVITATION",
			guest: "INTET KORT · THE STREET",
			careNever: "PLEJE ÆNDRER ALDRIG DIT KORT.",
			roomsKept: (e) => `KORT: ${e} · RUM BEHOLDT`,
			seeCard: "SE KORTET",
			enter: "GÅ IND",
			archived: "ARKIVERET",
			tabs: {
				stickers: "STICKERS",
				pieces: "STYKKER",
				stamps: "STEMPLER"
			},
			noDrawers: "INGEN SKUFFER PÅ GADEN",
			noPieces: "SKUFFERNE VENTER",
			noStamps: "INGEN STEMPLER ENDNU",
			opening: "ÅBNING",
			curate: "KURATÉR VÆGGEN",
			pickSlot: "VÆLG EN PLADS, SÅ ET STYKKE",
			empty: "TOM",
			opened: "KORTET ÅBNEDE",
			pressed: "PRESSED",
			skip: "SPRING OVER",
			more: (e) => `+${e}`,
			level: "LEVEL",
			room: "RUM",
			gives: "ÅBNER",
			roomName: {
				street: "THE STREET",
				"front-desk": "FRONT DESK",
				"reading-room": "READING ROOM",
				stacks: "THE STACKS",
				vault: "THE VAULT"
			},
			ability: {
				drawers: "SKUFFER",
				stamp: "STEMPLER",
				"night-lamp": "NATLAMPE",
				"opening-time": "DIN ÅBNINGSTID",
				"log-edition": "EDITION-LOG",
				patrol: "RUNDE",
				"vault-door": "HVÆLVINGSDØR",
				"log-inverted": "INVERTERET LOG"
			},
			newRoom: "NYT RUM"
		},
		bondUp: (e) => `BOND ${e}!`,
		newSticker: "NY STICKER",
		hello: "HEJ, VEN",
		welcome: "VELKOMMEN TILBAGE",
		stickers: {
			cowboy: "COWBOY",
			spray: "SPRAYDÅSE",
			real: "REAL RECOGNIZE REAL",
			flag: "RACERFLAG",
			vitruv: "VITRUVIUS",
			sa: "SA-MONOGRAM",
			1312: "1312",
			king: "KING SIZE"
		}
	}
}, Pe = 24 * e;
function Fe(e) {
	let t = Object.entries(e.mem.foods).sort((e, t) => t[1] - e[1])[0];
	return t && t[1] >= 3 ? t[0] : null;
}
function Ie(e, t, n, r = {}) {
	let i = R(e, t), a = Fe(e), o = Ne[n].foods;
	return {
		hour: new Date(t).getHours(),
		bond: e.bond,
		mood: i === "great" ? "great" : i === "ok" ? "ok" : i === "low" || i === "critical" ? "low" : void 0,
		vars: {
			d: Math.max(1, Math.floor((t - e.born) / Pe) + 1),
			bond: e.bond,
			n: e.mem.counts.fed,
			score: e.mem.bestScore,
			...a ? { food: o[a]?.[0] } : {},
			...r
		}
	};
}
function Le(t, n, r, i = {}) {
	let a = {
		stage: t.stage,
		mood: R(t, n),
		needs: he(t),
		bond: t.bond,
		hourBucket: H(new Date(n).getHours()),
		daysAlive: Math.floor((n - t.born) / Pe),
		awayHours: Math.round(r / e),
		counts: {
			...t.mem.counts,
			neglectedHours: Math.round(t.mem.counts.neglectedHours)
		},
		favFood: Fe(t),
		bestScore: t.mem.bestScore,
		notes: { ...t.mem.notes }
	};
	return i.levelName && (a.levelName = i.levelName.slice(0, 24)), i.lastPurchaseCategory && (a.lastPurchaseCategory = i.lastPurchaseCategory.slice(0, 24)), a;
}
function Re(e, t, n) {
	e.mem.notes[t] = n.slice(0, 80);
	let r = Object.keys(e.mem.notes);
	r.length > 12 && delete e.mem.notes[r[0]];
}
function ze(e, t, n, r) {
	if (e.stage === "egg") return "egg";
	if (e.stage !== "alive") return null;
	let i = new Date(t).toDateString(), a = e.mem.lastOpenDay !== i;
	return r >= 6 ? "return_neglect" : n >= Pe ? "return_long" : a ? "greet_" + H(new Date(t).getHours()) : n >= 36e5 ? "return_short" : null;
}
// src/render/rig.ts
var Be = /* @__PURE__ */ new Set([
	"maske",
	"oeje",
	"pupil"
]), Ve = /* @__PURE__ */ new Set([
	"hoved",
	"haette",
	"haette_ekstra",
	"soem"
]);
function He(e, t) {
	if (t.part === "sort_ekstra") return t.group === "face" ? "face" : "head";
	if (Be.has(t.part)) return "face";
	if (Ve.has(t.part)) return "head";
	let n = e.arms.find((e) => e.members.includes(t.i));
	return n ? "arm" + n.k : "body";
}
function Ue(e) {
	let t = e.parts.filter((t) => He(e, t) !== "face").sort((e, t) => e.order - t.order), n = e.parts.filter((t) => He(e, t) === "face").sort((e, t) => e.order - t.order), r = n.filter((e) => e.part === "maske" || e.part === "sort_ekstra"), i = n.filter((e) => e.part === "oeje"), a = n.filter((e) => e.part === "pupil");
	return [
		...t,
		...r,
		...i,
		...a
	];
}
var We = {
	idle: { fig: "F13" },
	walk: { fig: "F1" },
	sit: { fig: "F13" },
	sleep: {
		fig: "F13",
		extra: -12
	},
	eat: { fig: "F13" },
	wash: { fig: "F13" },
	wave: { fig: "F1" },
	cheer: { fig: "F6" },
	dance: { fig: "F2" },
	sick: { fig: "F13" },
	hatch: { fig: "F7" },
	love: { fig: "F13" },
	sleepy: { fig: "F13" },
	lookup: { fig: "F0" },
	dead: {
		fig: "F13",
		extra: -80
	}
}, Ge = {
	tilt: 0,
	gazeX: 0,
	gazeY: 0,
	lid: 0,
	pupilRot: 0,
	armA: 0,
	armB: 0,
	breathe: 1,
	y: 0,
	rot: 0,
	squash: 0,
	scale: 1
}, U = null, Ke = "";
function qe(e) {
	return U && Ke === e || (Ke = e, U = fetch(e + "rig/rig.json").then((e) => {
		if (!e.ok) throw Error("rig " + e.status);
		return e.json();
	})), U;
}
var W = "http://www.w3.org/2000/svg", Je = 0, Ye = class {
	opts;
	skin = "rig";
	host;
	data = null;
	cache = /* @__PURE__ */ new Map();
	cur = null;
	look = "idle";
	pose = null;
	expr = {};
	gaze = null;
	p = { ...Ge };
	gestures = [];
	raf = 0;
	reduced;
	blinkAt = 0;
	blinkUntil = 0;
	facing = 1;
	destroyed = !1;
	fps = 0;
	constructor(e) {
		this.opts = e, this.reduced = !!e.reducedMotion;
	}
	mount(e) {
		this.host = document.createElement("div"), this.host.className = "fig fig-rig", this.host.style.cssText = "position:relative;width:100%;height:100%", e.appendChild(this.host), qe(this.opts.assetBase).then((e) => {
			this.destroyed || (this.data = e, this.show(), this.loop());
		}).catch(() => {
			this.host.dispatchEvent(new CustomEvent("rig-error", {
				bubbles: !0,
				composed: !0
			}));
		});
	}
	mode() {
		return this.pose ? this.pose : this.look;
	}
	baseFor(e) {
		return We[e] || (e === "egg" ? { fig: "F7" } : e === "dead" ? We.dead : { fig: "F13" });
	}
	build(e, t = 0) {
		let n = e + ":" + t, r = this.cache.get(n);
		if (r) return r;
		let i = this.data.figures[e], [a, o, s, c] = i.bbox, l = (a + s) / 2, u = (o + c) / 2, d = [i.headC[0] - i.bodyC[0], i.headC[1] - i.bodyC[1]], f = -90 - Math.atan2(d[1], d[0]) * 180 / Math.PI + t, p = Math.max(s - a, c - o) * .5 * 1.32, m = document.createElementNS(W, "svg");
		m.setAttribute("viewBox", `${l - p} ${u - p} ${2 * p} ${2 * p}`), m.setAttribute("width", "100%"), m.setAttribute("height", "100%"), m.setAttribute("aria-hidden", "true"), m.style.overflow = "visible";
		let h = document.createElementNS(W, "g"), g = document.createElementNS(W, "g");
		g.setAttribute("transform", `rotate(${f.toFixed(2)} ${l} ${u})`), h.appendChild(g), m.appendChild(h);
		let _ = document.createElementNS(W, "defs");
		m.appendChild(_);
		let v = Ue(i), y = [], b = [], x = i.arms.map(() => []), S = [], C = [], w = (e, t) => {
			t === "head" || t === "face" ? y.push(e) : t.startsWith("arm") ? x[+t.slice(3)]?.push(e) : b.push(e);
		};
		for (let e of [!0, !1]) {
			let t = document.createElementNS(W, "g");
			t.setAttribute("class", e ? "contour" : "ink");
			let n = null, r = "", a = /* @__PURE__ */ new Set();
			for (let o of v) {
				let s = He(i, o);
				if (!e && o.part === "pupil") continue;
				s === r && n || (n = document.createElementNS(W, "g"), n.dataset.g = s, t.appendChild(n), w(n, s), r = s);
				let c = document.createElementNS(W, "path");
				if (c.setAttribute("d", o.d), c.dataset.part = o.part, e ? (c.setAttribute("fill", o.type === "s" ? "none" : "#FFFFFF"), c.setAttribute("stroke", "#FFFFFF"), c.setAttribute("stroke-width", "4.4"), c.setAttribute("stroke-linejoin", "round"), c.setAttribute("stroke-linecap", "round")) : (c.setAttribute("fill", o.fill === "white" ? "#FFFFFF" : o.fill === "black" ? "#000000" : "none"), c.setAttribute("stroke", "#000000"), c.setAttribute("stroke-width", String(o.width)), c.setAttribute("stroke-linejoin", "round")), n.appendChild(c), !e && o.part === "oeje" && !a.has(o.i)) {
					a.add(o.i);
					let e = `sam-eye-${++Je}`, t = document.createElementNS(W, "clipPath");
					t.id = e;
					let r = document.createElementNS(W, "path");
					r.setAttribute("d", o.d), t.appendChild(r), _.appendChild(t);
					let s = document.createElementNS(W, "g");
					s.setAttribute("clip-path", `url(#${e})`);
					let [c, l, u, d] = o.bb, f = o.c[0] < i.headC[0] ? -1 : 1;
					for (let e of i.parts.filter((e) => e.part === "pupil" && e.eye === o.i)) {
						let t = document.createElementNS(W, "path");
						t.setAttribute("d", e.d), t.setAttribute("fill", "#000000"), t.setAttribute("stroke", "#000000"), t.setAttribute("stroke-width", String(e.width)), t.dataset.part = "pupil", s.appendChild(t), S.push({
							el: t,
							c: e.c,
							rx: (u - c) / 2,
							ry: (d - l) / 2,
							side: f
						});
					}
					let p = document.createElementNS(W, "rect");
					p.setAttribute("x", String(c - 1)), p.setAttribute("width", String(u - c + 2)), p.setAttribute("y", String(l - 1)), p.setAttribute("height", "0"), p.setAttribute("fill", "#000000"), p.dataset.part = "lid", s.appendChild(p), C.push({
						el: p,
						y0: l - 1,
						h: d - l + 2
					}), n.appendChild(s);
				}
			}
			g.appendChild(t);
		}
		let ee = f * Math.PI / 180, T = {
			svg: m,
			fig: i,
			key: e,
			up: f,
			armSign: i.arms.map((e) => {
				let t = i.parts.filter((t) => e.members.includes(t.i)), n = [t.reduce((e, t) => e + t.c[0], 0) / t.length, t.reduce((e, t) => e + t.c[1], 0) / t.length], r = n[0] - e.pivot[0], a = n[1] - e.pivot[1];
				return r * Math.cos(ee) - a * Math.sin(ee) < 0 ? 1 : -1;
			}),
			head: y,
			arms: x,
			body: b,
			root: h,
			pupils: S,
			lids: C,
			footY: i.bodyC[1] + (i.bodyC[1] - i.headC[1]) * .6,
			cx: l
		};
		return this.cache.set(n, T), T;
	}
	show() {
		if (!this.data) return;
		let e = this.mode(), t = this.baseFor(e), n = this.build(t.fig, t.extra || 0);
		this.cur !== n && (this.cur?.svg.remove(), this.host.appendChild(n.svg), this.cur = n), this.host.style.visibility = e === "gone" ? "hidden" : "visible";
	}
	target(e) {
		let t = this.mode(), n = {
			...ge(["angry"].includes(t) ? "idle" : t),
			gazeX: 0,
			...this.expr
		}, r = {
			...Ge,
			tilt: n.tilt ?? 0,
			gazeX: n.gazeX ?? 0,
			gazeY: n.gazeY ?? 0,
			lid: n.lid ?? 0
		}, i = (t, n = 0) => this.reduced ? 0 : Math.sin(e * t * Math.PI * 2 + n);
		switch (r.breathe = 1 + .018 * i(.35), t) {
			case "happy":
			case "love":
				r.y = -1.2 * Math.abs(i(1.1)), r.armA = r.armB = 25 + 10 * i(1.1), r.gazeY = -.4;
				break;
			case "hungry":
				r.squash = .04, r.armA = r.armB = -12, r.gazeY = .7, r.tilt = -.1 + .05 * i(.3);
				break;
			case "angry":
				r.pupilRot = 24, r.armA = r.armB = 35, r.y = -1.4 * Math.abs(i(1.6)), r.rot = 3 * i(1.6), r.lid = .25;
				break;
			case "sad":
				r.squash = .03, r.armA = r.armB = -15, r.tilt = -.28, r.gazeY = .8, r.lid = .35, r.pupilRot = -14;
				break;
			case "sleepy":
				r.lid = .6 + .15 * i(.2), r.rot = 2.5 * i(.25), r.tilt = .3;
				break;
			case "sleep":
				r.lid = 1, r.breathe = 1 + .03 * i(.22);
				break;
			case "dead":
				r.lid = 1, r.breathe = 1;
				break;
			case "egg":
				r.lid = 1, r.scale = .82, r.rot = 4 * i(.5);
				break;
			case "walk":
				r.rot = 5 * i(1.6), r.y = -.8 * Math.abs(i(1.6)), r.armA = 15 * i(1.6), r.armB = -15 * i(1.6);
				break;
			case "sit":
			case "chill":
				r.squash = .06, r.lid = Math.max(r.lid, .4), r.tilt = .2;
				break;
			case "eat":
				r.tilt = .12 * i(1.4), r.armA = 30 + 10 * i(1.4), r.gazeY = .5;
				break;
			case "wash":
				r.rot = 4 * i(2.2), r.armA = 20 * i(2.2), r.armB = -20 * i(2.2), r.lid = .3;
				break;
			case "wave":
				r.armA = 70 + 25 * i(1.6), r.tilt = .12;
				break;
			case "cheer":
				r.armA = r.armB = 75 + 10 * i(1.8), r.y = -2.2 * Math.abs(i(1.2)), r.gazeY = -.5;
				break;
			case "dance":
				r.rot = 9 * i(1), r.armA = 40 + 30 * i(2), r.armB = 40 - 30 * i(2), r.y = -1 * Math.abs(i(2));
				break;
			case "sick":
			case "critical":
				r.rot = this.reduced ? 0 : .8 * i(5), r.lid = .5, r.tilt = -.25, r.armA = r.armB = -10;
				break;
			case "hatch":
				r.armA = r.armB = 55, r.y = -1.5 * Math.abs(i(1.2));
				break;
			case "lookup":
				r.gazeY = -.9, r.tilt = .18;
				break;
			case "bored":
				r.gazeX = .6 * Math.sign(i(.08)), r.lid = .4;
				break;
			case "dirty":
				r.rot = 2 * i(.3), r.gazeY = .6;
				break;
			default: r.armA = r.armB = 3 * i(.35);
		}
		return this.expr.arousal !== void 0 && this.expr.arousal > .6 && this.expr.valence !== void 0 && this.expr.valence < -.3 && (r.pupilRot = 24), this.gaze && ![
			"sleep",
			"dead",
			"egg"
		].includes(t) && (r.gazeX = this.gaze.x, r.gazeY = this.gaze.y), r;
	}
	gestureOffset(e, t) {
		this.gestures = this.gestures.filter((n) => {
			let r = (e - n.t0) / n.ms;
			if (r >= 1) return n.done(), !1;
			let i = Math.sin(r * Math.PI), a = (e) => Math.sin(r * Math.PI * 2 * e), o = this.reduced ? .2 : 1;
			switch (n.id) {
				case "nod":
					t.tilt += .25 * a(2) * o;
					break;
				case "shake":
					t.rot += 6 * a(3) * o, t.gazeX += .6 * a(3);
					break;
				case "jump":
					t.y -= 9 * i * o, t.armA += 50 * i, t.armB += 50 * i;
					break;
				case "shrug":
					t.armA += 35 * i, t.armB += 35 * i, t.tilt += .15 * i;
					break;
				case "point":
					t.armA += 85 * i;
					break;
				case "hide":
					t.scale *= 1 - .15 * i, t.lid = Math.max(t.lid, .8 * i);
					break;
				case "stomp":
					t.y -= 4 * Math.abs(a(2)) * o, t.rot += 4 * a(2) * o, t.pupilRot = 24;
					break;
				case "slump":
					t.squash += .06 * i, t.tilt -= .2 * i, t.armA -= 20 * i, t.armB -= 20 * i;
					break;
				case "shiver":
					t.rot += 1.5 * Math.sin(r * 60) * o;
					break;
				case "wave": t.armA += 70 * i + 20 * a(3) * i;
			}
			return !0;
		});
	}
	loop() {
		let e = performance.now(), t = 0, n = 0, r = (i) => {
			if (this.destroyed) return;
			let a = Math.min(64, i - e);
			e = i, t++, n += a, n >= 1e3 && (this.fps = Math.round(t * 1e3 / n), t = 0, n = 0);
			let o = this.cur;
			if (o) {
				let e = this.target(i / 1e3);
				this.gestureOffset(i, e), !this.reduced && i > this.blinkAt && (this.blinkUntil = i + 130, this.blinkAt = i + 2200 + Math.random() * 3400);
				let t = +(i < this.blinkUntil && e.lid < .9), n = 1 - .001 ** (a / 1e3 * (this.reduced ? 1 : 4));
				for (let t of Object.keys(e)) this.p[t] += (e[t] - this.p[t]) * (t === "y" || t === "rot" || t.startsWith("arm") ? Math.min(1, n * 3) : n);
				this.draw(o, this.p, t);
			}
			this.raf = requestAnimationFrame(r);
		};
		this.raf = requestAnimationFrame(r);
	}
	draw(e, t, n) {
		let { neck: r } = e.fig, i = `rotate(${(t.tilt * 14).toFixed(2)} ${r[0]} ${r[1]}) translate(0 ${((1 - t.breathe) * 20).toFixed(3)})`;
		for (let t of e.head) t.setAttribute("transform", i);
		let a = t.breathe * (1 - t.squash), o = 1 + t.squash * .6, s = e.fig.bodyC[0], c = e.footY, l = `translate(${s} ${c}) scale(${o.toFixed(4)} ${a.toFixed(4)}) translate(${-s} ${-c})`;
		for (let t of e.body) t.setAttribute("transform", l);
		e.fig.arms.forEach((n, r) => {
			let i = (r === 0 ? t.armA : t.armB) * e.armSign[r], a = `${l} rotate(${i.toFixed(2)} ${n.pivot[0]} ${n.pivot[1]})`;
			for (let t of e.arms[r]) t.setAttribute("transform", a);
		});
		let u = -e.up * Math.PI / 180, d = t.gazeX * this.facing, f = t.gazeY, p = d * Math.cos(u) - f * Math.sin(u), m = d * Math.sin(u) + f * Math.cos(u);
		for (let n of e.pupils) {
			let e = p * n.rx * .42, r = m * n.ry * .38;
			n.el.setAttribute("transform", `translate(${e.toFixed(3)} ${r.toFixed(3)}) rotate(${(t.pupilRot * n.side).toFixed(1)} ${n.c[0]} ${n.c[1]})`);
		}
		let h = Math.max(0, Math.min(.88, Math.max(t.lid, n)));
		for (let t of e.lids) t.el.setAttribute("height", (t.h * h).toFixed(3));
		let g = this.facing, [_, v, y, b] = e.fig.bbox, x = (_ + y) / 2, S = (v + b) / 2;
		e.root.setAttribute("transform", `translate(0 ${t.y.toFixed(3)}) rotate(${t.rot.toFixed(2)} ${x} ${b}) translate(${x} ${S}) scale(${(g * t.scale).toFixed(3)} ${t.scale.toFixed(3)}) translate(${-x} ${-S})`);
	}
	setLook(e) {
		this.look = e, this.show();
	}
	setPose(e) {
		this.pose = e, this.show();
	}
	setExpression(e) {
		this.expr = { ...e };
	}
	playGesture(e) {
		let t = {
			nod: 700,
			shake: 520,
			jump: 620,
			shrug: 650,
			point: 900,
			hide: 1200,
			stomp: 760,
			slump: 1400,
			shiver: 600,
			wave: 1100
		}[e] || 600;
		return new Promise((n) => this.gestures.push({
			id: e,
			t0: performance.now(),
			ms: t,
			done: n
		}));
	}
	lookAt(e, t = 0) {
		this.gaze = e === null ? null : {
			x: Math.max(-1, Math.min(1, e)),
			y: Math.max(-1, Math.min(1, t))
		};
	}
	setFacing(e) {
		this.facing = e;
	}
	setReducedMotion(e) {
		this.reduced = e;
	}
	setScale(e) {
		this.host.style.transform = `scale(${e})`;
	}
	destroy() {
		this.destroyed = !0, cancelAnimationFrame(this.raf), this.host?.remove(), this.gestures.forEach((e) => e.done());
	}
}, Xe = {
	nod: {
		frames: [
			{ transform: "rotate(0)" },
			{ transform: "rotate(4deg) translateY(2%)" },
			{ transform: "rotate(0)" },
			{ transform: "rotate(4deg) translateY(2%)" },
			{ transform: "rotate(0)" }
		],
		ms: 700
	},
	shake: {
		frames: [
			{ transform: "translateX(0)" },
			{ transform: "translateX(-4%)" },
			{ transform: "translateX(4%)" },
			{ transform: "translateX(-3%)" },
			{ transform: "translateX(0)" }
		],
		ms: 500,
		calm: [
			{ opacity: 1 },
			{ opacity: .8 },
			{ opacity: 1 }
		]
	},
	jump: {
		frames: [
			{ transform: "translateY(0) scale(1,1)" },
			{
				transform: "translateY(2%) scale(1.05,.94)",
				offset: .15
			},
			{
				transform: "translateY(-18%) scale(.97,1.04)",
				offset: .5
			},
			{
				transform: "translateY(0) scale(1.04,.96)",
				offset: .85
			},
			{ transform: "translateY(0) scale(1,1)" }
		],
		ms: 620,
		calm: [
			{ transform: "translateY(0)" },
			{ transform: "translateY(-3%)" },
			{ transform: "translateY(0)" }
		]
	},
	shrug: {
		frames: [
			{ transform: "translateY(0)" },
			{ transform: "translateY(-3%) scale(1.03,.98)" },
			{ transform: "translateY(0)" }
		],
		ms: 600
	},
	point: {
		frames: [
			{ transform: "rotate(0)" },
			{ transform: "rotate(-6deg)" },
			{
				transform: "rotate(-6deg)",
				offset: .7
			},
			{ transform: "rotate(0)" }
		],
		ms: 900
	},
	hide: {
		frames: [
			{ transform: "scale(1)" },
			{ transform: "scale(.86) translateY(6%)" },
			{
				transform: "scale(.86) translateY(6%)",
				offset: .75
			},
			{ transform: "scale(1)" }
		],
		ms: 1200
	},
	stomp: {
		frames: [
			{ transform: "translateY(0) rotate(0)" },
			{ transform: "translateY(-6%) rotate(-3deg)" },
			{ transform: "translateY(1%) rotate(2deg) scale(1.04,.95)" },
			{ transform: "translateY(-5%) rotate(3deg)" },
			{ transform: "translateY(1%) rotate(-2deg) scale(1.04,.95)" },
			{ transform: "translateY(0) rotate(0)" }
		],
		ms: 760,
		calm: [
			{ opacity: 1 },
			{ opacity: .8 },
			{ opacity: 1 }
		]
	},
	slump: {
		frames: [
			{ transform: "scale(1,1)" },
			{ transform: "scale(1.03,.93) translateY(3%) rotate(-2deg)" },
			{
				transform: "scale(1.03,.93) translateY(3%) rotate(-2deg)",
				offset: .8
			},
			{ transform: "scale(1,1)" }
		],
		ms: 1400
	},
	shiver: {
		frames: Array.from({ length: 9 }, (e, t) => ({ transform: `translateX(${t % 2 ? 1.2 : -1.2}%)` })).concat([{ transform: "translateX(0)" }]),
		ms: 600,
		calm: [
			{ opacity: 1 },
			{ opacity: .85 },
			{ opacity: 1 }
		]
	},
	wave: {
		frames: [
			{ transform: "rotate(0)" },
			{ transform: "rotate(3deg)" },
			{ transform: "rotate(-3deg)" },
			{ transform: "rotate(3deg)" },
			{ transform: "rotate(0)" }
		],
		ms: 900
	}
};
function Ze(e, t, n) {
	let r = Xe[t];
	if (!r || typeof e.animate != "function") return Promise.resolve();
	let i = n ? r.calm || [
		{ opacity: 1 },
		{ opacity: .85 },
		{ opacity: 1 }
	] : r.frames;
	return e.animate(i, {
		duration: r.ms,
		easing: "ease-in-out"
	}).finished.then(() => void 0, () => void 0);
}
var Qe = "\n@keyframes m-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2.5%) } }\n@keyframes m-slump { 0%,100% { transform: scale(1.02,.95) translateY(2.5%) rotate(-1.5deg) } 50% { transform: scale(1.03,.93) translateY(3.5%) rotate(-2.5deg) } }\n@keyframes m-stomp { 0%,100% { transform: translateY(0) rotate(0) } 20% { transform: translateY(-5%) rotate(-3deg) } 35% { transform: translateY(0) scale(1.04,.96) } 55% { transform: translateY(-5%) rotate(3deg) } 70% { transform: translateY(0) scale(1.04,.96) } }\n@keyframes m-shiver { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-1%) } 75% { transform: translateX(1%) } }\n@keyframes m-sway { 0%,100% { transform: rotate(-2deg) } 50% { transform: rotate(2deg) } }\n@keyframes m-wobble { 0%,100% { transform: rotate(0) } 10% { transform: rotate(-4deg) } 20% { transform: rotate(4deg) } 30% { transform: rotate(0) } }\n.m-bob { animation: m-bob 2.4s ease-in-out infinite }\n.m-slump { animation: m-slump 3.2s ease-in-out infinite; transform-origin: 50% 100% }\n.m-stomp { animation: m-stomp 1.1s ease-in-out infinite; transform-origin: 50% 100% }\n.m-shiver { animation: m-shiver .18s linear infinite }\n.m-sway { animation: m-sway 3.6s ease-in-out infinite; transform-origin: 50% 100% }\n.m-wobble { animation: m-wobble 2.2s ease-in-out infinite; transform-origin: 50% 90% }\n.reduced .m-bob, .reduced .m-slump, .reduced .m-stomp, .reduced .m-shiver, .reduced .m-sway, .reduced .m-wobble { animation: none }\n.reduced .m-slump { transform: scale(1.02,.95) translateY(2.5%) }\n", $e = {
	egg: {
		still: "pose_hatch",
		motion: "m-wobble"
	},
	gone: {},
	dead: { still: "expr_critical" },
	sleep: { anim: "sleep" },
	critical: {
		anim: "sick",
		still: "expr_critical"
	},
	sick: {
		still: "expr_sick",
		motion: "m-shiver"
	},
	hungry: {
		still: "expr_hungry",
		motion: "m-slump"
	},
	sleepy: {
		anim: "sleepy",
		still: "expr_sleepy"
	},
	dirty: {
		still: "expr_dirty",
		motion: "m-sway"
	},
	sad: {
		still: "expr_sad",
		motion: "m-slump"
	},
	bored: {
		anim: "idle",
		still: "expr_bored"
	},
	happy: {
		still: "expr_happy",
		motion: "m-bob"
	},
	idle: {
		anim: "idle",
		still: "expr_neutral"
	},
	chill: {
		anim: "sit",
		still: "pose_sit"
	},
	angry: {
		still: "expr_angry",
		motion: "m-stomp"
	}
}, et = {
	idle: {
		anim: "idle",
		still: "expr_neutral"
	},
	walk: {
		anim: "walk",
		still: "pose_walk"
	},
	sit: {
		anim: "sit",
		still: "pose_sit"
	},
	sleep: {
		anim: "sleep",
		still: "pose_sleep"
	},
	eat: {
		anim: "eat",
		still: "pose_eat"
	},
	wash: {
		anim: "wash",
		still: "pose_wash"
	},
	wave: {
		anim: "wave",
		still: "pose_wave"
	},
	cheer: {
		anim: "cheer",
		still: "pose_cheer"
	},
	dance: {
		anim: "dance",
		still: "pose_dance"
	},
	sick: {
		anim: "sick",
		still: "pose_sick"
	},
	hatch: {
		anim: "hatch",
		still: "pose_hatch"
	},
	love: {
		anim: "love",
		still: "expr_love"
	},
	sleepy: {
		anim: "sleepy",
		still: "expr_sleepy"
	},
	lookup: { still: "pose_lookup" }
}, tt = [
	"idle",
	"walk",
	"sleep",
	"eat",
	"wave",
	"wash",
	"love",
	"hatch",
	"sit",
	"dance",
	"cheer",
	"sick",
	"sleepy"
], G = null, nt = "";
function rt(e) {
	return G && nt === e || (nt = e, G = fetch(e + "legacy/meta.json").then((e) => {
		if (!e.ok) throw Error("meta " + e.status);
		return e.json();
	})), G;
}
var it = class {
	opts;
	skin = "legacy";
	root;
	wrap;
	motion;
	img;
	sheet;
	meta = null;
	loaded = /* @__PURE__ */ new Map();
	ready = /* @__PURE__ */ new Set();
	look = "idle";
	pose = null;
	exprStill = null;
	raf = 0;
	cur = null;
	reduced;
	destroyed = !1;
	constructor(e) {
		this.opts = e, this.reduced = !!e.reducedMotion;
	}
	mount(e) {
		this.root = document.createElement("div"), this.root.className = "fig fig-legacy" + (this.reduced ? " reduced" : ""), this.root.innerHTML = `<style>${Qe}
.fig-legacy{position:relative;width:100%;height:100%}
.fig-legacy .w,.fig-legacy .mo{position:absolute;inset:0}
.fig-legacy img,.fig-legacy .sh{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background-repeat:no-repeat;pointer-events:none;user-select:none;-webkit-user-drag:none}
.fig-legacy .sh{display:none}
.fig-legacy.flip .w{transform:scaleX(-1)}
</style><div class="w"><div class="mo"><img alt="" draggable="false"><div class="sh"></div></div></div>`, this.wrap = this.root.querySelector(".w"), this.motion = this.root.querySelector(".mo"), this.img = this.root.querySelector("img"), this.sheet = this.root.querySelector(".sh"), e.appendChild(this.root), rt(this.opts.assetBase).then((e) => {
			this.destroyed || (this.meta = e, this.apply(), setTimeout(() => this.preload(), 2500));
		}).catch(() => {
			this.apply();
		}), this.apply();
	}
	stillUrl(e) {
		let t = this.meta?.stills[e] || `stills/${e}.webp`;
		return this.opts.assetBase + "legacy/" + t;
	}
	ensure(e) {
		if (!this.meta?.anims[e]) return Promise.resolve(!1);
		let t = this.loaded.get(e);
		return t || (t = new Promise((t) => {
			let n = new Image();
			n.onload = () => {
				this.ready.add(e), t(!0), this.destroyed || this.apply();
			}, n.onerror = () => t(!1), n.src = this.opts.assetBase + "legacy/" + this.meta.anims[e].file;
		}), this.loaded.set(e, t)), t;
	}
	async preload() {
		for (let e of tt) {
			if (this.destroyed) return;
			await this.ensure(e);
		}
	}
	visual() {
		return this.pose ? et[this.pose] || {} : this.exprStill ? { still: this.exprStill } : $e[this.look] || {};
	}
	apply() {
		if (!this.root) return;
		let e = this.visual();
		if (this.motion.className = "mo " + (e.motion || ""), this.root.style.visibility = e.anim || e.still ? "visible" : "hidden", e.anim && this.meta?.anims[e.anim]) {
			if (this.ready.has(e.anim)) {
				this.startAnim(e.anim);
				return;
			}
			this.ensure(e.anim);
		}
		if (this.stopAnim(), e.still) {
			let t = this.stillUrl(e.still);
			this.img.getAttribute("src") !== t && (this.img.src = t);
		}
	}
	startAnim(e) {
		let t = this.meta.anims[e];
		if (this.cur?.name === e) return;
		this.cur = {
			name: e,
			t0: performance.now(),
			meta: t
		}, this.sheet.style.backgroundImage = `url("${this.opts.assetBase}legacy/${t.file}")`, this.sheet.style.backgroundSize = `${t.cols * 100}% ${t.rows * 100}%`, this.sheet.style.display = "block", this.img.style.display = "none", cancelAnimationFrame(this.raf);
		let n = -1, r = (e) => {
			if (!this.cur || this.destroyed) return;
			let t = this.cur.meta, i = this.reduced ? 0 : Math.floor((e - this.cur.t0) / 1e3 * t.fps) % t.frames;
			if (i !== n) {
				n = i;
				let e = i % t.cols, r = Math.floor(i / t.cols);
				this.sheet.style.backgroundPosition = `${t.cols > 1 ? e / (t.cols - 1) * 100 : 0}% ${t.rows > 1 ? r / (t.rows - 1) * 100 : 0}%`;
			}
			this.raf = requestAnimationFrame(r);
		};
		this.raf = requestAnimationFrame(r);
	}
	stopAnim() {
		cancelAnimationFrame(this.raf), this.cur = null, this.sheet && (this.sheet.style.display = "none", this.img.style.display = "block");
	}
	setLook(e) {
		this.look = e, this.exprStill = null, this.apply();
	}
	setPose(e) {
		this.pose = e, this.apply();
	}
	setExpression(e) {
		let t = e.valence ?? 0, n = e.arousal ?? 0, r = e.lid ?? 0;
		this.exprStill = t > .5 ? "expr_happy" : n > .5 && t < -.3 ? "expr_angry" : t < -.5 ? "expr_sad" : r > .5 ? "expr_sleepy" : n > .6 ? "expr_surprised" : null, this.apply();
	}
	playGesture(e) {
		return Ze(this.motion.parentElement, e, this.reduced);
	}
	lookAt(e) {
		this.reduced || e === null ? this.wrap.style.rotate = "" : this.wrap.style.rotate = `${Math.max(-1, Math.min(1, e)) * 3}deg`;
	}
	setFacing(e) {
		this.root.classList.toggle("flip", e === -1);
	}
	setReducedMotion(e) {
		this.reduced = e, this.root?.classList.toggle("reduced", e);
	}
	setScale(e) {
		this.root.style.transform = `scale(${e})`;
	}
	destroy() {
		this.destroyed = !0, cancelAnimationFrame(this.raf), this.root?.remove();
	}
};
// src/render/index.ts
function at(e, t) {
	return e === "rig" ? new Ye(t) : new it(t);
}
// src/host/contract.ts
var ot = 1, st = 1, ct = "sa-mascot", lt = {
	account: {
		id: null,
		ageConfirmed: !1
	},
	level: {
		index: 0,
		name: ""
	},
	unlocks: [],
	brain: { endpoint: null },
	features: {
		minigames: !0,
		quest: "safe",
		death: "runaway"
	}
}, ut = [
	"account.changed",
	"level.changed",
	"unlocks.changed",
	"order.paid",
	"order.refunded",
	"drop.upcoming",
	"drop.opened",
	"cart.changed",
	"app.visibility",
	"entitlements.changed"
], dt = [
	"mascot:ready",
	"mascot:state",
	"mascot:milestone",
	"mascot:request-navigate",
	"mascot:resize",
	"mascot:error"
];
function ft(e) {
	return !!e && typeof e == "object" && e.ns === "sa-mascot" && e.v === 1 && typeof e.type == "string";
}
var pt = 3e4, mt = "sa-mascot", K = "kv";
function ht() {
	return new Promise((e, t) => {
		if (typeof indexedDB > "u") return t(/* @__PURE__ */ Error("no idb"));
		let n = indexedDB.open(mt, 1);
		n.onupgradeneeded = () => n.result.createObjectStore(K), n.onsuccess = () => e(n.result), n.onerror = () => t(n.error);
	});
}
var q = class {
	key;
	db;
	constructor(e = D) {
		this.key = e, this.db = ht().catch(() => null);
	}
	async load() {
		let e = await this.db, t = null;
		e && (t = await new Promise((t) => {
			try {
				let n = e.transaction(K).objectStore(K).get(this.key);
				n.onsuccess = () => t(n.result ?? null), n.onerror = () => t(null);
			} catch {
				t(null);
			}
		}));
		let n = gt(this.key);
		return (!t || n && (n.lastSeen || 0) > (t.lastSeen || 0)) && (t = n ?? t), !t && this.key === "sa_mascot_v2" && (t = gt(ie)), t;
	}
	async save(e) {
		try {
			localStorage.setItem(this.key, JSON.stringify(e));
		} catch {}
		let t = await this.db;
		t && await new Promise((n) => {
			try {
				let r = t.transaction(K, "readwrite");
				r.objectStore(K).put(e, this.key), r.oncomplete = () => n(), r.onerror = () => n();
			} catch {
				n();
			}
		});
	}
};
function gt(e) {
	try {
		let t = localStorage.getItem(e);
		return t ? JSON.parse(t) : null;
	} catch {
		return null;
	}
}
var _t = class {
	value;
	constructor(e = null) {
		this.value = e;
	}
	async load() {
		return this.value;
	}
	async save(e) {
		this.value = structuredClone(e);
	}
};
function vt(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = e.lastSeen >= t.lastSeen ? e : t, r = structuredClone(n);
	return r.stickers = [.../* @__PURE__ */ new Set([...e.stickers, ...t.stickers])], r.unlocks = [.../* @__PURE__ */ new Set([...e.unlocks, ...t.unlocks])], r.milestones = [.../* @__PURE__ */ new Set([...e.milestones, ...t.milestones])], t.card && (r.card = structuredClone(t.card)), r;
}
// src/ui/tokens.ts
var J = {
	ink: "#000000",
	paper: "#FFFFFF"
}, Y = {
	fast: 120,
	base: 240,
	slow: 600
}, yt = {
	out: "cubic-bezier(.2,.8,.2,1)",
	inOut: "cubic-bezier(.6,0,.4,1)"
}, bt = `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='14' viewBox='0 0 16 14'><path d='M0 12 V2 H14 V12 H6 V7 H10' stroke='${J.paper}' stroke-width='2' fill='none'/></svg>`, X = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z" fill="${J.paper}"/></svg>`, Z = "SA Blackletter", xt = `
:host{all:initial;display:block;position:relative;color:${J.paper};background:${J.ink};
  font-family:'Arial Narrow','Helvetica Neue',Arial,sans-serif;-webkit-tap-highlight-color:transparent;
  --line:2px;--dur-fast:${Y.fast}ms;--dur:${Y.base}ms;--dur-slow:${Y.slow}ms;--ease:${yt.out};--ease-io:${yt.inOut};
  container-type:inline-size}
*{box-sizing:border-box;margin:0;padding:0}
button{font-family:inherit;color:inherit}
button:focus-visible,[tabindex]:focus-visible{outline:2px solid ${J.paper};outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.hidden{display:none!important}
.brandline,.monogram{font-family:'${Z}',serif;font-weight:normal}

/* ---------- FULL ---------- */
.device{width:100%;max-width:440px;margin:0 auto;display:flex;flex-direction:column;position:relative;
  border-left:1px solid ${J.paper};border-right:1px solid ${J.paper};background:${J.ink};min-height:100%}
:host([data-wide]) .device{margin:24px auto}
.meander{height:14px;flex:0 0 auto;background-repeat:repeat-x;background-size:16px 14px;border-bottom:1px solid ${J.paper}}
.meander.flip{transform:scaleY(-1);border-bottom:none;border-top:1px solid ${J.paper}}
.mast{text-align:center;padding:10px 12px 8px;position:relative}
.chip{position:absolute;top:10px;font-weight:bold;font-size:11px;letter-spacing:.08em;border:1px solid ${J.paper};padding:2px 6px;
  background:none;cursor:pointer;font-variant-numeric:tabular-nums}
.chip.l{left:12px}.chip.r{right:12px}
.mast .brandline{font-size:clamp(14px,4.6cqi,21px);letter-spacing:.28em;padding:0 64px;white-space:nowrap}
.product{font-weight:900;font-size:clamp(34px,11cqi,52px);letter-spacing:.02em;line-height:.95;font-stretch:condensed}
.subline{font-weight:300;font-size:clamp(9px,2.8cqi,13px);letter-spacing:.28em;margin-top:3px}

.screen{flex:1 1 auto;min-height:250px;height:min(56cqi,330px);position:relative;overflow:hidden;
  border-top:1px solid ${J.paper};border-bottom:1px solid ${J.paper};
  background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.045) 0 1px,transparent 1px 34px),repeating-linear-gradient(90deg,rgba(255,255,255,.045) 0 1px,transparent 1px 34px)}
.graffiti{position:absolute;inset:0;pointer-events:none}
.graf{position:absolute;background-repeat:no-repeat;background-size:contain;background-position:center;opacity:0;transition:opacity 2.4s ease}
.graf.on{opacity:.12}
.sky{position:absolute;inset:0;opacity:0;transition:opacity 1s}
.sky.on{opacity:1}
.night{position:absolute;inset:0;background:rgba(0,0,0,.55);transition:opacity .8s;pointer-events:none;opacity:0}
.night.on{opacity:1}
.petwrap{position:absolute;left:50%;bottom:6%;width:min(58%,240px);aspect-ratio:1;transform:translateX(-50%);
  transition:left 1.2s var(--ease-io);z-index:2;cursor:pointer;touch-action:manipulation}
.reduced .petwrap{transition:none}
.props,.fx{position:absolute;inset:0;pointer-events:none;z-index:3}
.scrap{position:absolute;width:46px;height:34px;pointer-events:auto;cursor:pointer;background:none;border:none;padding:0}
.scrap svg{width:100%;height:100%}
.sparkle{position:absolute;width:22px;height:22px;animation:pop .9s ease-out forwards}
@keyframes pop{0%{transform:scale(0) rotate(0)}45%{transform:scale(1.15) rotate(18deg)}100%{transform:scale(0) rotate(40deg);opacity:0}}
.zzz{position:absolute;font-weight:900;font-size:20px;animation:zfloat 2.6s linear forwards}
@keyframes zfloat{0%{transform:translate(0,0) scale(.6);opacity:0}25%{opacity:1}100%{transform:translate(26px,-64px) scale(1.25);opacity:0}}
.reduced .sparkle,.reduced .zzz{animation-duration:.01s}

/* Tankeboble: små cirkler op til en sky — aldrig en taleboble med spids mod en mund */
.think{position:absolute;z-index:6;left:50%;top:5%;transform:translateX(-50%);max-width:88%;pointer-events:auto;
  display:flex;flex-direction:column;align-items:center;transition:opacity var(--dur) var(--ease);cursor:default}
.think.off{opacity:0;pointer-events:none}
.cloud{border:var(--line) solid ${J.paper};border-radius:22px;background:${J.ink};padding:7px 14px;
  display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center}
.cloud .t{font-weight:bold;font-size:13px;letter-spacing:.1em;line-height:1.25}
.cloud .ic{display:inline-flex;gap:5px}
.ico{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;font-size:14px;font-weight:900;line-height:1}
.ico.word{border:1px solid ${J.paper};border-radius:9px;font-size:8px;letter-spacing:.1em;padding:0 5px;min-width:0}
.ico svg{width:15px;height:15px}
.dots{display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:3px}
.dots i{display:block;border:var(--line) solid ${J.paper};border-radius:50%;background:${J.ink}}
.dots i:nth-child(1){width:10px;height:10px}.dots i:nth-child(2){width:6px;height:6px}
.think.nav .cloud{cursor:pointer}
.emote{position:absolute;z-index:5;font-weight:900;font-size:22px;pointer-events:none;transform:translate(-50%,0);animation:emote 1.8s var(--ease) forwards}
.emote svg{width:22px;height:22px}
@keyframes emote{0%{opacity:0;transform:translate(-50%,8px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
.reduced .emote{animation:emote-calm 1.8s linear forwards}
@keyframes emote-calm{0%,90%{opacity:1}100%{opacity:0}}

.overlay{position:absolute;inset:0;z-index:20;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:16px;cursor:pointer;border:none;width:100%}
.overlay b{font-size:30px;font-weight:900;letter-spacing:.15em}
.overlay span{font-size:11px;letter-spacing:.25em}
.overlay .tap{margin-top:14px;border:1px solid ${J.paper};padding:6px 12px}

.stats{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:10px 12px 6px}
.stat .label{display:block;font-size:9px;font-weight:bold;letter-spacing:.14em;margin-bottom:3px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:clip}
.bar{height:14px;border:1px solid ${J.paper};position:relative;background:repeating-linear-gradient(90deg,transparent 0 18%,rgba(255,255,255,.28) 18% 20%)}
.fill{position:absolute;inset:1px auto 1px 1px;background:${J.paper};width:50%;transition:width .5s ease}
.stat.low .fill{animation:blinkbar .8s steps(2) infinite}
.reduced .stat.low .fill{animation:none;opacity:.6}
.stat.low .label::after{content:' !'}
@keyframes blinkbar{50%{opacity:.25}}

.actions{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:6px 12px 10px}
.act{background:${J.ink};border:var(--line) solid ${J.paper};font-weight:900;font-size:11px;letter-spacing:.12em;
  padding:10px 2px 9px;cursor:pointer;text-transform:uppercase;min-height:44px;white-space:nowrap;overflow:hidden}
.act:active,.act.on{background:${J.paper};color:${J.ink}}
.act:disabled{opacity:.35;pointer-events:none}
.tool{position:absolute;z-index:5;bottom:10px;background:${J.ink};border:var(--line) solid ${J.paper};font-weight:900;font-size:11px;
  letter-spacing:.16em;padding:7px 12px;cursor:pointer;min-height:36px}
.tool.run{right:10px;transform:rotate(-4deg)}
.tool.log{left:10px}
.tool:active{background:${J.paper};color:${J.ink}}

.strip{flex:0 0 auto;border-top:1px solid ${J.paper}}
.march{height:34px;overflow:hidden;position:relative;border-bottom:1px solid ${J.paper}}
.march-track{position:absolute;top:2px;left:0;height:30px;display:flex;gap:18px;animation:march 26s linear infinite;width:max-content}
.reduced .march-track{animation:none}
@keyframes march{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.march-track img{height:30px;width:30px;object-fit:contain}
.legal{display:flex;justify-content:center;align-items:center;gap:7px;flex-wrap:wrap;font-size:9px;letter-spacing:.2em;font-weight:300;padding:6px 8px}
.legal .dot{opacity:.5}
.link{background:none;border:none;font:inherit;letter-spacing:inherit;text-decoration:underline;cursor:pointer;padding:4px 0}

/* Modal (inde i rummet) */
.modal{position:absolute;inset:0;background:rgba(0,0,0,.72);z-index:50;display:flex;justify-content:center;align-items:center;padding:16px}
.box{background:${J.ink};border:var(--line) solid ${J.paper};width:100%;max-width:380px;max-height:100%;overflow:auto;padding:16px;text-align:center}
.box h2{font-size:16px;font-weight:900;letter-spacing:.24em;margin-bottom:12px}
.box .body{margin-bottom:14px}
.box p{font-size:10px;letter-spacing:.15em;line-height:1.5;margin-bottom:8px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.food{border:1px solid ${J.paper};padding:12px 4px;cursor:pointer;background:none;font-weight:900;font-size:11px;letter-spacing:.1em;min-height:56px}
.food small{display:block;font-weight:300;font-size:9px;margin-top:4px;letter-spacing:.1em}
.food:active{background:${J.paper};color:${J.ink}}
.stickers{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}
.sticker{border:1px dashed ${J.paper};aspect-ratio:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;
  font-size:8px;font-weight:bold;letter-spacing:.06em;opacity:.35;padding:3px;text-align:center;overflow:hidden}
.sticker.owned{border-style:solid;opacity:1}
.sticker img{width:74%;height:58%;object-fit:contain}
.sec{font-size:9px;letter-spacing:.22em;margin:12px 0 2px;text-align:left;opacity:.6}
textarea{width:100%;background:${J.ink};color:${J.paper};border:1px solid ${J.paper};font-family:monospace;font-size:10px;padding:6px;height:70px}
.row{display:flex;gap:8px;margin-top:8px}.row>*{flex:1}
.logimg{width:100%;border:1px solid ${J.paper};display:block;margin-bottom:8px;aspect-ratio:4/5;background:${J.ink}}

/* Minispil */
.mg{position:absolute;inset:0;background:${J.ink};z-index:10}
.mg-hud{position:absolute;top:6px;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:0 12px;font-weight:900;font-size:13px;letter-spacing:.15em;z-index:2}
.mg-title{flex:1;text-align:center;font-size:11px}
.mg-right{display:flex;gap:10px;align-items:center;min-width:64px;justify-content:flex-end}
.mg-info{font-variant-numeric:tabular-nums}
.mg-exit{background:none;border:2px solid ${J.paper};min-width:36px;height:30px;font-size:10px;font-weight:900;letter-spacing:.1em;cursor:pointer;padding:0 6px}
.mg-stage{position:absolute;inset:42px 0 0 0;touch-action:manipulation}
.mg-splash{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;background:${J.ink};z-index:3;animation:mgsplash 1.5s forwards;pointer-events:none;text-align:center;padding:12px}
.mg-splash b{font-size:20px;letter-spacing:.3em}.mg-splash span{font-size:10px;letter-spacing:.2em}
@keyframes mgsplash{0%,78%{opacity:1}100%{opacity:0;visibility:hidden}}
.mg-ground{position:absolute;left:8px;right:8px;bottom:56px;border-bottom:2px solid ${J.paper}}
.mg-runner{position:absolute;left:36px;bottom:58px;width:88px;height:88px;will-change:transform}
.mg-runner.hit{opacity:.25}
.mg-runscrap{position:absolute;bottom:58px;width:46px;height:34px;will-change:left}
.mg-runscrap svg{width:100%;height:100%}
.mg-simon{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:18px}
.mg-pad{background:${J.ink};border:2px solid ${J.paper};font-size:30px;font-weight:900;cursor:pointer;transition:background .07s,color .07s}
.mg-pad svg{width:34px;height:34px}
.mg-pad.lit{background:${J.paper};color:${J.ink}}
.mg-pad.lit svg path{fill:${J.ink}}
.mg-whack{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:16px;align-content:center;max-width:330px;margin:0 auto}
.mg-hole{position:relative;aspect-ratio:1;border:2px solid ${J.paper};border-radius:50%;overflow:hidden}
.mg-mole{position:absolute;inset:8%;cursor:pointer;animation:molepop .12s;background:none;border:none;padding:0}
.mg-mole img,.mg-mole svg{width:100%;height:100%;object-fit:contain;pointer-events:none}
.mg-mole.pop{transform:scale(1.3);opacity:0;transition:transform .12s,opacity .12s}
@keyframes molepop{from{transform:translateY(45%) scale(.6)}to{transform:none}}

/* SUPPLY RUN */
.run-scene{position:absolute;inset:0;background:${J.ink};z-index:12}
.street{position:absolute;left:0;right:0;bottom:54px;border-bottom:2px solid ${J.paper}}
.shop{position:absolute;bottom:56px;width:min(30%,104px);height:100px;border:2px solid ${J.paper};display:flex;flex-direction:column;align-items:center;
  padding:6px 3px 0;cursor:pointer;background:${J.ink};text-align:center}
.shop .sign{font-size:12px;font-weight:900;letter-spacing:.1em;line-height:1.1}
.shop .sign.brandline{font-size:12px;letter-spacing:.04em;font-weight:normal}
.shop .sub{font-size:8px;letter-spacing:.1em;margin-top:4px}
.shop .door{position:absolute;bottom:0;width:30px;height:38px;border:2px solid ${J.paper};border-bottom:none}
.shop.done{opacity:.45}
.home{position:absolute;bottom:56px;left:50%;transform:translateX(-50%);font-size:9px;letter-spacing:.2em;border:1px solid ${J.paper};padding:3px 6px;opacity:.6}
.walker{position:absolute;bottom:58px;width:84px;height:84px;z-index:2;transition:left 2.2s linear;transform:translateX(-50%)}
.reduced .walker{transition-duration:.3s}
.hint{position:absolute;top:44px;left:8px;right:8px;text-align:center;font-size:10px;letter-spacing:.18em;line-height:1.5}

/* ---------- MINI ---------- */
.mini{display:flex;gap:12px;align-items:center;border:1px solid ${J.paper};padding:10px 12px;background:${J.ink};min-height:96px}
.mini .fig{width:76px;height:76px;flex:0 0 76px}
.mini .info{flex:1;min-width:0}
.mini .info .brandline{font-size:11px;letter-spacing:.24em;display:block;margin-bottom:2px}
.mini .name{font-weight:900;font-size:20px;letter-spacing:.04em}
.mini .mood{font-size:9px;letter-spacing:.2em;margin-top:3px}
.mini .open{border:var(--line) solid ${J.paper};background:${J.ink};font-weight:900;font-size:11px;letter-spacing:.16em;padding:10px 12px;cursor:pointer;min-height:44px}
.mini .open:active{background:${J.paper};color:${J.ink}}

/* ---------- PEEK ---------- */
.peek{width:100%;aspect-ratio:1;max-width:280px;margin:0 auto;position:relative}
`, St = {
	heart: "♥︎",
	star: "★︎",
	moon: "☾︎",
	sun: "☼︎",
	cloud: "☁︎",
	question: "?",
	exclaim: "!",
	clock: "◷︎",
	coin: "✦",
	sleep: "Z",
	meds: "+",
	dots: "…"
}, Ct = {
	food: {
		en: "FOOD",
		da: "MAD"
	},
	clean: {
		en: "CLEAN",
		da: "REN"
	},
	play: {
		en: "PLAY",
		da: "LEG"
	},
	drop: {
		en: "DROP",
		da: "DROP"
	},
	box: {
		en: "BOX",
		da: "PAKKE"
	},
	sticker: {
		en: "STICKER",
		da: "STICKER"
	},
	archive: {
		en: "ARCHIVE",
		da: "ARKIV"
	},
	home: {
		en: "HOME",
		da: "HJEM"
	}
}, wt = {};
function Tt(e, t, n) {
	if (wt[e]) return `<span class="ico" aria-hidden="true"><img src="${n}${wt[e]}" alt="" width="16" height="16"></span>`;
	if (e === "sparkle") return `<span class="ico" aria-hidden="true">${X}</span>`;
	let r = St[e];
	if (r) return `<span class="ico" aria-hidden="true">${r}</span>`;
	let i = Ct[e];
	return `<span class="ico word" aria-hidden="true">${i ? i[t] : e.toUpperCase()}</span>`;
}
function Et(e, t) {
	return Ct[e]?.[t] || e;
}
var Dt = {
	question: "?",
	exclaim: "!",
	heart: "♥︎",
	zzz: "Z z",
	sparkle: "",
	cloud: "☁︎",
	sweat: "!?",
	note: "♪︎",
	clock: "◷︎",
	dots: "…"
};
function Ot(e) {
	return e === "sparkle" ? X : Dt[e] || "";
}
var kt = "<svg viewBox=\"0 0 46 34\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M4 26 Q10 14 22 18 T42 14\"/><path d=\"M8 30 Q18 24 30 27 T44 22\"/><path d=\"M14 10 q4 -6 9 -2\"/></g></svg>", At = class {
	ac = null;
	master = null;
	drone = null;
	motifTimer = null;
	enabled = !1;
	mood = "ok";
	muted() {
		return typeof window < "u" && window.__SA_MASCOT_MUTE === !0;
	}
	setEnabled(e) {
		this.enabled = e && !this.muted(), this.enabled ? (this.ensure(), this.ac?.resume().catch(() => {}), this.startDrone()) : (this.stopDrone(), this.ac?.suspend().catch(() => {}));
	}
	ensure() {
		if (this.ac || typeof window > "u") return;
		let e = window.AudioContext || window.webkitAudioContext;
		if (e) try {
			this.ac = new e(), this.master = this.ac.createGain(), this.master.gain.value = .5, this.master.connect(this.ac.destination);
		} catch {
			this.ac = null;
		}
	}
	bip(e, t = .06, n = 0, r = "square", i = .04) {
		if (!this.enabled || !this.ac || !this.master) return;
		let a = this.ac.currentTime + n, o = this.ac.createOscillator(), s = this.ac.createGain();
		o.type = r, o.frequency.value = e, s.gain.setValueAtTime(i, a), s.gain.exponentialRampToValueAtTime(1e-4, a + t), o.connect(s).connect(this.master), o.start(a), o.stop(a + t + .02);
	}
	play(e) {
		if (this.enabled) switch (this.ensure(), e) {
			case "tap":
				this.bip(980, .04);
				break;
			case "eat":
				this.bip(520, .05), this.bip(700, .05, .1);
				break;
			case "jingle":
				this.bip(660, .07), this.bip(880, .07, .09), this.bip(1320, .1, .18);
				break;
			case "sad":
				this.bip(440, .09), this.bip(330, .12, .11);
				break;
			case "sweep":
				this.bip(300, .05);
				break;
			case "wake":
				this.bip(880, .08);
				break;
			case "sleep":
				this.bip(330, .08);
				break;
			case "point":
				this.bip(1150, .04);
				break;
			case "hit":
				this.bip(200, .08, 0, "sawtooth", .03);
				break;
			case "pad0":
				this.bip(523, .18);
				break;
			case "pad1":
				this.bip(659, .18);
				break;
			case "pad2":
				this.bip(784, .18);
				break;
			case "pad3": this.bip(988, .18);
		}
	}
	setMood(e, t) {
		e === this.mood && this.drone || (this.mood = e, this.enabled && (this.stopDrone(), this.startDrone(t)));
	}
	startDrone(e = (/* @__PURE__ */ new Date()).getHours()) {
		if (!this.ac || !this.master || this.drone) return;
		let t = e >= 22 || e < 8, n = this.mood === "great" ? 110 : this.mood === "low" ? 98 : this.mood === "asleep" ? 73.4 : 103.8, r = this.ac.createGain();
		r.gain.value = 0, r.connect(this.master), r.gain.linearRampToValueAtTime(t || this.mood === "asleep" ? .012 : .018, this.ac.currentTime + 2);
		let i = [
			n,
			n * 1.5,
			n * (this.mood === "low" ? 1.189 : 1.26)
		].map((e, t) => {
			let n = this.ac.createOscillator();
			return n.type = t ? "sine" : "triangle", n.frequency.value = e, n.detune.value = (t - 1) * 4, n.connect(r), n.start(), n;
		});
		this.drone = {
			o: i,
			g: r
		};
		let a = this.mood === "low" ? [
			0,
			3,
			5,
			7,
			10
		] : [
			0,
			2,
			4,
			7,
			9
		];
		this.motifTimer = setInterval(() => {
			if (!this.enabled || this.mood === "asleep") return;
			let e = 2 + Math.floor(Math.random() * 3);
			for (let t = 0; t < e; t++) {
				let e = a[Math.floor(Math.random() * a.length)] + 12;
				this.bip(n * 2 * 2 ** (e / 12), .22, t * .28, "sine", .012);
			}
		}, 7e3 + Math.random() * 4e3);
	}
	stopDrone() {
		if (this.motifTimer && clearInterval(this.motifTimer), this.motifTimer = null, !this.drone || !this.ac) {
			this.drone = null;
			return;
		}
		let e = this.drone;
		this.drone = null;
		try {
			e.g.gain.cancelScheduledValues(this.ac.currentTime), e.g.gain.linearRampToValueAtTime(0, this.ac.currentTime + .4), e.o.forEach((e) => e.stop(this.ac.currentTime + .5));
		} catch {}
	}
	destroy() {
		this.stopDrone(), this.ac?.close().catch(() => {}), this.ac = null;
	}
}, jt = [
	"jump",
	"says",
	"tap"
];
function Mt(e, t) {
	let n = t.t.games, r = {
		jump: [
			n.jump,
			n.jumpSub,
			"♥♥♥"
		],
		says: [
			n.says,
			n.saysSub,
			`${n.round} 1`
		],
		tap: [
			n.tap,
			n.tapSub,
			"25"
		]
	}[e], i = document.createElement("div");
	i.className = "mg", i.setAttribute("role", "dialog"), i.setAttribute("aria-label", r[0]), i.innerHTML = `<div class="mg-hud"><span class="mg-score" aria-label="${n.score}">0</span><span class="mg-title">${r[0]}</span><span class="mg-right"><span class="mg-info">${r[2]}</span><button class="mg-exit" type="button">${n.exit}</button></span></div><div class="mg-stage"></div><div class="mg-splash"><b>${r[0]}</b><span>${r[1]}</span></div>`, t.screen.appendChild(i);
	let a = i.querySelector(".mg-stage"), o = {
		score: 0,
		alive: !0,
		timers: [],
		raf: 0,
		cleanup: []
	}, s = (e, t) => {
		let n = setTimeout(e, t);
		return o.timers.push(n), n;
	}, c = (e) => {
		o.score = Math.max(0, e), i.querySelector(".mg-score").textContent = String(o.score);
	}, l = (e) => {
		i.querySelector(".mg-info").textContent = e;
	}, u = (n) => {
		o.alive && (o.alive = !1, o.timers.forEach((e) => {
			clearTimeout(e), clearInterval(e);
		}), cancelAnimationFrame(o.raf), o.cleanup.forEach((e) => e()), i.remove(), t.onFinish(e, o.score, n));
	};
	if (i.querySelector(".mg-exit").addEventListener("click", (e) => {
		e.stopPropagation(), u(!0);
	}), s(() => i.querySelector(".mg-splash")?.remove(), 1500), t.sound.play("wake"), e === "jump") {
		a.innerHTML = "<div class=\"mg-ground\"></div>";
		let e = t.makeFigure("walk");
		e.el.classList.add("mg-runner"), a.appendChild(e.el), o.cleanup.push(() => e.r.destroy());
		let n = 3, r = 0, d = 0, f = 3.4, p = 0, m = 1400, h = [], g = performance.now(), _ = () => {
			o.alive && r <= 0 && (d = 13.2, t.sound.play("point"));
		};
		a.addEventListener("pointerdown", _), i.addEventListener("keydown", (e) => {
			(e.key === " " || e.key === "ArrowUp") && (e.preventDefault(), _());
		}), i.tabIndex = -1, s(() => i.focus(), 50);
		let v = (i) => {
			if (!o.alive) return;
			let s = Math.min(40, i - g) / 16.7;
			if (g = i, (r > 0 || d > 0) && (r += d * s, d -= .62 * s, r <= 0 && (r = 0, d = 0)), e.el.style.transform = `translateY(${-r}px)`, p > 0 && (p -= s * 16.7, e.el.classList.toggle("hit", Math.floor(i / 90) % 2 == 0), p <= 0 && e.el.classList.remove("hit")), m -= s * 16.7, m <= 0) {
				m = 800 + t.random() * 900;
				let e = document.createElement("div");
				e.className = "mg-runscrap", e.innerHTML = kt;
				let n = a.clientWidth;
				e.style.left = n + "px", a.appendChild(e), h.push({
					el: e,
					x: n,
					counted: !1
				});
			}
			f += 6e-4 * s * 16.7;
			for (let e of h) if (e.x -= f * s, e.el.style.left = e.x + "px", !e.counted && e.x + 46 < 36 && (e.counted = !0, c(o.score + 1), t.sound.play("point")), e.x < -70) e.el.remove();
			else if (p <= 0 && e.x < 104 && e.x + 46 > 56 && r < 32 && (p = 900, n--, l("♥".repeat(Math.max(0, n)) || "—"), t.sound.play("sad"), e.el.remove(), e.x = -999, n <= 0)) {
				u(!1);
				return;
			}
			h = h.filter((e) => e.x > -70), o.raf = requestAnimationFrame(v);
		};
		o.raf = requestAnimationFrame(v);
	}
	if (e === "says") {
		a.classList.add("mg-simon");
		let e = [
			X,
			"☾︎",
			"♥︎",
			"★︎"
		], r = [
			"SPARKLE",
			"MOON",
			"HEART",
			"STAR"
		];
		a.innerHTML = e.map((e, t) => `<button class="mg-pad" type="button" data-i="${t}" aria-label="${r[t]}">${e}</button>`).join("");
		let d = [...a.querySelectorAll(".mg-pad")], f = [], p = 0, m = !1, h = 0, g = (e, n = 320) => {
			d[e].classList.add("lit"), t.sound.play("pad" + e), s(() => d[e].classList.remove("lit"), n);
		}, _ = () => {
			m = !1, l(`${n.round} ${h + 1}`);
			let e = Math.max(340, 620 - h * 35);
			f.forEach((t, n) => s(() => g(t), 700 + n * e)), s(() => {
				m = !0, p = 0;
			}, 700 + f.length * e);
		}, v = () => {
			f.push(Math.floor(t.random() * 4)), _();
		};
		d.forEach((e) => e.addEventListener("pointerdown", () => y(+e.dataset.i))), d.forEach((e) => e.addEventListener("keydown", (t) => {
			(t.key === "Enter" || t.key === " ") && (t.preventDefault(), y(+e.dataset.i));
		}));
		function y(e) {
			m && o.alive && (g(e, 200), e === f[p] ? (p++, p === f.length && (h++, c(h), m = !1, s(v, 900))) : (m = !1, t.sound.play("sad"), d[f[p]].classList.add("lit"), s(() => u(!1), 1e3)));
		}
		i.__says = {
			seq: () => f.slice(),
			accepting: () => m,
			press: y
		}, s(v, 1600);
	}
	if (e === "tap") {
		a.classList.add("mg-whack"), a.innerHTML = Array.from({ length: 9 }, (e, t) => `<div class="mg-hole" data-i="${t}"></div>`).join("");
		let e = [...a.querySelectorAll(".mg-hole")], n = 25, r = 950, i = setInterval(() => {
			o.alive && (n--, l(String(n)), n <= 0 && u(!1));
		}, 1e3);
		o.timers.push(i);
		let d = t.figureImg(), f = () => {
			if (!o.alive) return;
			let n = e.filter((e) => !e.firstChild);
			if (n.length) {
				let e = n[Math.floor(t.random() * n.length)], i = t.random() < .7, a = document.createElement("button");
				a.type = "button", a.className = "mg-mole" + (i ? "" : " scrap"), a.setAttribute("aria-label", i ? "MASCOT" : "SCRAP"), a.innerHTML = i ? `<img src="${d}" alt="">` : kt, e.appendChild(a);
				let l = s(() => a.remove(), Math.max(560, r + 180));
				a.addEventListener("pointerdown", (e) => {
					e.stopPropagation(), clearTimeout(l), i ? (c(o.score + 1), t.sound.play("point")) : (c(o.score - 2), t.sound.play("sad")), a.classList.add("pop"), s(() => a.remove(), 130);
				});
			}
			r = Math.max(470, r - 13), s(f, r * (.7 + t.random() * .6));
		};
		s(f, 1600);
	}
	return {
		el: i,
		stop: () => u(!0),
		get score() {
			return o.score;
		}
	};
}
// src/ui/quest.ts
function Nt(e) {
	let t = e.t.run, n = document.createElement("div");
	n.className = "run-scene", n.setAttribute("role", "dialog"), n.setAttribute("aria-label", t.title), n.innerHTML = `<div class="mg-hud"><span class="mg-score">✦ ${e.coins()}</span><span class="mg-title">${t.title}</span><span class="mg-right"><button class="mg-exit" type="button">${e.t.games.exit}</button></span></div><div class="hint" aria-live="polite"></div><div class="street"></div><button type="button" class="shop" data-stop="archive" style="left:4%"><div class="sign brandline">${t.archive}</div><div class="sub">${t.archiveSub}</div><div class="door"></div></button><div class="home">${t.home}</div><button type="button" class="shop" data-stop="kiosk" style="right:4%"><div class="sign">${t.kiosk}</div><div class="sub">${t.kioskSub}</div><div class="door"></div></button>`, e.screen.appendChild(n);
	let r = e.makeFigure("idle");
	r.el.classList.add("walker"), r.el.style.left = "50%", n.appendChild(r.el);
	let i = n.querySelector(".hint"), a = n.querySelector(".mg-score"), o = 50, s = !1, c = !1, l = [], u = (e, t) => l.push(setTimeout(e, t)), d = () => {
		c || (c = !0, l.forEach(clearTimeout), r.r.destroy(), n.remove(), e.close());
	};
	n.querySelector(".mg-exit").addEventListener("click", d);
	let f = (t, n) => {
		s || (s = !0, r.r.setFacing(t >= o ? 1 : -1), r.r.setPose("walk"), r.el.style.left = t + "%", u(() => {
			c || (o = t, s = !1, r.r.setPose(null), n());
		}, e.reduced ? 350 : 2300));
	}, p = () => {
		let r = e.stash();
		n.querySelector("[data-stop=\"archive\"]").classList.toggle("done", r.archive), n.querySelector("[data-stop=\"kiosk\"]").classList.toggle("done", r.kiosk), a.textContent = `✦ ${e.coins()}`, r.archive && r.kiosk ? (i.textContent = t.hint3, u(m, 700)) : i.textContent = r.archive ? t.hint2 : t.hint1;
	}, m = () => f(50, () => {
		i.textContent = t.chilling, r.r.setPose("sit");
		for (let t = 0; t < 7; t++) u(() => {
			if (c) return;
			let r = document.createElement("div");
			r.className = "sparkle", r.innerHTML = X, r.style.left = `${44 + t % 3 * 5}%`, r.style.bottom = `${120 + t % 2 * 24}px`, n.appendChild(r), u(() => r.remove(), 950), e.sound.play("point");
		}, 400 + t * 380);
		u(() => {
			c || (e.home(), d());
		}, e.reduced ? 1200 : 3400);
	});
	return n.querySelectorAll(".shop").forEach((n) => n.addEventListener("click", () => {
		if (s || c) return;
		let r = n.dataset.stop, a = e.stash();
		a[r] || (r === "kiosk" && !a.archive ? i.textContent = t.hint1 : f(r === "archive" ? 14 : 86, () => {
			let n = e.buy(r);
			n === "no_coins" ? (i.textContent = t.noCoins, e.sound.play("sad")) : (n === "ok" && e.sound.play("jingle"), p());
		}));
	})), p(), {
		el: n,
		close: d
	};
}
// src/ui/log.ts
function Pt(e) {
	return new Promise((t) => {
		let n = new Image();
		n.onload = () => t(n), n.onerror = () => t(null), n.src = e;
	});
}
function Ft(e, t, n, r, i = J.paper) {
	e.save(), e.strokeStyle = i, e.lineWidth = 4;
	for (let i = 0; i < n; i += 32) {
		e.beginPath();
		let n = (e) => r ? t + 28 - e : t + e;
		e.moveTo(i, n(24)), e.lineTo(i, n(4)), e.lineTo(i + 28, n(4)), e.lineTo(i + 28, n(24)), e.lineTo(i + 12, n(24)), e.lineTo(i + 12, n(14)), e.lineTo(i + 20, n(14)), e.stroke();
	}
	e.restore();
}
async function It(e) {
	let t = 1080, n = 1350, r = document.createElement("canvas");
	r.width = t, r.height = n;
	let i = r.getContext("2d"), a = e.layout === "inverted", o = a ? J.paper : J.ink, s = a ? J.ink : J.paper;
	i.fillStyle = o, i.fillRect(0, 0, t, n), i.strokeStyle = s, i.lineWidth = 3, i.strokeRect(40, 40, 1e3, 1270), (e.layout === "edition" || a) && (i.lineWidth = 1.5, i.strokeRect(54, 54, 972, 1242)), Ft(i, 60, t, !1, s), Ft(i, 1258, t, !0, s);
	try {
		await document.fonts?.load(`64px "${Z}"`);
	} catch {}
	if (i.fillStyle = s, i.textAlign = "center", i.textBaseline = "alphabetic", i.font = `64px "${Z}", serif`, i.letterSpacing = "14px", i.fillText(e.brand, t / 2, 190), i.font = "900 96px \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif", i.letterSpacing = "4px", i.fillText(e.title, t / 2, 300), i.font = "300 32px \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif", i.letterSpacing = "10px", i.fillText(`${e.date} · ${e.dayLabel} · ${e.bond}`, t / 2, 360), e.figure) {
		let t = await Pt(e.figure);
		t && (a && (i.fillStyle = J.ink, i.fillRect(250, 390, 580, 580), i.fillStyle = s), i.drawImage(t, 260, 400, 560, 560));
	}
	let c = e.line;
	i.font = "bold 44px \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif", i.letterSpacing = "4px";
	let l = Math.min(880, i.measureText(c).width + 90), u = (t - l) / 2, d = 1030;
	i.lineWidth = 5, i.fillStyle = o, i.strokeStyle = s, i.beginPath(), i.roundRect ? i.roundRect(u, d, l, 110, 55) : i.rect(u, d, l, 110), i.fill(), i.stroke();
	for (let [e, n] of [[16, -34], [10, -64]]) i.beginPath(), i.arc(t / 2, d + n, e, 0, Math.PI * 2), i.fill(), i.stroke();
	return i.fillStyle = s, i.fillText(c, t / 2, 1102, 820), e.seal && Lt(i, 930, 1120, 70, e.seal, s, o), i.font = "300 24px \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif", i.letterSpacing = "8px", i.fillText("SENSEARCHIVES.COM", t / 2, 1220), r;
}
function Lt(e, t, n, r, i, a, o) {
	e.save();
	let s = r / 48;
	e.fillStyle = o, e.strokeStyle = a, e.lineWidth = 2, e.beginPath(), e.arc(t, n, 48 * s, 0, Math.PI * 2), e.fill(), e.stroke(), e.lineWidth = 1.5, e.beginPath(), e.arc(t, n, 36 * s, 0, Math.PI * 2), e.stroke();
	let c = Math.round(28 * Math.max(0, Math.min(1, i.ring)));
	if (c) {
		let r = Math.PI * 2 / 28, i = -Math.PI / 2, a = 40 * s, o = 46 * s, l = (e, r) => [t + e * Math.cos(r), n + e * Math.sin(r)];
		e.beginPath(), e.moveTo(...l(a, i));
		for (let t = 0; t < c; t++) {
			let n = i + t * r;
			for (let [t, i] of [
				[o, n],
				[o, n + r / 2],
				[a, n + r / 2],
				[a, n + r]
			]) e.lineTo(...l(t, i));
		}
		e.stroke();
	}
	e.fillStyle = a, e.textAlign = "center", e.font = `900 ${Math.round(30 * s)}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`, e.letterSpacing = "2px", e.fillText(i.numeral, t, n + 10 * s), e.restore();
}
// src/rewards/sig.ts
function Rt(e) {
	return Array.isArray(e) ? `[${e.map(Rt).join(",")}]` : e && typeof e == "object" ? `{${Object.keys(e).sort().filter((t) => e[t] !== void 0).map((t) => `${JSON.stringify(t)}:${Rt(e[t])}`).join(",")}}` : JSON.stringify(e);
}
function zt(e) {
	let t = atob(e.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((e.length + 3) % 4)), n = new Uint8Array(new ArrayBuffer(t.length));
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
async function Bt(e, t) {
	if (!e.sig) return "unsigned";
	if (!t || typeof crypto > "u" || !crypto.subtle) return "bad";
	try {
		let { sig: n, ...r } = e, i = await crypto.subtle.importKey("jwk", t, {
			name: "ECDSA",
			namedCurve: "P-256"
		}, !1, ["verify"]);
		return await crypto.subtle.verify({
			name: "ECDSA",
			hash: "SHA-256"
		}, i, zt(n), new TextEncoder().encode(Rt(r))) ? "ok" : "bad";
	} catch {
		return "bad";
	}
}
// src/ui/rooms.ts
var Q = "#FFFFFF", Vt = "#000000", $ = (e) => e.replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]);
function Ht(e) {
	let t = new Date(e);
	return isNaN(t.getTime()) ? "" : `${String(t.getDate()).padStart(2, "0")}.${String(t.getMonth() + 1).padStart(2, "0")}.${String(t.getFullYear()).slice(2)}`;
}
function Ut(e, t = 64, n = !1) {
	let r = n ? Vt : Q, i = n ? Q : Vt;
	if (!e) return "";
	let a = "", o = Math.round(28 * Math.max(0, Math.min(1, e.ring)));
	if (o > 0) {
		let e = [], t = -Math.PI / 2, n = Math.PI * 2 / 28;
		for (let r = 0; r < o; r++) {
			let i = t + r * n, a = i + n / 2, o = i + n, s = (e, t) => `${(50 + e * Math.cos(t)).toFixed(2)},${(50 + e * Math.sin(t)).toFixed(2)}`;
			e.push(s(40, i), s(46, i), s(46, a), s(40, a), s(40, o));
		}
		a = `<polyline points="${e.join(" ")}" fill="none" stroke="${r}" stroke-width="1.4"/>`;
	}
	return `<svg class="seal" width="${t}" height="${t}" viewBox="0 0 100 100" role="img" aria-label="${$(e.numeral)}">
<circle cx="50" cy="50" r="48" fill="${i}" stroke="${r}" stroke-width="1.4"/>
<circle cx="50" cy="50" r="36" fill="none" stroke="${r}" stroke-width="1"/>${a}
<text x="50" y="60" text-anchor="middle" fill="${r}" font-family="'Arial Narrow','Helvetica Neue',Arial,sans-serif" font-weight="900" font-size="30" letter-spacing="1">${$(e.numeral)}</text></svg>`;
}
function Wt(e, t, n) {
	let [r, i] = t.viewBox, a = `stroke="${Q}" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"`, o = "", s = "";
	for (let t of e.prims) if (t.t === "line") {
		if (t.when === "night" && !(n.night && n.nightLamp)) continue;
		let e = `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" ${a}/>`;
		t.spin ? s += e : o += e;
	} else t.t === "rect" ? o += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" ${a}/>` : t.t === "circle" ? o += `<circle cx="${t.cx}" cy="${t.cy}" r="${t.r}" ${a}/>` : t.t === "label" && (o += `<text x="${t.x}" y="${t.y}" fill="${Q}" font-size="${t.size}" font-weight="700" letter-spacing="2.4" font-family="'Arial Narrow','Helvetica Neue',Arial,sans-serif">${$(n.label)}</text>`);
	if (s) {
		let t = e.prims.find((e) => e.t === "circle");
		o += `<g class="spin${n.spin ? " turn" : ""}" style="transform-origin:${t?.cx ?? r / 2}px ${t?.cy ?? i / 2}px">${s}</g>`;
	}
	if (e.drawers) {
		let t = e.drawers, r = 0;
		for (let e = 0; e < t.rows; e++) for (let i = 0; i < t.cols; i++, r++) {
			let s = t.x + i * t.w, c = t.y + e * t.h, l = n.patrol === r;
			o += `<rect class="drawer${l ? " out" : ""}" data-drawer="${r}" x="${s + 2}" y="${c + 2 + (l ? 3 : 0)}" width="${t.w - 4}" height="${t.h - 4}" ${a}/>`, o += `<line x1="${s + t.w / 2 - 4}" y1="${c + t.h / 2 + (l ? 3 : 0)}" x2="${s + t.w / 2 + 4}" y2="${c + t.h / 2 + (l ? 3 : 0)}" ${a}/>`;
		}
	}
	return e.floor === "meander" ? o = `<defs><pattern id="mf-${e.id}" width="16" height="14" patternUnits="userSpaceOnUse">${bt.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</pattern></defs>` + o + `<rect x="0" y="${i - 18}" width="${r}" height="14" fill="url(#mf-${e.id})"/>` : o += `<line x1="0" y1="${i - 10}" x2="${r}" y2="${i - 10}" ${a}/>`, e.wall.slice(0, n.wallSlots).forEach((t, r) => {
		let i = n.wall[r] || null, s = e.id === "street" ? 40 : e.id === "vault" ? 24 : e.id === "stacks" ? 28 : 36, c = i ? n.art(i) : null;
		c?.img ? o += `<image href="${$(c.img)}" x="${t.x}" y="${t.y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/>` : c?.text && (o += `<rect x="${t.x}" y="${t.y}" width="${s}" height="${s}" ${a}/><text x="${t.x + s / 2}" y="${t.y + s / 2 + 3}" text-anchor="middle" fill="${Q}" font-size="8" font-weight="900" font-family="'Arial Narrow',Arial,sans-serif">${$(c.text)}</text>`), n.curate && (o += `<rect class="slot${n.selected === r ? " sel" : ""}" data-slot="${r}" x="${t.x - 2}" y="${t.y - 2}" width="${s + 4}" height="${s + 4}" fill="${n.selected === r ? Q : Vt}" fill-opacity="${n.selected === r ? .25 : .01}" ${a.replace("fill=\"none\"", "")}/>`);
	}), `<svg class="roomsvg" viewBox="0 0 ${r} ${i}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${o}</svg>`;
}
function Gt(e, t, n, r, i = !1) {
	let a = t.motif ? `<img class="pm" src="${$(n)}graffiti/${$(t.motif)}.png" alt="">` : "", o = (e.title || e.key).toUpperCase();
	return `<div class="plate${i ? " big" : ""}">${a}
<div class="pn">${e.number ? $(e.number.toUpperCase()) : ""}</div>
<div class="pt">${$(o)}</div>${e.colorway ? `<div class="pc">${$(e.colorway.toUpperCase())}</div>` : ""}
<div class="ps">${$(r.card.archived)} ${$(Ht(e.at))}</div></div>`;
}
function Kt(e, t) {
	let n = document.createElement("div");
	n.className = `cere key${t.reduced ? " calm" : ""}`, n.setAttribute("role", "dialog"), n.setAttribute("aria-modal", "true"), n.setAttribute("aria-label", `${t.t.card.newRoom}: ${t.roomName}`);
	let r = t.roomId === "vault" ? `<circle class="draw" cx="60" cy="70" r="52" stroke="${Q}" fill="none" stroke-width="1.2" pathLength="1"/><circle class="draw" cx="60" cy="70" r="44" stroke="${Q}" fill="none" stroke-width="1" pathLength="1"/>` : `<path class="draw" d="M14 128 V12 H106 V128" stroke="${Q}" fill="none" stroke-width="1.2" pathLength="1"/><path class="draw" d="M26 128 V24 H94 V128" stroke="${Q}" fill="none" stroke-width="1" pathLength="1"/>`;
	n.innerHTML = `<div class="cbox">
<div class="ctop">${$(t.t.card.opened)}</div>
<div class="door"><svg viewBox="0 0 120 132" aria-hidden="true">${r}</svg>${t.figure ? `<img class="walker" src="${$(t.figure)}" alt="">` : ""}</div>
<div class="press">${Ut(t.seal, 72)}</div>
<div class="lname">${$(t.levelName)}</div>
<div class="rname">${$(t.roomName)}</div>
<ul class="posts">${t.list.slice(0, 4).map((e) => `<li>${$(e)}</li>`).join("")}</ul>
<button type="button" class="act enter" data-x="enter">${$(t.t.card.enter)}</button></div>`, e.appendChild(n);
	let i = () => {
		n.remove(), t.onDone();
	};
	return n.querySelector("[data-x=\"enter\"]").addEventListener("click", (e) => {
		e.stopPropagation(), i();
	}), n.querySelector("[data-x=\"enter\"]").focus(), n.addEventListener("keydown", (e) => {
		(e.key === "Escape" || e.key === "Tab") && (e.preventDefault(), e.key === "Escape" && i());
	}), { close: i };
}
function qt(e, t) {
	let n = document.createElement("div");
	n.className = `cere inlay${t.reduced ? " calm" : ""}`, n.setAttribute("role", "dialog"), n.setAttribute("aria-modal", "true"), n.setAttribute("aria-label", t.t.card.archived), n.innerHTML = `<div class="cbox"><div class="ctop">${$(t.t.card.archived)}</div>
<div class="drawerbox"><div class="tray">${t.plates.join("")}${t.more > 0 ? `<div class="moreN">${$(t.t.card.more(t.more))}</div>` : ""}</div></div>
<div class="stamp">${$(t.t.card.archived)}</div>
<button type="button" class="act enter" data-x="enter">${$(t.t.close)}</button></div>`, e.appendChild(n);
	let r = () => {
		n.remove(), t.onDone();
	};
	return n.querySelector("[data-x=\"enter\"]").addEventListener("click", (e) => {
		e.stopPropagation(), r();
	}), n.querySelector("[data-x=\"enter\"]").focus(), n.addEventListener("keydown", (e) => {
		e.key === "Escape" && r();
	}), { close: r };
}
var Jt = `
.room{position:absolute;inset:0;pointer-events:none;opacity:.55}
.room.curate{pointer-events:auto;opacity:1;z-index:6}
.room svg{width:100%;height:100%;display:block}
.room .spin.turn{animation:vault-turn var(--dur-slow) var(--ease-io) 1}
@keyframes vault-turn{from{transform:rotate(-45deg)}to{transform:rotate(0)}}
.room .slot{cursor:pointer}
.plate-btn{position:absolute;z-index:6;top:8px;left:8px;font-size:9px;font-weight:900;letter-spacing:.16em;background:${J.ink};
  border:1px solid ${J.paper};padding:3px 6px;cursor:pointer}
.plate-btn:active{background:${J.paper};color:${J.ink}}
.rlist{list-style:none;display:flex;flex-direction:column;gap:6px;text-align:left}
.rlist button,.rlist .lk{width:100%;display:flex;justify-content:space-between;gap:8px;align-items:center;padding:9px 10px;font-weight:900;font-size:12px;
  letter-spacing:.12em;border:1px solid ${J.paper};background:${J.ink};cursor:pointer;text-align:left}
.rlist button[aria-current="true"]{background:${J.paper};color:${J.ink}}
.rlist .lk{opacity:.6;cursor:default;font-weight:700}
.rlist small{font-size:9px;letter-spacing:.18em;font-weight:700}
.cardview{text-align:center}
.cardview .seal{display:block;margin:4px auto 6px}
.cardview .lv{font-weight:900;font-size:18px;letter-spacing:.14em}
.ladder{width:100%;border-collapse:collapse;margin:10px 0;font-size:10px;letter-spacing:.1em;text-align:left}
.ladder td,.ladder th{border-top:1px solid ${J.paper};padding:6px 4px;vertical-align:top}
.ladder th{font-size:8px;letter-spacing:.2em;opacity:.6;font-weight:700}
.ladder tr.open td:first-child{font-weight:900}
.ladder tr.shut{opacity:.6}
.note{font-size:10px;letter-spacing:.14em;margin-top:6px}
.tabs{display:flex;gap:6px;margin-bottom:8px}
.tabs button{flex:1;padding:7px 4px;font-size:10px;font-weight:900;letter-spacing:.14em;border:1px solid ${J.paper};background:${J.ink};cursor:pointer}
.tabs button[aria-selected="true"]{background:${J.paper};color:${J.ink}}
.drawers{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.drawers button{aspect-ratio:1.5;border:1px solid ${J.paper};background:${J.ink};font-size:10px;font-weight:900;letter-spacing:.1em;cursor:pointer;
  display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px}
.drawers button.empty{opacity:.35;cursor:default}
.drawers button i{display:block;width:30%;height:1px;background:${J.paper}}
.plate{border:1px solid ${J.paper};padding:10px;text-align:left;position:relative;min-height:84px;background:${J.ink}}
.plate .pm{position:absolute;right:8px;top:8px;width:46px;height:46px;object-fit:contain}
.plate.big .pm{width:88px;height:88px}
.plate .pn{font-size:9px;letter-spacing:.22em;opacity:.7;min-height:11px}
.plate .pt{font-weight:900;font-size:14px;letter-spacing:.06em;margin:4px 0 2px;padding-right:54px}
.plate.big .pt{font-size:18px;padding-right:96px}
.plate .pc{font-size:10px;letter-spacing:.16em}
.plate .ps{display:inline-block;margin-top:8px;font-size:9px;letter-spacing:.2em;border:1px solid ${J.paper};padding:2px 5px;transform:rotate(-3deg)}
.stamps{display:flex;flex-wrap:wrap;gap:8px}
.stamps span{border:1px solid ${J.paper};padding:5px 8px;font-size:10px;font-weight:900;letter-spacing:.16em;transform:rotate(-2deg)}
.picker{display:flex;gap:6px;overflow-x:auto;padding:6px 0}
.picker button{flex:0 0 64px;height:64px;border:1px solid ${J.paper};background:${J.ink};font-size:8px;font-weight:900;cursor:pointer;
  display:flex;align-items:center;justify-content:center;text-align:center;padding:2px}
.picker button img{width:80%;height:80%;object-fit:contain}
.slots{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0}
.slots button{aspect-ratio:1;border:1px solid ${J.paper};background:${J.ink};font-size:8px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:2px;text-align:center}
.slots button[aria-pressed="true"]{outline:2px solid ${J.paper};outline-offset:2px}
.slots button img{width:80%;height:80%;object-fit:contain}
.pressed{position:absolute;bottom:3px;right:3px;font-size:7px;letter-spacing:.14em;border:1px solid ${J.paper};padding:0 3px}
.cere{position:absolute;inset:0;z-index:70;background:${J.ink};display:flex;align-items:center;justify-content:center;padding:18px;
  animation:cere-in var(--dur-slow) var(--ease) both}
@keyframes cere-in{from{opacity:0}to{opacity:1}}
.cere .cbox{width:100%;max-width:340px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.cere .ctop{font-size:10px;letter-spacing:.3em;font-weight:700}
.cere .door{position:relative;width:140px;height:150px}
.cere .door svg{width:100%;height:100%}
.cere .draw{stroke-dasharray:1;stroke-dashoffset:1;animation:draw var(--dur-slow) var(--ease) .6s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.cere .walker{position:absolute;bottom:0;left:50%;width:70px;margin-left:-35px;opacity:0;animation:walk-in 1.2s var(--ease-io) 1.3s forwards}
@keyframes walk-in{0%{opacity:0;transform:translateX(-60px)}25%{opacity:1}100%{opacity:1;transform:translateX(0) scale(.9)}}
.cere .press{opacity:0;animation:press var(--dur-fast) var(--ease) 1.4s forwards}
@keyframes press{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}
.cere .lname{font-weight:900;font-size:20px;letter-spacing:.16em}
.cere .rname{font-size:11px;letter-spacing:.26em}
.cere .posts{list-style:none;width:100%;font-size:10px;letter-spacing:.14em;text-align:left}
.cere .posts li{border-top:1px solid ${J.paper};padding:5px 2px}
.cere .enter{width:100%;margin-top:6px}
.cere .drawerbox{width:100%;border:1px solid ${J.paper};padding:8px;overflow:hidden}
.cere .tray{display:flex;flex-direction:column;gap:6px;animation:slide var(--dur) linear .3s both}
@keyframes slide{from{transform:translateY(-110%)}to{transform:translateY(0)}}
.cere .stamp{font-weight:900;letter-spacing:.3em;border:2px solid ${J.paper};padding:4px 10px;opacity:0;animation:press var(--dur-fast) var(--ease) 1s forwards}
.cere.calm *{animation:none!important;opacity:1!important;stroke-dashoffset:0!important;transform:none!important}
.cere.calm{animation:cere-in 120ms linear both}
.moreN{font-weight:900;letter-spacing:.2em}
`, Yt = "2.0.0", Xt = [
	"g_sa",
	"g_spray",
	"g_1312",
	"g_flag",
	"g_rrr",
	"g_vitruv"
], Zt = [
	{
		l: "4%",
		t: "5%",
		w: "46%",
		r: -6
	},
	{
		l: "50%",
		t: "9%",
		w: "44%",
		r: 4
	},
	{
		l: "8%",
		t: "34%",
		w: "58%",
		r: -3
	},
	{
		l: "44%",
		t: "30%",
		w: "50%",
		r: 5
	},
	{
		l: "2%",
		t: "12%",
		w: "52%",
		r: 3
	},
	{
		l: "48%",
		t: "38%",
		w: "46%",
		r: -5
	}
], Qt = {
	spray: "g_spray",
	real: "g_rrr",
	flag: "g_flag",
	vitruv: "g_vitruv",
	sa: "g_sa",
	1312: "g_1312"
}, $t = null;
function en(e) {
	$t || typeof FontFace > "u" || ($t = new FontFace(Z, `url(${e}fonts/CloisterBlack.ttf)`, { display: "swap" }).load().then((e) => {
		document.fonts.add(e);
	}).catch(() => {}));
}
function tn() {
	try {
		return new URL("./assets/", "" + import.meta.url).href;
	} catch {
		return "./assets/";
	}
}
var nn = class extends HTMLElement {
	static observedAttributes = [
		"mode",
		"lang",
		"sound",
		"asset-base",
		"skin"
	];
	sr;
	S = null;
	cfg = structuredClone(lt);
	storage = new q();
	customStorage = !1;
	brain;
	renderer = null;
	sound = new At();
	rng = _((Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0);
	offset = 0;
	busy = !1;
	timers = [];
	timeouts = /* @__PURE__ */ new Set();
	ui = {};
	lastStateSent = 0;
	lastStateSig = "";
	pendingState = null;
	lastInteraction = Date.now();
	dozing = !1;
	wasAsleep = !1;
	grafIdx = 0;
	grafLayer = 0;
	unlockRules = null;
	overlay = null;
	ro = null;
	reduced = !1;
	started = !1;
	loadSeq = 0;
	lastHost = {};
	soundTouched = !1;
	ladder = null;
	roomsFile = null;
	piecesFile = null;
	pubKey = null;
	ceremonyShown = !1;
	cere = null;
	visible = !0;
	roomKey = "";
	curateSel = null;
	debug;
	constructor() {
		super(), this.sr = this.attachShadow({ mode: "open" });
	}
	get mode() {
		let e = this.getAttribute("mode");
		return e === "mini" || e === "peek" ? e : "full";
	}
	get langCode() {
		return this.getAttribute("lang") === "da" ? "da" : "en";
	}
	get t() {
		return Ne[this.langCode];
	}
	get assetBase() {
		let e = this.getAttribute("asset-base") || tn();
		return e.endsWith("/") ? e : e + "/";
	}
	get skin() {
		let e = this.getAttribute("skin");
		if (e === "rig" || e === "legacy") return e;
		try {
			let e = new URLSearchParams(location.search).get("skin");
			if (e === "rig" || e === "legacy") return e;
		} catch {}
		return "legacy";
	}
	now() {
		return Date.now() + this.offset;
	}
	get trustedOrigins() {
		return this.cfg.trustedOrigins || [];
	}
	connectedCallback() {
		this.started || (this.started = !0, this.reduced = typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches, this.brain = new Me({
			lang: this.langCode,
			seed: v(String(Date.now())),
			endpoint: this.cfg.brain.endpoint,
			sessionId: Math.random().toString(36).slice(2, 10),
			now: () => this.now()
		}), en(this.assetBase), this.boot());
	}
	disconnectedCallback() {
		this.started = !1, this.persist(), this.stopLoops(), this.renderer?.destroy(), this.renderer = null, this.sound.destroy(), this.ro?.disconnect(), document.removeEventListener("visibilitychange", this.onVis), window.removeEventListener("pagehide", this.onHide);
	}
	attributeChangedCallback(e, t, n) {
		this.started && t !== n && (e === "sound" ? this.applySound() : (e === "lang" && this.brain.setLang(this.langCode), this.build()));
	}
	configure(e) {
		let t = this.cfg.account.id;
		this.cfg = {
			...this.cfg,
			...e,
			account: {
				...this.cfg.account,
				...e.account || {}
			},
			level: {
				...this.cfg.level,
				...e.level || {}
			},
			brain: {
				...this.cfg.brain,
				...e.brain || {}
			},
			features: {
				...this.cfg.features,
				...e.features || {}
			},
			unlocks: e.unlocks ?? this.cfg.unlocks
		}, this.brain?.setEndpoint(this.cfg.brain.endpoint), e.storage && (this.storage = e.storage, this.customStorage = !0), e.level?.name && (this.lastHost.levelName = e.level.name), this.S && (e.unlocks && this.applyUnlocks(e.unlocks.map((e) => e.id), "gift"), e.level && (this.levelUnlocks(), e.entitlements || this.cardDo({
			type: "card.level",
			index: e.level.index ?? 0,
			name: e.level.name ?? "",
			peakIndex: e.level.peakIndex
		})), e.entitlements && this.syncEntitlements(e.entitlements), e.account && e.account.id !== t || e.storage ? this.switchAccount(t) : this.build());
	}
	host(e) {
		if (!e || typeof e.type != "string") return;
		let t = e.payload || {};
		switch (e.type) {
			case "account.changed":
				this.configure({ account: {
					id: t.id ?? null,
					ageConfirmed: !!t.ageConfirmed
				} });
				break;
			case "level.changed":
				this.configure({ level: {
					index: +t.index || 0,
					name: String(t.name || "")
				} });
				break;
			case "unlocks.changed":
				this.configure({ unlocks: Array.isArray(t.unlocks) ? t.unlocks : [] });
				break;
			case "order.paid": {
				let e = Array.isArray(t.lines) ? t.lines : [];
				e[0]?.category && (this.lastHost.lastPurchaseCategory = String(e[0].category));
				let n = [];
				for (let t of this.unlockRules?.rules || []) t.on === "order.paid" && (!t.category || t.category === "*" || e.some((e) => e.category === t.category)) && n.push(t.unlock);
				if (this.applyUnlocks(n, "order"), !this.cfg.entitlements && t.orderRef) {
					let n = new Date(this.now()).toISOString(), r = e.filter((e) => typeof e.sku == "string").map((e) => ({
						key: e.sku,
						orderRef: String(t.orderRef),
						at: n,
						category: e.category
					}));
					this.cardDo({
						type: "card.piece.add",
						pieces: r
					});
				}
				this.react("order_paid");
				break;
			}
			case "order.refunded":
				t.orderRef && this.cardDo({
					type: "card.piece.remove",
					orderRef: String(t.orderRef)
				});
				break;
			case "drop.upcoming": {
				let e = this.cfg.entitlements?.yourOpensAt;
				if (e && this.rewards()?.abilities.has("opening-time")) {
					let t = new Date(e);
					if (!isNaN(t.getTime())) {
						this.react("opening_time", {
							nav: "drops",
							vars: { time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}` }
						});
						break;
					}
				}
				this.react("drop_upcoming", { nav: "drops" });
				break;
			}
			case "drop.opened":
				if (this.visible && (typeof document > "u" || document.visibilityState !== "hidden")) {
					let e = new Date(this.now()).toISOString();
					this.cardDo({
						type: "card.opening",
						id: String(t.id || "opening-" + e.slice(0, 10)),
						at: e
					});
				}
				this.react("drop_opened", { nav: "drops" });
				break;
			case "cart.changed":
				(+t.count || 0) > 0 && this.react("cart_changed");
				break;
			case "app.visibility":
				this.visible = t.visible !== !1, t.visible === !1 ? this.onHide() : this.resume();
				break;
			case "entitlements.changed":
				t.entitlements && this.syncEntitlements(t.entitlements);
				break;
			default: return;
		}
	}
	storageKey() {
		let e = this.cfg.account.id;
		return e ? `${D}:acct:${v(e).toString(36)}` : D;
	}
	async boot() {
		let e = ++this.loadSeq;
		this.customStorage || (this.storage = new q(this.storageKey())), fetch(this.assetBase + "unlocks.json").then((e) => e.ok ? e.json() : null).then((e) => {
			this.unlockRules = e;
		}).catch(() => {}), await this.loadRewards();
		let t = null;
		try {
			t = await this.storage.load();
		} catch {
			this.emit("mascot:error", { code: "storage_load" });
		}
		if (e !== this.loadSeq) return;
		let n = O(t, this.now()), r = !n;
		n ||= E(this.now());
		let i = Math.max(0, this.now() - n.lastSeen), a = n.mem.counts.neglectedHours, o = M(n, this.now(), this.rng);
		if (this.S = o.state, r && (this.S.lastSeen = this.now()), this.mode === "full" && this.S.mem.hours[new Date(this.now()).getHours()]++, this.wasAsleep = A(this.S, this.now()), this.applyUnlocks(this.cfg.unlocks.map((e) => e.id), "gift"), this.cardDo({
			type: "card.account",
			account: this.acctHash()
		}, !0), this.cfg.entitlements && await this.syncEntitlements(this.cfg.entitlements, !0), this.build(), this.handleEvents(o.events, !0), this.startLoops(), this.emit("mascot:ready", {
			version: Yt,
			contract: 1,
			minor: 1
		}), this.sendState(!0), this.mode === "full") {
			let e = ze(this.S, this.now(), i, this.S.mem.counts.neglectedHours - a);
			this.S.mem.lastOpenDay = new Date(this.now()).toDateString(), e === "egg" ? this.say(this.t.tapEgg, [], 4200) : e ? this.moment(e, i) : this.S.stage === "alive" && !this.wasAsleep && this.actPose("wave", 2600), this.persist(), this.later(1200, () => this.maybeCeremony());
		}
		document.addEventListener("visibilitychange", this.onVis), window.addEventListener("pagehide", this.onHide);
	}
	async switchAccount(e) {
		let t = e ? null : this.S;
		await this.persist(), this.customStorage || (this.storage = new q(this.storageKey()));
		let n = null;
		try {
			n = await this.storage.load();
		} catch {
			this.emit("mascot:error", { code: "storage_load" });
		}
		let r = O(n, this.now()), i = r;
		t && this.cfg.account.id && (i = vt(t.stage === "egg" && t.eggTaps === 0 ? null : t, r)), this.S = M(i || E(this.now()), this.now(), this.rng).state, this.applyUnlocks(this.cfg.unlocks.map((e) => e.id), "gift"), this.cardDo({
			type: "card.account",
			account: this.acctHash()
		}, !0), this.cfg.entitlements && this.cfg.account.id ? await this.syncEntitlements(this.cfg.entitlements, !0) : this.cfg.account.id && this.cfg.level.index && this.cardDo({
			type: "card.level",
			index: this.cfg.level.index,
			name: this.cfg.level.name,
			peakIndex: this.cfg.level.peakIndex
		}, !0), await this.persist(), this.build(), this.sendState(!0), this.later(600, () => this.maybeCeremony());
	}
	persist() {
		return !this.S || this.mode !== "full" ? Promise.resolve() : (this.S.lastSeen = this.now(), this.storage.save(this.S).catch(() => this.emit("mascot:error", { code: "storage_save" })));
	}
	onVis = () => {
		document.hidden ? this.onHide() : this.resume();
	};
	onHide = () => {
		this.persist();
	};
	resume() {
		if (!this.S) return;
		let e = M(this.S, this.now(), this.rng);
		this.S = e.state, this.handleEvents(e.events, !0), this.render();
	}
	every(e, t) {
		this.timers.push(setInterval(t, e));
	}
	later(e, t) {
		let n = setTimeout(() => {
			this.timeouts.delete(n), t();
		}, e);
		return this.timeouts.add(n), n;
	}
	stopLoops() {
		this.timers.forEach(clearInterval), this.timers = [], this.timeouts.forEach(clearTimeout), this.timeouts.clear();
	}
	startLoops() {
		this.stopLoops(), this.every(15e3, () => this.tick()), this.mode === "full" && (this.every(12e3, () => this.reflex()), this.every(6e3, () => this.wander()), this.every(1400, () => this.zzz()), this.every(11e3, () => this.grafTick()), this.every(5e3, () => this.quietCheck()));
	}
	tick() {
		if (!this.S) return;
		let e = M(this.S, this.now(), this.rng);
		this.S = e.state, this.handleEvents(e.events, !1);
		let t = A(this.S, this.now());
		this.wasAsleep && !t && this.S.stage === "alive" && !e.events.some((e) => e.type === "woke") && this.react("woke"), this.wasAsleep = t, this.persist(), this.render(), this.sendState(!1);
	}
	handleEvents(e, t) {
		for (let n of e) switch (n.type) {
			case "milestone":
				this.emit("mascot:milestone", { id: n.id }), t || this.react("milestone");
				break;
			case "died":
				this.cfg.features.death === "runaway" && this.S && (this.S = L(this.S, { type: "die_runaway" }, this.now(), this.rng).state);
				break;
			case "woke":
				!t && !n.byUser && this.react("woke");
				break;
			case "sick": t || this.react("sick");
		}
	}
	dispatch(e) {
		if (!this.S) return [];
		let t = L(this.S, e, this.now(), this.rng);
		return this.S = t.state, this.lastInteraction = Date.now(), this.endAmbient(), this.dozing && (this.dozing = !1, this.renderer?.setPose(null)), this.handleEvents(t.events, !1), this.persist(), this.render(), this.sendState(!1), t.events;
	}
	refusal(e) {
		let t = e.find((e) => e.type === "refused");
		if (!t) return !1;
		let n = {
			not_hungry: "not_hungry",
			already_fresh: "already_fresh",
			too_hungry_to_sleep: "refuse_hungry",
			too_dirty_to_sleep: "refuse_dirty",
			too_upset_to_sleep: "refuse_upset",
			too_tired: "too_tired",
			sleeping: "sleeping",
			no_coins: "no_coins"
		};
		return t.reason === "egg" ? this.say(this.t.tapEgg, []) : n[t.reason] ? this.react(n[t.reason]) : this.say(this.t.refused[t.reason] || "…", []), this.sound.play("sad"), !0;
	}
	gate() {
		return !this.S || this.busy || this.overlay ? !0 : (this.endAmbient(), !1);
	}
	feed(e) {
		let t = this.dispatch({
			type: "feed",
			food: e
		});
		if (this.refusal(t)) return;
		this.sound.play("eat");
		let n = this.S && this.S.mem.foods[e] >= 3 && Object.entries(this.S.mem.foods).sort((e, t) => t[1] - e[1])[0][0] === e;
		this.react(n ? "fed_fav" : "fed", {
			busyMs: 3e3,
			vars: {
				food: this.t.foods[e][0],
				n: this.S.mem.foods[e]
			}
		}), this.afterGain(t);
	}
	clean() {
		if (this.gate()) return;
		let e = this.dispatch({ type: "clean" });
		if (!this.refusal(e)) {
			this.sound.play("jingle");
			for (let e = 0; e < 6; e++) this.later(e * 350, () => this.sparkleAt(25 + Math.random() * 50, 8 + Math.random() * 30));
			this.react("cleaned", { busyMs: 3200 }), this.afterGain(e);
		}
	}
	sweep(e) {
		let t = this.dispatch({
			type: "sweep",
			index: e
		});
		t.length && (this.sound.play("sweep"), this.sparkleAt(20 + Math.random() * 60, 10 + Math.random() * 20), this.afterGain(t));
	}
	lights() {
		if (!this.S || this.busy || this.overlay) return;
		let e = A(this.S, this.now()), t = this.dispatch({ type: "lights" });
		this.refusal(t) || (e ? (this.sound.play("wake"), this.react("woke_by_user", { busyMs: 2600 }), this.wasAsleep = !1) : t.some((e) => e.type === "slept") && (this.sound.play("sleep"), this.react(k(this.now()) ? "goodnight" : "nap"), this.wasAsleep = !0));
	}
	meds() {
		if (this.gate()) return;
		let e = this.dispatch({ type: "meds" });
		this.refusal(e) || (this.sound.play("jingle"), this.react("cured", { busyMs: 1600 }), this.afterGain(e));
	}
	poke() {
		if (!this.S) return;
		if (this.S.stage === "egg") {
			let e = this.dispatch({ type: "egg_tap" });
			this.sound.play("tap"), this.renderer?.playGesture("shake"), e.some((e) => e.type === "hatched") && (this.sound.play("jingle"), this.react("hatched", { busyMs: 3600 }), this.afterGain(e));
			return;
		}
		if (this.S.stage !== "alive") {
			this.revive();
			return;
		}
		if (this.busy || A(this.S, this.now())) return;
		let e = this.dispatch({ type: "poke" });
		if (e.some((e) => e.type === "angry")) {
			this.sound.play("sad"), this.react("angry", {
				busyMs: 2600,
				look: "angry"
			});
			return;
		}
		let t = e.find((e) => e.type === "poked");
		t && (this.sound.play("tap"), this.react(t.variant === "love" ? "poke_love" : "poke_lookup", { busyMs: t.variant === "love" ? 2600 : 1500 }));
	}
	revive() {
		if (!(!this.S || this.S.stage !== "dead" && this.S.stage !== "gone")) {
			if (this.cfg.features.death === "reset" && this.S.stage === "dead") {
				let e = E(this.now());
				e.sound = this.S.sound, this.S = e, this.persist(), this.render();
			} else this.dispatch({ type: "revive" });
			this.say(this.t.tapEgg, [], 4200), this.sound.play("wake");
		}
	}
	play(e) {
		if (this.gate() || !this.cfg.features.minigames) return;
		let t = this.dispatch({ type: "game_check" });
		if (this.refusal(t)) return;
		let n = Mt(e || jt[Math.floor(Math.random() * jt.length)], {
			screen: this.ui.screen,
			t: this.t,
			sound: this.sound,
			reduced: this.reduced,
			random: Math.random,
			makeFigure: (e) => this.makeFigure(e),
			figureImg: () => this.figureStill(),
			onFinish: (e, t, n) => {
				this.overlay = null;
				let r = this.dispatch({
					type: "game_finish",
					game: e,
					score: t,
					quit: n
				});
				r.length && (this.sound.play("jingle"), this.react(t >= 5 ? "played_win" : "played_low", {
					busyMs: 3e3,
					vars: { score: t }
				}), this.afterGain(r));
			}
		});
		this.overlay = { close: () => n.stop() };
	}
	run() {
		if (this.gate() || this.cfg.features.quest === "off" || !this.S) return;
		if (this.now() < this.S.chillUntil) {
			this.react("chill");
			return;
		}
		let e = L(this.S, { type: "game_check" }, this.now(), this.rng).events.find((e) => e.type === "refused");
		if (e && e.reason !== "too_tired") {
			this.refusal([e]);
			return;
		}
		let t = Nt({
			screen: this.ui.screen,
			t: this.t,
			sound: this.sound,
			reduced: this.reduced,
			makeFigure: (e) => this.makeFigure(e),
			stash: () => this.S.stash,
			coins: () => this.S.coins,
			buy: (e) => {
				let t = this.dispatch({
					type: "supply_buy",
					stop: e
				}).find((e) => e.type === "refused");
				return t ? t.reason === "no_coins" ? "no_coins" : "refused" : "ok";
			},
			home: () => {
				let e = this.dispatch({ type: "supply_home" });
				e.some((e) => e.type === "chill") && (this.sound.play("jingle"), this.say(this.t.run.done, ["sparkle", "food"], 3600), this.actPose("sit", 3200)), this.afterGain(e);
			},
			close: () => {
				this.overlay = null, this.render();
			}
		});
		this.overlay = t;
	}
	afterGain(e) {
		let t = e.find((e) => e.type === "leveled");
		if (t) {
			this.sound.play("jingle");
			let n = e.find((e) => e.type === "sticker_unlocked");
			this.later(1800, () => this.react(n ? "sticker" : "leveled", {
				busyMs: 2600,
				vars: { bond: t.bond },
				prefix: this.t.bondUp(t.bond)
			}));
		}
	}
	applyUnlocks(e, t) {
		if (!this.S || !e.length) return;
		let n = L(this.S, {
			type: "unlock",
			ids: e,
			source: t
		}, this.now(), this.rng);
		this.S = n.state, n.events.length && (this.persist(), this.render());
	}
	levelUnlocks() {
		let e = (this.unlockRules?.rules || []).filter((e) => e.on === "level" && this.cfg.level.index >= (e.minLevel || 0)).map((e) => e.unlock);
		this.applyUnlocks(e, "level");
	}
	react(e, t = {}) {
		if (!this.S || !this.brain) return;
		let n = this.brain.local(e, Ie(this.S, this.now(), this.langCode, t.vars));
		this.showIntent(n, t);
	}
	async moment(t, n) {
		if (!this.S) return;
		let r = Le(this.S, this.now(), n, this.lastHost), i = await this.brain.moment(t, Ie(this.S, this.now(), this.langCode, {
			h: Math.round(n / e),
			d: Math.max(1, Math.round(n / (24 * e)))
		}), r);
		this.showIntent(i, {});
	}
	showIntent(e, t = {}) {
		let n = V(e);
		if (n && this.S) {
			if (n.memory && Re(this.S, n.memory.key, n.memory.value), this.mode === "full" && n.bubble) {
				let e = t.prefix && n.bubble.text ? `${t.prefix}` : n.bubble.text;
				this.say(e || "", n.bubble.icons, Math.max(2200, n.ttlMs), t.nav);
			}
			this.mode !== "mini" && n.emote && this.emote(n.emote), this.renderer && (n.expression && (this.renderer.setExpression(n.expression), this.later(n.ttlMs, () => this.renderer?.setExpression({}))), n.gesture && this.renderer.playGesture(n.gesture), t.look ? (this.busyFor(t.busyMs || 2600), this.renderer.setLook(t.look), this.later(t.busyMs || 2600, () => this.render())) : n.pose && t.busyMs && this.actPose(n.pose, t.busyMs));
		}
	}
	ambientT = null;
	actPose(e, t, n = !1) {
		if (!this.renderer) return;
		this.endAmbient(), n || this.busyFor(t), this.renderer.setPose(e);
		let r = this.later(t, () => {
			n && (this.ambientT = null), this.renderer?.setPose(null), this.render();
		});
		n && (this.ambientT = r);
	}
	endAmbient() {
		this.ambientT && (clearTimeout(this.ambientT), this.timeouts.delete(this.ambientT), this.ambientT = null, this.renderer?.setPose(null));
	}
	busyFor(e) {
		this.busy = !0, this.later(e, () => {
			this.busy = !1;
		});
	}
	say(e, t, n = 2600, r) {
		let i = this.ui.think;
		if (!i) return;
		let a = i.querySelector(".cloud"), o = t.slice(0, 3).map((e) => Tt(e, this.langCode, this.assetBase)).join("");
		a.innerHTML = (o ? `<span class="ic">${o}</span>` : "") + (e ? "<span class=\"t\"></span>" : ""), e && (a.querySelector(".t").textContent = e);
		let s = this.ui.live;
		s && (s.textContent = e || t.map((e) => Et(e, this.langCode)).join(" ")), i.classList.remove("off"), i.classList.toggle("nav", !!r), i.onclick = r ? () => this.emit("mascot:request-navigate", { to: r }) : null, clearTimeout(i._t), i._t = setTimeout(() => i.classList.add("off"), n);
	}
	emote(e) {
		let t = this.ui.fx, n = this.ui.petwrap;
		if (!t || !n) return;
		let r = document.createElement("div");
		r.className = "emote", r.innerHTML = Ot(e);
		let i = n.getBoundingClientRect(), a = this.ui.screen.getBoundingClientRect();
		r.style.left = `${i.left - a.left + i.width * .72}px`, r.style.top = `${Math.max(4, i.top - a.top - 6)}px`, t.appendChild(r), this.later(1900, () => r.remove());
	}
	sparkleAt(e, t) {
		let n = this.ui.fx;
		if (!n) return;
		let r = document.createElement("div");
		r.className = "sparkle", r.innerHTML = X, r.style.left = e + "%", r.style.bottom = t + "%", n.appendChild(r), this.later(950, () => r.remove());
	}
	reflex() {
		if (!this.S || this.busy || this.overlay || this.S.stage !== "alive" || A(this.S, this.now())) return;
		let e = me(this.S, this.now()), t = {
			critical: "critical",
			sick: "sick",
			hungry: "hungry",
			dirty: "dirty",
			sleepy: "sleepy",
			sad: "sad",
			bored: "bored",
			chill: "chill"
		};
		t[e] ? this.react(t[e]) : Math.random() < .25 && this.react(e === "happy" ? "happy" : "idle");
	}
	wander() {
		let e = this.S;
		if (!e || this.busy || this.ambientT || this.overlay || this.dozing || e.stage !== "alive" || A(e, this.now()) || Math.random() < .55) return;
		if (Math.random() < .25) {
			this.actPose("sit", 6e3, !0);
			return;
		}
		let t = Math.random() < .5, n = t ? 58 + Math.random() * 16 : 26 + Math.random() * 16;
		this.renderer?.setFacing(t ? 1 : -1), this.ui.petwrap.style.left = n + "%", this.actPose("walk", 1350, !0);
	}
	quietCheck() {
		!this.S || this.S.stage !== "alive" || this.busy || this.overlay || this.dozing || A(this.S, this.now()) || Date.now() - this.lastInteraction > 9e4 && (this.dozing = !0, this.renderer?.setPose("sleepy"), this.react("quiet_app"));
	}
	zzz() {
		if (!this.S || !A(this.S, this.now()) || this.reduced) return;
		let e = document.createElement("div");
		e.className = "zzz", e.textContent = "z";
		let t = this.ui.petwrap.getBoundingClientRect(), n = this.ui.screen.getBoundingClientRect();
		e.style.left = t.right - n.left - 20 + "px", e.style.top = t.top - n.top + 10 + "px", this.ui.fx.appendChild(e), this.later(2700, () => e.remove());
	}
	grafTick() {
		let e = this.ui.grafA, t = this.ui.grafB;
		if (!e || !t) return;
		let n = this.grafLayer ? t : e, r = this.grafLayer ? e : t, i = Zt[this.grafIdx % Zt.length];
		Object.assign(n.style, {
			left: i.l,
			top: i.t,
			width: i.w,
			aspectRatio: "1",
			transform: `rotate(${i.r}deg)`,
			backgroundImage: `url("${this.assetBase}graffiti/${Xt[this.grafIdx % Xt.length]}.png")`
		}), n.classList.add("on"), r.classList.remove("on"), this.grafIdx++, this.grafLayer = 1 - this.grafLayer;
	}
	makeFigure(e) {
		let t = document.createElement("div"), n = at(this.skin, {
			assetBase: this.assetBase,
			reducedMotion: this.reduced
		});
		return n.mount(t), n.setLook("idle"), e !== "idle" && n.setPose(e), {
			el: t,
			r: n
		};
	}
	figureStill() {
		if (this.skin === "rig") {
			let e = this.sr.querySelector(".petwrap svg");
			if (e) {
				let t = e.cloneNode(!0);
				return t.setAttribute("xmlns", "http://www.w3.org/2000/svg"), t.setAttribute("width", "512"), t.setAttribute("height", "512"), "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(t));
			}
		}
		return this.assetBase + "legacy/stills/expr_happy.webp";
	}
	build() {
		if (!this.S) return;
		this.overlay?.close(), this.overlay = null, this.renderer?.destroy(), this.renderer = null, this.ro?.disconnect();
		let e = this.t, t = this.mode, n = `background-image:url("data:image/svg+xml,${encodeURIComponent(bt).replace(/'/g, "%27")}")`, r = `<style>${xt}${Jt}</style><div class="sr" aria-live="polite" data-ui="live"></div>`;
		if (r += t === "full" ? `<div class="device ${this.reduced ? "reduced" : ""}" data-ui="device">
<div class="meander" style='${n}' aria-hidden="true"></div>
<header class="mast">
  <button type="button" class="chip l" data-ui="bond" data-act="archive"></button>
  <button type="button" class="chip r" data-ui="coins" data-act="archive"></button>
  <div class="brandline" role="heading" aria-level="2">${e.brand}</div>
  <div class="product">${e.product}</div>
  <div class="subline">${e.sub}</div>
</header>
<main class="screen" data-ui="screen">
  <div class="sky" data-ui="sky" aria-hidden="true"></div>
  <div class="graffiti" aria-hidden="true" data-ui="graffiti"><div class="graf" data-ui="grafA"></div><div class="graf" data-ui="grafB"></div></div>
  <div class="room" data-ui="room"></div>
  <button type="button" class="plate-btn" data-act="rooms" data-ui="platebtn"></button>
  <div class="petwrap" data-ui="petwrap" role="button" tabindex="0" aria-label="MASCOT"></div>
  <div class="props" data-ui="props"></div>
  <div class="fx" data-ui="fx" aria-hidden="true"></div>
  <div class="think off" data-ui="think"><div class="cloud"></div><div class="dots" aria-hidden="true"><i></i><i></i></div></div>
  <div class="night" data-ui="night" aria-hidden="true"></div>
  <button type="button" class="tool log" data-act="log" data-ui="logbtn">${e.act.log}</button>
  <button type="button" class="tool run" data-act="run" data-ui="runbtn">${e.act.run}</button>
  <button type="button" class="overlay hidden" data-ui="over"></button>
</main>
<section class="stats" aria-label="STATS">
${[
			"hunger",
			"mood",
			"hygiene",
			"energy",
			"health"
		].map((t) => `<div class="stat" data-stat="${t}"><span class="label">${e.stat[t]}</span><div class="bar" role="meter" aria-label="${e.stat[t]}" aria-valuemin="0" aria-valuemax="100"><div class="fill"></div></div></div>`).join("")}
</section>
<nav class="actions" aria-label="ACTIONS">
  <button type="button" class="act" data-act="feed">${e.act.feed}</button>
  <button type="button" class="act" data-act="play" data-ui="playbtn">${e.act.play}</button>
  <button type="button" class="act" data-act="clean">${e.act.clean}</button>
  <button type="button" class="act" data-act="lights" data-ui="lightsbtn">${e.act.lights}</button>
  <button type="button" class="act" data-act="meds" data-ui="medbtn">${e.act.meds}</button>
</nav>
<footer class="strip">
  <div class="march" aria-hidden="true"><div class="march-track" data-ui="march"></div></div>
  <div class="legal">
    <span>SENSEARCHIVES.COM</span><span class="dot">·</span>
    <button type="button" class="link" data-act="sound" data-ui="soundbtn"></button><span class="dot">·</span>
    <button type="button" class="link" data-act="archive">${e.act.archive}</button>
    ${this.cfg.account.id ? "" : `<span class="dot">·</span><button type="button" class="link" data-act="save">${e.save}</button>`}
  </div>
</footer>
<div class="meander flip" style='${n}' aria-hidden="true"></div>
<div class="modal hidden" data-ui="modal" role="dialog" aria-modal="true"><div class="box"><h2 data-ui="mtitle"></h2><div class="body" data-ui="mbody"></div><button type="button" class="act" data-act="close" style="width:100%">${e.close}</button></div></div>
</div>` : t === "mini" ? `<div class="mini"><div class="fig" data-ui="petwrap" aria-hidden="true"></div><div class="info"><span class="brandline">${e.brand}</span><div class="name">${e.product}</div><div class="mood" data-ui="mood"></div></div><button type="button" class="open" data-act="open">${e.mini.open}</button></div>` : "<div class=\"peek\" data-ui=\"petwrap\" role=\"img\" aria-label=\"MASCOT\"></div>", this.sr.innerHTML = r, this.ui = {}, this.sr.querySelectorAll("[data-ui]").forEach((e) => this.ui[e.dataset.ui] = e), this.renderer = at(this.skin, {
			assetBase: this.assetBase,
			reducedMotion: this.reduced
		}), this.renderer.mount(this.ui.petwrap), this.sr.addEventListener("rig-error", () => this.emit("mascot:error", { code: "rig_load" })), t === "full" && this.wireFull(), t === "mini" && this.sr.querySelector("[data-act=\"open\"]").addEventListener("click", () => this.emit("mascot:request-navigate", {
			to: "account",
			ref: "mascot"
		})), t !== "mini" && this.wirePointer(), this.applySound(), this.render(), t === "full" && this.grafTick(), typeof ResizeObserver < "u") {
			let e = 0;
			this.ro = new ResizeObserver(() => {
				let t = Math.round(this.getBoundingClientRect().height);
				t && t !== e && (e = t, this.emit("mascot:resize", { height: t }));
			}), this.ro.observe(this);
		}
	}
	wireFull() {
		let e = {
			feed: () => this.openFeed(),
			play: () => this.play(),
			clean: () => this.clean(),
			lights: () => this.lights(),
			meds: () => this.meds(),
			run: () => this.run(),
			log: () => this.openLog(),
			archive: () => this.openArchive(),
			save: () => this.openSave(),
			close: () => this.closeModal(),
			sound: () => this.toggleSound(),
			rooms: () => this.openRooms()
		};
		this.sr.querySelectorAll("[data-act]").forEach((t) => {
			let n = t.dataset.act;
			e[n] && t.addEventListener("click", (t) => {
				t.stopPropagation(), this.firstGesture(), e[n]();
			});
		}), this.ui.over.addEventListener("click", () => this.revive()), this.ui.modal.addEventListener("click", (e) => {
			e.target === this.ui.modal && this.closeModal();
		}), this.sr.addEventListener("keydown", (e) => {
			e.key === "Escape" && (this.closeModal(), this.overlay?.close());
		});
		let t = this.ui.march, n = this.skin === "legacy" ? this.assetBase + "legacy/stills/pose_walk.webp" : null;
		if (n) {
			let e = Array.from({ length: 24 }, () => `<img src="${n}" alt="" loading="lazy">`).join("");
			t.innerHTML = e + e;
		} else t.innerHTML = Array.from({ length: 48 }, () => `<span style="width:30px;height:30px;display:inline-block">${X}</span>`).join("");
		let r = "", i = _(7);
		for (let e = 0; e < 26; e++) r += `<circle cx="${(i() * 100).toFixed(1)}" cy="${(i() * 60).toFixed(1)}" r="${(.3 + i() * .7).toFixed(2)}" fill="#FFFFFF"/>`;
		this.ui.sky.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">${r}</svg>`;
		let a = this.ui.petwrap;
		a.addEventListener("click", () => {
			this.firstGesture(), this.poke();
		}), a.addEventListener("keydown", (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.poke());
		});
	}
	wirePointer() {
		let e = this.mode === "full" ? this.ui.screen : this.ui.petwrap;
		e && (e.addEventListener("pointermove", (e) => {
			let t = this.ui.petwrap.getBoundingClientRect(), n = (e.clientX - (t.left + t.width / 2)) / (t.width * .9), r = (e.clientY - (t.top + t.height * .4)) / (t.height * .9);
			this.renderer?.lookAt(n, r);
		}), e.addEventListener("pointerleave", () => this.renderer?.lookAt(null)));
	}
	firstGesture() {
		this.soundTouched || (this.soundTouched = !0, this.applySound());
	}
	soundWanted() {
		if (this.mode !== "full" || !this.S) return !1;
		let e = this.getAttribute("sound");
		return e === "off" || e !== "on" ? !1 : this.S.sound && this.soundTouched;
	}
	applySound() {
		this.sound.setEnabled(this.soundWanted()), this.ui.soundbtn && (this.ui.soundbtn.textContent = `${this.t.sound}: ${this.soundWanted() ? this.t.on : this.t.off}`);
	}
	toggleSound() {
		this.S && (this.getAttribute("sound") === "on" ? this.S.sound = !this.S.sound : (this.setAttribute("sound", "on"), this.S.sound = !0), this.persist(), this.applySound(), this.sound.play("wake"));
	}
	render() {
		let e = this.S;
		if (!e || !this.renderer) return;
		let t = this.now(), n = A(e, t), r = me(e, t);
		!this.busy && !this.dozing && this.renderer.setLook(r);
		let i = R(e, t);
		if (this.sound.setMood(i === "great" ? "great" : i === "asleep" ? "asleep" : i === "low" || i === "critical" ? "low" : "ok", new Date(t).getHours()), this.mode === "mini") {
			let t = this.rewards()?.seal;
			this.ui.mood.textContent = `${this.t.bond} ${e.bond} · ${this.t.mini.mood[i]}${t ? " · " + t.numeral : ""}`;
			return;
		}
		if (this.mode !== "full") return;
		this.sr.querySelectorAll(".stat").forEach((t) => {
			let n = t.dataset.stat, r = Math.round(e.stats[n]);
			t.querySelector(".fill").style.width = r + "%", t.querySelector(".bar").setAttribute("aria-valuenow", String(r)), t.classList.toggle("low", r < 25);
		}), this.ui.bond.textContent = `${this.t.bond} ${e.bond}`, this.drawRoom(), this.ui.coins.textContent = `✦ ${e.coins}`;
		let a = this.ui.over;
		e.stage === "gone" || e.stage === "dead" ? (a.classList.remove("hidden"), a.innerHTML = e.stage === "gone" ? `<b>${this.t.gone}</b><span>${this.t.goneSub}</span><span class="tap">${this.t.comeBack}</span>` : `<b>${this.t.dead}</b><span>${this.t.deadSub}</span><span class="tap">${this.t.startOver}</span>`) : a.classList.add("hidden"), this.ui.runbtn.classList.toggle("hidden", e.stage !== "alive" || n || this.cfg.features.quest === "off"), this.ui.logbtn.classList.toggle("hidden", e.stage !== "alive"), this.ui.playbtn.classList.toggle("hidden", !this.cfg.features.minigames), this.ui.night.classList.toggle("on", n), this.ui.sky.classList.toggle("on", n || k(t)), this.ui.medbtn.disabled = !e.sick, this.ui.lightsbtn.classList.toggle("on", n), this.ui.lightsbtn.setAttribute("aria-pressed", String(n));
		let o = this.ui.props;
		o.innerHTML = "", e.scraps.forEach((e, t) => {
			let n = document.createElement("button");
			n.type = "button", n.className = "scrap", n.style.left = e.x + "%", n.style.bottom = e.y + "%", n.innerHTML = kt, n.setAttribute("aria-label", `SCRAP ${t + 1}`), n.addEventListener("click", (e) => {
				e.stopPropagation(), this.sweep(t);
			}), o.appendChild(n);
		});
	}
	sendState(e) {
		if (!this.S) return;
		let t = this.now(), n = {
			stage: this.S.stage,
			mood: R(this.S, t),
			needs: he(this.S),
			bond: this.S.bond
		}, r = JSON.stringify(n);
		if (!e && r === this.lastStateSig) return;
		let i = Date.now() - this.lastStateSent;
		!e && i < 3e4 ? this.pendingState ||= setTimeout(() => {
			this.pendingState = null, this.sendState(!1);
		}, pt - i) : (this.lastStateSig = r, this.lastStateSent = Date.now(), this.emit("mascot:state", n));
	}
	emit(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	async loadRewards() {
		if (this.ladder) return;
		let e = (e) => fetch(this.assetBase + "rewards/" + e).then((e) => e.ok ? e.json() : null).catch(() => null), [t, n, r, i] = await Promise.all([
			e("ladder.json"),
			e("rooms.json"),
			e("pieces.json"),
			e("pubkey.json")
		]);
		this.ladder = t, this.roomsFile = n, this.piecesFile = r, this.pubKey = i?.jwk || null;
	}
	acctHash() {
		let e = this.cfg.account.id;
		return e ? "a" + v(e).toString(36) : null;
	}
	rewards() {
		return !this.S || !this.ladder ? null : b(this.S.card, this.ladder, this.cfg.levels);
	}
	cardDo(e, t = !1) {
		if (!this.S || !this.ladder) return;
		let n = ee(this.S.card, e, this.ladder);
		this.S.card = n.card, this.roomKey = "", t || this.handleCard(n.events), this.persist(), this.started && this.ui.screen && this.render();
	}
	async syncEntitlements(e, t = !1) {
		e && typeof e == "object" && (await Bt(e, this.pubKey) === "bad" ? this.emit("mascot:error", { code: "entitlements_sig" }) : this.cfg.account.id && (this.cardDo({
			type: "card.sync",
			entitlements: e,
			account: this.acctHash()
		}, t), t || this.later(400, () => this.maybeCeremony())));
	}
	handleCard(e) {
		for (let t of e) t.type === "opening_stamp" && (this.sound.play("jingle"), this.react("opening_stamp")), t.type === "card_lower" && this.react("card_lower"), (t.type === "room_new" || t.type === "piece_new") && this.later(300, () => this.maybeCeremony());
	}
	maybeCeremony() {
		let e = this.S;
		if (!e || this.mode !== "full" || this.cere || this.ceremonyShown || !this.ladder || !this.ui.device || this.overlay || !this.ui.modal?.classList.contains("hidden")) return;
		let t = e.card.pending[0];
		if (!t) return;
		let n = this.t, r = this.rewards();
		this.ceremonyShown = !0;
		let i = (e) => () => {
			this.cere = null, this.cardDo({
				type: "card.reveal.done",
				id: e
			}, !0), this.build(), e.startsWith("room:") ? this.react("room_new", { busyMs: 2400 }) : (this.actPose("cheer", 1800), this.react("piece_new"));
		};
		if (t.startsWith("room:")) {
			let a = t.slice(5), o = r.rooms.filter((t) => !e.card.seen.includes("room:" + t) && t !== "street"), s = o.map((e) => n.card.roomName[e] || e), c = this.ladder.tiers.find((e) => e.room === a);
			s.push(...[...new Set(this.ladder.tiers.filter((e) => o.includes(e.room)).flatMap((e) => e.abilities))].map((e) => n.card.ability[e] || e)), this.sound.play("jingle"), this.cere = Kt(this.ui.device, {
				seal: r.seal || c?.seal || null,
				levelName: e.card.levelName,
				roomId: a,
				roomName: n.card.roomName[a] || a,
				list: [...new Set(s)],
				figure: this.figureStill(),
				reduced: this.reduced,
				t: n,
				onDone: i(t)
			}), this.ui.live && (this.ui.live.textContent = `${n.card.newRoom}: ${n.card.roomName[a] || a}`);
		} else {
			let r = t.split(":")[1], i = e.card.pending.filter((e) => e.startsWith(`piece:${r}:`)), a = e.card.pieces.filter((e) => i.includes(C(e))), o = a.slice(0, 3).map((e) => Gt(e, x(e, this.piecesFile), this.assetBase, n));
			this.cere = qt(this.ui.device, {
				plates: o,
				more: Math.max(0, a.length - 3),
				reduced: this.reduced,
				t: n,
				onDone: () => {
					this.cere = null;
					for (let e of i) this.cardDo({
						type: "card.reveal.done",
						id: e
					}, !0);
					this.build(), this.actPose("cheer", 1800), this.react("piece_new");
				}
			}), this.ui.live && (this.ui.live.textContent = n.card.archived);
		}
	}
	wallArt = (e) => {
		if (e.startsWith("sticker:")) {
			let t = Qt[e.slice(8)];
			return t ? { img: `${this.assetBase}graffiti/${t}.png` } : { text: e.slice(8).toUpperCase() };
		}
		if (e.startsWith("unlock:")) {
			let t = this.unlockRules?.items.find((t) => t.id === e.slice(7));
			return t?.art ? { img: `${this.assetBase}graffiti/${t.art}.png` } : null;
		}
		if (e.startsWith("piece:")) {
			let t = this.S?.card.pieces.find((t) => C(t) === e);
			if (!t) return null;
			let n = x(t, this.piecesFile);
			return n.motif ? { img: `${this.assetBase}graffiti/${n.motif}.png` } : { text: (t.number || t.title || t.key).toUpperCase().slice(0, 8) };
		}
		return null;
	};
	drawRoom() {
		let e = this.S, t = this.rewards(), n = this.ui.room, r = this.ui.platebtn;
		if (!e || !t || !n || !this.roomsFile) {
			r && r.classList.add("hidden");
			return;
		}
		let i = this.roomsFile.rooms.find((e) => e.id === t.room), a = this.now(), o = A(e, a) || k(a), s = `door:${new Date(a).toDateString()}`, c = t.room === "vault" && t.abilities.has("vault-door") && !e.card.seen.includes(s), l = i?.drawers ? i.drawers.cols * i.drawers.rows : 0, u = t.abilities.has("patrol") && t.room === "stacks" ? S(a, l) : null, d = n.classList.contains("curate"), f = JSON.stringify([
			t.room,
			o,
			u,
			c,
			e.card.wall,
			t.wallSlots,
			d,
			this.curateSel,
			this.langCode,
			e.card.pieces.length
		]), p = this.t.card.roomName[t.room] || t.room;
		r.textContent = t.seal ? `${p} · ${t.seal.numeral}` : p, r.setAttribute("aria-label", `${this.t.card.rooms}: ${r.textContent}`), r.classList.toggle("hidden", e.stage !== "alive" && e.stage !== "egg"), this.ui.graffiti?.classList.toggle("hidden", t.room !== "street"), f !== this.roomKey && i && (this.roomKey = f, n.dataset.room = t.room, n.innerHTML = Wt(i, this.roomsFile, {
			night: o,
			nightLamp: t.abilities.has("night-lamp"),
			patrol: u,
			spin: c,
			label: p,
			wall: e.card.wall,
			wallSlots: t.wallSlots,
			curate: d,
			selected: this.curateSel,
			art: this.wallArt
		}), c && (e.card.seen = e.card.seen.filter((e) => !e.startsWith("door:")).concat(s), this.persist()));
	}
	openRooms() {
		let e = this.S, t = this.rewards();
		if (!e || !t) return;
		let n = this.t, r = document.createElement("div");
		r.innerHTML = `<ul class="rlist">${[...t.rooms.map((e, r) => {
			let i = this.ladder.tiers.find((t) => t.room === e);
			return `<li><button type="button" data-room="${e}" aria-current="${e === t.room}"><span>${i ? i.seal.numeral + " " : ""}${n.card.roomName[e] || e}</span><small>${r === 0 ? "" : t.ladder.find((t) => t.tier.room === e)?.name || ""}</small></button></li>`;
		}), ...t.locked.map((e) => `<li><div class="lk"><span>${this.ladder.tiers.find((t) => t.room === e.room).seal.numeral} ${n.card.roomName[e.room] || e.room}</span><small>${e.invitationOnly ? n.card.byInvitation : `${n.card.locked}${e.name ? " · " + e.name : ""}`}</small></div></li>`)].join("")}</ul><div class="row" style="margin-top:10px"><button type="button" class="act" data-x="card">${n.card.theCard}</button><button type="button" class="act" data-x="curate">${n.card.curate}</button></div>`, r.querySelectorAll("[data-room]").forEach((e) => e.addEventListener("click", () => {
			this.cardDo({
				type: "card.room.select",
				room: e.dataset.room
			}, !0), this.closeModal();
		})), r.querySelector("[data-x=\"card\"]").addEventListener("click", () => this.openCard()), r.querySelector("[data-x=\"curate\"]").addEventListener("click", () => this.openCurate()), this.openModal(n.card.rooms, r);
	}
	openCard() {
		let e = this.S, t = this.rewards();
		if (!e || !t) return;
		let n = this.t, r = document.createElement("div");
		r.className = "cardview";
		let i = !e.card.account, a = t.ladder.map((e) => `<tr class="${e.open ? "open" : "shut"}"><td>${e.tier.seal.numeral}</td><td>${e.name || ""}${e.tier.invitationOnly ? `<br><small>${n.card.byInvitation}</small>` : ""}</td><td>${n.card.roomName[e.tier.room]}<br><small>${e.tier.abilities.map((e) => n.card.ability[e] || e).join(" · ")}</small></td></tr>`).join(""), o = !i && e.card.peakIndex > e.card.levelIndex ? `<div class="note">${n.card.roomsKept(e.card.levelName)}</div>` : "";
		r.innerHTML = `${t.seal ? Ut(t.seal, 88) : ""}<div class="lv">${i ? n.card.guest : e.card.levelName}</div>${o}
<table class="ladder"><tr><th>${n.card.level}</th><th></th><th>${n.card.gives}</th></tr>${a}</table>
<div class="note">${n.card.careNever}</div>${i ? "" : `<button type="button" class="act" data-x="see" style="width:100%;margin-top:10px">${n.card.seeCard}</button>`}`, r.querySelector("[data-x=\"see\"]")?.addEventListener("click", () => this.emit("mascot:request-navigate", {
			to: "account",
			ref: "card"
		})), this.openModal(n.card.theCard, r);
	}
	openCurate() {
		let e = this.S, t = this.rewards();
		if (!e || !t) return;
		let n = this.t, r = [
			...e.stickers.map((e) => ({
				id: "sticker:" + e,
				label: n.stickers[e] || e
			})),
			...e.unlocks.filter((e) => this.unlockRules?.items.some((t) => t.id === e && t.art)).map((e) => ({
				id: "unlock:" + e,
				label: this.unlockRules.items.find((t) => t.id === e).label[this.langCode]
			})),
			...e.card.pieces.map((e) => ({
				id: C(e),
				label: (e.title || e.key).toUpperCase()
			}))
		], i = document.createElement("div"), a = (e) => {
			let t = e ? this.wallArt(e) : null;
			return t?.img ? `<img src="${t.img}" alt="">` : t?.text || n.card.empty;
		}, o = () => {
			i.innerHTML = `<p>${n.card.pickSlot}</p><div class="slots">${Array.from({ length: t.wallSlots }, (t, n) => `<button type="button" data-slot="${n}" aria-pressed="${this.curateSel === n}" aria-label="${n + 1}">${a(e.card.wall[n] || null)}</button>`).join("")}</div>
<div class="picker"><button type="button" data-item="">${n.card.empty}</button>${r.map((e) => `<button type="button" data-item="${e.id}" aria-label="${e.label}">${a(e.id) === n.card.empty ? e.label : a(e.id)}</button>`).join("")}</div>`, i.querySelectorAll("[data-slot]").forEach((e) => e.addEventListener("click", () => {
				this.curateSel = +e.dataset.slot, o(), i.querySelector(`[data-slot="${this.curateSel}"]`)?.focus();
			})), i.querySelectorAll("[data-item]").forEach((e) => e.addEventListener("click", () => {
				this.curateSel != null && (this.cardDo({
					type: "card.wall.set",
					slot: this.curateSel,
					item: e.dataset.item || null
				}, !0), o());
			}));
		};
		this.curateSel ??= 0, o(), this.openModal(n.card.curate, i);
	}
	openModal(e, t) {
		this.ui.mtitle.textContent = e, this.ui.mbody.innerHTML = "", this.ui.mbody.appendChild(t), this.ui.modal.classList.remove("hidden"), this.ui.modal.querySelector("button, textarea")?.focus();
	}
	closeModal() {
		this.ui.modal?.classList.add("hidden");
	}
	openFeed() {
		if (this.gate()) return;
		if (this.S.stage !== "alive" || A(this.S, this.now())) {
			this.refusal(L(this.S, {
				type: "feed",
				food: "cookie"
			}, this.now(), this.rng).events);
			return;
		}
		let e = document.createElement("div");
		e.className = "grid3", [
			"cookie",
			"ramen",
			"snack"
		].forEach((t) => {
			let n = document.createElement("button");
			n.type = "button", n.className = "food", n.dataset.food = t;
			let [r, i] = this.t.foods[t];
			n.innerHTML = `${r}<small>${i}</small>`, n.addEventListener("click", () => {
				this.closeModal(), this.feed(t);
			}), e.appendChild(n);
		}), this.openModal(this.t.feedTitle, e);
	}
	openArchive(e = "stickers") {
		if (!this.S) return;
		let t = this.S, n = this.t, r = this.rewards(), i = document.createElement("div"), a = /* @__PURE__ */ new Set();
		for (let e of t.card.pieces) {
			let t = x(e, this.piecesFile);
			t.pressed && t.stickers.forEach((e) => a.add(e));
		}
		let o = (e, t, r, i = !1) => `<div class="sticker${e ? " owned" : ""}" style="position:relative">${e && r ? `<img src="${this.assetBase}graffiti/${r}.png" alt="">` : ""}<span>${t}</span>${i ? `<i class="pressed">${n.card.pressed}</i>` : ""}</div>`, s = `<div class="tabs" role="tablist">${[
			"stickers",
			"pieces",
			"stamps"
		].map((t) => `<button type="button" role="tab" data-tab="${t}" aria-selected="${t === e}">${n.card.tabs[t]}</button>`).join("")}</div>`;
		if (e === "stickers") {
			s += `<div class="stickers">${h.map((e) => o(t.stickers.includes(e.id), t.stickers.includes(e.id) ? n.stickers[e.id] : n.bondN(e.bond), Qt[e.id], a.has(e.id))).join("")}</div>`;
			let e = this.unlockRules?.items || [];
			e.length && (s += `<div class="sec">${n.fromShop}</div><div class="stickers">${e.map((e) => o(t.unlocks.includes(e.id), t.unlocks.includes(e.id) ? e.label[this.langCode] : n.locked, e.art)).join("")}</div>`);
		} else if (e === "pieces") {
			if (!r?.abilities.has("drawers")) s += `<p>${n.card.noDrawers}</p>`;
			else {
				let e = this.roomsFile?.rooms.find((e) => e.id === r.room), i = Math.max(t.card.pieces.length, e?.drawers ? e.drawers.cols * e.drawers.rows : 6, 6);
				s += `<div class="drawers">${Array.from({ length: i }, (e, r) => {
					let i = t.card.pieces[r];
					return i ? `<button type="button" data-piece="${r}" aria-label="${(i.title || i.key).toUpperCase()}"><i></i>${i.number ? i.number.toUpperCase() : String(r + 1).padStart(3, "0")}</button>` : `<button type="button" class="empty" disabled aria-label="${n.card.empty}"><i></i></button>`;
				}).join("")}</div>`, t.card.pieces.length || (s += `<p style="margin-top:8px">${n.card.noPieces}</p>`), s += "<div data-ui2=\"platebox\" style=\"margin-top:10px\"></div>";
			}
		} else s += t.card.openings.length ? `<div class="stamps">${t.card.openings.map((e) => `<span>${n.card.opening} · ${Ht(e.at)}</span>`).join("")}</div>` : `<p>${n.card.noStamps}</p>`;
		i.innerHTML = s, i.querySelectorAll("[data-tab]").forEach((e) => e.addEventListener("click", () => this.openArchive(e.dataset.tab))), i.querySelectorAll("[data-piece]").forEach((e) => e.addEventListener("click", () => {
			let r = t.card.pieces[+e.dataset.piece];
			i.querySelector("[data-ui2=\"platebox\"]").innerHTML = Gt(r, x(r, this.piecesFile), this.assetBase, n, !0);
		})), this.openModal(n.archiveTitle, i), i.querySelector(`[data-tab="${e}"]`)?.focus();
	}
	openSave() {
		if (!this.S) return;
		let e = this.t, t = document.createElement("div");
		t.innerHTML = `<p>${e.saveHelp}</p><textarea aria-label="${e.save}" spellcheck="false"></textarea><div class="row"><button type="button" class="act" data-x="copy">${e.copy}</button><button type="button" class="act" data-x="load">${e.load}</button></div>`;
		let n = t.querySelector("textarea");
		n.value = ae(this.S), t.querySelector("[data-x=\"copy\"]").addEventListener("click", () => {
			n.select(), navigator.clipboard?.writeText(n.value).catch(() => {});
		}), t.querySelector("[data-x=\"load\"]").addEventListener("click", () => {
			let t = oe(n.value, this.now());
			t ? (t.card = this.S.card, this.S = M(t, this.now(), this.rng).state, this.persist(), this.closeModal(), this.render(), this.sound.play("jingle"), this.say(e.welcome, ["heart"])) : (this.sound.play("sad"), n.value = e.invalid);
		}), this.openModal(e.save, t);
	}
	async openLog() {
		if (!this.S || this.overlay) return;
		let t = this.t, n = document.createElement("div");
		n.innerHTML = `<img class="logimg" alt="${t.log.title}"><div class="row"><button type="button" class="act" data-x="save">${t.log.save}</button><button type="button" class="act" data-x="share">${t.log.share}</button></div>`, this.openModal(t.log.title, n);
		let r = await this.brain.moment("log", Ie(this.S, this.now(), this.langCode, { n: this.S.mem.counts.fed }), Le(this.S, this.now(), 0, this.lastHost)), i = new Date(this.now()), a = (await It({
			brand: t.brand,
			title: t.log.title,
			date: `${String(i.getDate()).padStart(2, "0")}.${String(i.getMonth() + 1).padStart(2, "0")}.${i.getFullYear()}`,
			dayLabel: `${t.log.day} ${Math.floor((this.now() - this.S.born) / (24 * e)) + 1}`,
			bond: `${t.bond} ${this.S.bond}`,
			line: r.bubble?.text || "…",
			figure: this.figureStill(),
			seal: this.rewards()?.seal || null,
			layout: this.rewards()?.abilities.has("log-inverted") ? "inverted" : this.rewards()?.abilities.has("log-edition") ? "edition" : "standard"
		})).toDataURL("image/png");
		n.querySelector("img").src = a;
		let o = `sense-archives-log-${i.toISOString().slice(0, 10)}.png`;
		n.querySelector("[data-x=\"save\"]").addEventListener("click", () => {
			let e = document.createElement("a");
			e.href = a, e.download = o, e.click();
		}), n.querySelector("[data-x=\"share\"]").addEventListener("click", async () => {
			try {
				let e = await (await fetch(a)).blob(), n = new File([e], o, { type: "image/png" });
				if (navigator.canShare?.({ files: [n] })) await navigator.share({
					files: [n],
					title: t.log.title
				});
				else {
					let e = document.createElement("a");
					e.href = a, e.download = o, e.click();
				}
			} catch {}
		});
	}
};
function rn(e = "sa-mascot") {
	typeof customElements < "u" && !customElements.get(e) && customElements.define(e, nn);
}
export { _t as a, ot as c, dt as d, ct as f, q as i, lt as l, ft as m, Yt as n, vt as o, pt as p, rn as r, st as s, nn as t, ut as u };
