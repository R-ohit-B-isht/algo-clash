window.DSA = window.DSA || {};
/* Topic library. T(group, id, title, cost, body). Body is mini-markdown; ```py blocks are runnable. */
window.DSA.TOPICS = [];
window.DSA.TOPIC_GROUPS = [];
function T(group, id, title, cost, body) {
  if (!window.DSA.TOPIC_GROUPS.includes(group)) window.DSA.TOPIC_GROUPS.push(group);
  window.DSA.TOPICS.push({ group, id, title, cost, body });
}
