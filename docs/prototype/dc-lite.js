/* dc-lite: renders an exported Claude Design board offline.
   Supports what the Red Dragon boards use: {{path}} holes, <sc-for>/<sc-if> (exported as <template data-sc>),
   onClick/onChange handlers, and a DCLogic class with state/setState/renderVals. */
(() => {
  let inst, root, pending = false;

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { this.state = { ...this.state, ...(typeof p === "function" ? p(this.state) : p) }; schedule(); }
    forceUpdate() { schedule(); }
  }

  const schedule = () => { if (pending) return; pending = true; queueMicrotask(() => { pending = false; render(); }); };

  const get = (scope, path) => {
    path = path.trim();
    if (path === "true") return true;
    if (path === "false") return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), scope);
  };
  const WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  const interp = (s, scope) => s.replace(/\{\{([^}]+)\}\}/g, (_, p) => { const v = get(scope, p); return v == null ? "" : String(v); });
  const val = (s, scope) => { const m = s && s.match(WHOLE); return m ? get(scope, m[1]) : s; };

  function build(src, scope, out) {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(interp(n.data, scope))); continue; }
      if (n.nodeType !== 1) continue;
      if (n.localName === "template" && n.dataset.sc) {
        if (n.dataset.sc === "if") { if (val(n.getAttribute("value"), scope)) build(n.content, scope, out); }
        else {
          const as = n.getAttribute("as");
          (val(n.getAttribute("list"), scope) || []).forEach((item, i) => build(n.content, { ...scope, [as]: item, $index: i }, out));
        }
        continue;
      }
      const el = n.cloneNode(false);
      for (const a of [...el.attributes]) {
        if (a.name.startsWith("hint-")) { el.removeAttribute(a.name); continue; }
        if (a.name.startsWith("on")) { // React-style handler: onClick, onChange (= input event)
          el.removeAttribute(a.name);
          (el._on ||= {})[a.name.slice(2)] = val(a.value, scope);
          continue;
        }
        const m = a.value.match(WHOLE);
        if (!m) { if (a.value.includes("{{")) el.setAttribute(a.name, interp(a.value, scope)); continue; }
        const v = get(scope, m[1]);
        const keep = a.name.startsWith("aria-") || a.name.startsWith("data-");
        if (v == null || (v === false && !keep)) el.removeAttribute(a.name);
        else el.setAttribute(a.name, v === true && !keep ? "" : String(v));
        if (a.name === "value") el._value = v == null ? "" : String(v);
      }
      build(n.localName === "template" ? n.content : n, scope, el);
      out.appendChild(el);
    }
  }

  // Patch the live DOM to match the new render, so inputs keep focus and running animations don't restart.
  function morph(a, b) {
    const ac = [...a.childNodes], bc = [...b.childNodes];
    bc.forEach((bn, i) => {
      const an = ac[i];
      if (!an) return a.appendChild(bn);
      if (an.nodeType !== bn.nodeType || an.nodeName !== bn.nodeName) return a.replaceChild(bn, an);
      if (an.nodeType === 3) { if (an.data !== bn.data) an.data = bn.data; return; }
      if (an.nodeType !== 1) return;
      for (const at of [...an.attributes]) if (!bn.hasAttribute(at.name)) an.removeAttribute(at.name);
      for (const at of bn.attributes) if (an.getAttribute(at.name) !== at.value) an.setAttribute(at.name, at.value);
      an._on = bn._on;
      if (bn._value !== undefined && an.value !== bn._value) an.value = bn._value;
      morph(an, bn);
    });
    for (let i = ac.length - 1; i >= bc.length; i--) a.removeChild(ac[i]);
  }

  function render() {
    const frag = document.createElement("div");
    build(document.getElementById("dc").content, { ...inst.props, ...inst.renderVals() }, frag);
    morph(root, frag);
  }

  addEventListener("DOMContentLoaded", () => {
    root = document.getElementById("dc-root");
    const tag = document.querySelector('script[type="text/x-dc"]');
    const meta = JSON.parse(tag.dataset.props || "{}");
    const props = {};
    for (const [k, d] of Object.entries(meta)) if (k !== "$preview" && d && "default" in d) props[k] = d.default;
    const Component = new Function("DCLogic", tag.textContent + "\nreturn Component;")(DCLogic);
    inst = new Component(props);
    inst.state ||= {};
    for (const [type, key] of [["click", "click"], ["input", "change"]]) {
      root.addEventListener(type, (e) => {
        for (let n = e.target; n && n !== root; n = n.parentNode) {
          const h = n._on && n._on[key];
          if (typeof h === "function") return h(e);
        }
      });
    }
    render();
    inst.componentDidMount?.();
  });
})();
