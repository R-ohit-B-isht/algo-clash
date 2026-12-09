/* Runs Python (Pyodide) off the main thread: tests, plain runs and step traces. */
importScripts("../vendor/pyodide/pyodide.js", "py-setup.js");
const ready = pySetup("../");
ready.then(() => postMessage({ type: "ready" }), (e) => postMessage({ type: "fail", error: String(e && e.message || e) }));
onmessage = async (ev) => {
  const { id, type, src, spec } = ev.data;
  try { postMessage({ id, ok: true, data: await pyCall(await ready, type, src, spec) }); }
  catch (e) { postMessage({ id, ok: false, error: String(e && e.message || e) }); }
};
