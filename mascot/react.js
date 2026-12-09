import { createElement as e, useEffect as t, useRef as n } from "react";
import { r } from "./element-BpJyMtIR.js";
// src/react/index.tsx
function i(i) {
	let a = n(null);
	return t(() => {
		r();
	}, []), t(() => {
		a.current && i.config && a.current.configure(i.config);
	}, [i.config]), t(() => {
		a.current && i.event && a.current.host(i.event);
	}, [i.event]), t(() => {
		let e = a.current;
		if (!e) return;
		let t = [
			["mascot:ready", i.onReady],
			["mascot:state", i.onState],
			["mascot:milestone", i.onMilestone],
			["mascot:request-navigate", i.onNavigate],
			["mascot:resize", i.onResize],
			["mascot:error", i.onError]
		].filter(([, e]) => e).map(([t, n]) => {
			let r = (e) => n(e.detail);
			return e.addEventListener(t, r), () => e.removeEventListener(t, r);
		});
		return () => t.forEach((e) => e());
	}, [
		i.onReady,
		i.onState,
		i.onMilestone,
		i.onNavigate,
		i.onResize,
		i.onError
	]), e("sa-mascot", {
		ref: a,
		mode: i.mode || "full",
		lang: i.lang || "en",
		sound: i.sound || "off",
		"asset-base": i.assetBase,
		skin: i.skin,
		class: i.className,
		style: i.style
	});
}
export { i as Mascot, i as default };
