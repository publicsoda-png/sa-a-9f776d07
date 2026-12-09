import { a as e, c as t, d as n, f as r, i, l as a, m as o, n as s, o as c, p as l, r as u, s as d, t as f, u as p } from "./element-BpJyMtIR.js";
// src/host/bridge.ts
function m(e, t, n) {
	return {
		v: 1,
		ns: r,
		type: e,
		payload: t,
		...n ? { id: n } : {}
	};
}
function h(e, t = {}) {
	let r = t.win || window, i = r.ReactNativeWebView, a = t.targetOrigin || "*", s = (e) => {
		i ? i.postMessage(JSON.stringify(e)) : r.parent && r.parent !== r && r.parent.postMessage(e, a);
	};
	for (let t of n) e.addEventListener(t, (e) => s(m(t, e.detail)));
	let c = (n) => {
		let r = n.data;
		if (typeof r == "string") try {
			r = JSON.parse(r);
		} catch {
			return;
		}
		if (!o(r) || t.targetOrigin && t.targetOrigin !== "*" && n.origin !== t.targetOrigin) return;
		let i = e.trustedOrigins || [];
		i.length && n.origin && !i.includes(n.origin) || (r.type === "configure" ? e.configure(r.payload || {}) : p.includes(r.type) && e.host({
			type: r.type,
			payload: r.payload
		}));
	};
	return r.addEventListener("message", c), document.addEventListener("message", c), () => {
		r.removeEventListener("message", c), document.removeEventListener("message", c);
	};
}
var g = class extends EventTarget {
	frame;
	origin;
	onMsg = (e) => {
		if (e.source !== this.frame.contentWindow) return;
		let t = e.data;
		o(t) && this.dispatchEvent(new CustomEvent(t.type, { detail: t.payload }));
	};
	constructor(e, t = "*") {
		super(), this.frame = e, this.origin = t, window.addEventListener("message", this.onMsg);
	}
	configure(e) {
		this.post(m("configure", e));
	}
	host(e) {
		this.post(m(e.type, e.payload));
	}
	post(e) {
		this.frame.contentWindow?.postMessage(e, this.origin);
	}
	destroy() {
		window.removeEventListener("message", this.onMsg);
	}
};
// src/index.ts
u();
export { d as CONTRACT_MINOR, t as CONTRACT_VERSION, a as DEFAULT_CONFIG, p as HOST_EVENT_TYPES, i as LocalStorageAdapter, n as MASCOT_EVENTS, g as MascotFrame, e as MemoryStorage, r as NS, l as STATE_EVENT_MIN_MS, f as SaMascotElement, s as VERSION, h as attachInnerBridge, u as define, o as isBridgeMessage, c as mergeStates, m as msg };
