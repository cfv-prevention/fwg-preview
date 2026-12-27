/* dc-lite: renders the design-canvas page templates as a static site.
   Supports {{path}} holes, <sc-for list as>, <sc-if value>, onX="{{fn}}" events,
   value/checked bound to state. */
(function () {
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (o) {
    var s = typeof o === 'function' ? o(this.state, this.props) : o;
    Object.assign(this.state, s); schedule(this);
  };
  DCLogic.prototype.forceUpdate = function () { schedule(this); };
  window.DCLogic = DCLogic;

  var pending = null;
  function schedule(c) { if (pending) return; pending = requestAnimationFrame(function () { pending = null; render(c); }); }

  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // find the matching close tag for a block starting at index i
  function block(src, i, tag) {
    var re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g'), depth = 0, m;
    re.lastIndex = i;
    while ((m = re.exec(src))) {
      if (!m[1]) depth++; else { depth--; if (depth === 0) return { end: m.index, close: re.lastIndex }; }
    }
    throw new Error('unclosed ' + tag);
  }

  function expand(src, scope, ctx) {
    var out = '', i = 0, re = /<sc-(for|if)\b([^>]*)>/g, m;
    while ((m = re.exec(src))) {
      out += holes(src.slice(i, m.index), scope, ctx);
      var tag = 'sc-' + m[1], b = block(src, m.index, tag), inner = src.slice(re.lastIndex, b.end), attrs = m[2];
      if (m[1] === 'for') {
        var lm = /list="\{\{\s*([^}]+?)\s*\}\}"/.exec(attrs), am = /as="(\w+)"/.exec(attrs);
        var list = lm ? get(scope, lm[1]) : [], as = am ? am[1] : 'item';
        (list || []).forEach(function (it, k) {
          var s = Object.create(scope); s[as] = it; s.$index = k;
          out += expand(inner, s, ctx);
        });
      } else {
        var vm = /value="\{\{\s*([^}]+?)\s*\}\}"/.exec(attrs);
        if (vm && get(scope, vm[1])) out += expand(inner, scope, ctx);
      }
      i = b.close; re.lastIndex = b.close;
    }
    return out + holes(src.slice(i), scope, ctx);
  }

  function holes(s, scope, ctx) {
    // event attributes
    s = s.replace(/\son([A-Z]\w*)="\{\{\s*([^}]+?)\s*\}\}"/g, function (_, ev, p) {
      var f = get(scope, p); if (typeof f !== 'function') return '';
      ctx.fns.push(f); return ' data-dc-on="' + ev.toLowerCase() + ':' + (ctx.fns.length - 1) + '"';
    });
    // value / checked bound to state
    s = s.replace(/\s(value|checked|selected|disabled)="\{\{\s*([^}]+?)\s*\}\}"/g, function (_, a, p) {
      var v = get(scope, p); ctx.props.push([a, v]);
      return ' data-dc-prop="' + (ctx.props.length - 1) + '"';
    });
    return s.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (_, p) { var v = get(scope, p); return v == null ? '' : esc(v); });
  }

  function render(c) {
    var root = c._root, ae = document.activeElement, fid = ae && ae.id, sel = null;
    if (fid && 'selectionStart' in ae) { try { sel = [ae.selectionStart, ae.selectionEnd]; } catch (e) {} }
    var ctx = { fns: [], props: [] };
    var vals = c.renderVals ? c.renderVals() : {};
    root.innerHTML = expand(c._tpl, vals, ctx);
    root.querySelectorAll('[data-dc-prop]').forEach(function (el) {
      var pr = ctx.props[+el.getAttribute('data-dc-prop')];
      if (pr[0] === 'value') el.value = pr[1] == null ? '' : pr[1]; else el[pr[0]] = !!pr[1] && pr[1] !== 'false';
    });
    root.querySelectorAll('[data-dc-on]').forEach(function (el) {
      var a = el.getAttribute('data-dc-on').split(':'), f = ctx.fns[+a[1]], ev = a[0];
      if (ev === 'change' && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/checkbox|radio/.test(el.type)))) ev = 'input';
      el.addEventListener(ev, function (e) { f(e); });
    });
    if (fid) { var n = document.getElementById(fid); if (n && n !== document.activeElement) { n.focus(); if (sel && 'setSelectionRange' in n) { try { n.setSelectionRange(sel[0], sel[1]); } catch (e) {} } } }
    if (window.DCAfter) window.DCAfter(root);
  }

  window.DCRun = function (Comp, props) {
    var c = new Comp(props || {});
    c._tpl = document.getElementById('dc-tpl').textContent;
    c._root = document.getElementById('app');
    render(c);
    if (c.componentDidMount) c.componentDidMount();
  };
})();
