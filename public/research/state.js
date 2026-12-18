(() => {
  "use strict";
  function create({ fields, defaults }) {
    const keys = Object.keys(fields);
    function normalize(url) {
      const current = new URL(url || location.href, location.href);
      const state = {};
      let invalid = false;
      for (const key of keys) {
        const values = current.searchParams.getAll(key);
        const value = values[0];
        if (values.length > 1 || (value !== undefined && !fields[key].includes(value)))
          invalid = true;
        state[key] =
          values.length === 1 && fields[key].includes(value)
            ? value
            : defaults[key];
      }
      return { state, invalid };
    }
    function build(state, clean = false) {
      const url = clean
        ? new URL(location.pathname, location.origin)
        : new URL(location.href);
      for (const key of keys) {
        const value = String(state[key]);
        url.searchParams.set(
          key,
          fields[key].includes(value) ? value : defaults[key],
        );
      }
      return url;
    }
    function write(state, replace = false) {
      const url = build(state);
      const next = url.pathname + url.search + url.hash;
      if (next === location.pathname + location.search + location.hash)
        return false;
      history[replace ? "replaceState" : "pushState"](history.state, "", next);
      return true;
    }
    function listen(callback) {
      const restore = () => {
        const result = normalize();
        if (result.invalid) write(result.state, true);
        callback(result);
      };
      addEventListener("popstate", restore);
      return () => removeEventListener("popstate", restore);
    }
    return Object.freeze({
      read: () => normalize(),
      write,
      shareURL: (state) => build(state, true).href,
      listen,
    });
  }
  window.tlQueryState = Object.freeze({ create });
})();
