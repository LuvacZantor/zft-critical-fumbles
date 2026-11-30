// Presentation only. Do not alter Actor effects, token icons, or status definitions.
const MODULE_ID = "zft-critical-fumbles";
const LOG = "[ZFT] Reminder status panel";
let registered = false;

function hudActor(app) {
  return app?.document?.actor ?? app?.object?.actor ?? app?.actor ?? null;
}

function hudRoot(html) {
  return html?.querySelectorAll ? html : html?.[0]?.querySelectorAll ? html[0] : null;
}

function reminderIndex(actor) {
  const effects = actor?.effects;
  const values = effects?.values ? Array.from(effects.values()) : Array.from(effects ?? []);
  const reminders = values.filter(e => e?.flags?.[MODULE_ID]?.reminderEffect === true);
  return {
    uuids: new Set(reminders.map(e => e.uuid).filter(Boolean)),
    ids: new Set(reminders.map(e => e.id ?? e._id).filter(Boolean))
  };
}

/** Filter the actual rendered token status grid, including CPR temporary-effect entries.
 *  CPR emits data-effect-uuid, and Monk's Little Details can wrap the image in
 *  an effect-container with its text label. Match document identity, never names.
 */
export function excludeReminderStatusRows(root, actor, registeredStatusIds = new Set()) {
  if (!root?.querySelectorAll || !actor) return 0;
  const { uuids, ids } = reminderIndex(actor);
  if (!uuids.size && !ids.size) return 0;
  let removed = 0;
  const selector = "[data-effect-uuid], [data-effect-id], [data-status-id]";
  for (const panel of root.querySelectorAll(".status-effects")) {
    const controls = Array.from(panel.querySelectorAll(selector));
    const matched = new Set(controls.filter(node => {
      const uuid = node.dataset?.effectUuid;
      // An explicit UUID takes precedence over any other attribute.
      if (uuid) return uuids.has(uuid);
      const id = node.dataset?.effectId;
      if (id) return ids.has(id) || uuids.has(id);
      const status = node.dataset?.statusId;
      // Preserve system-defined statuses even if an identifier coincides.
      return Boolean(status && !registeredStatusIds.has(status) &&
        (ids.has(status) || uuids.has(status)));
    }));
    for (const control of matched) {
      if (!panel.contains(control)) continue;
      // Remove the whole grid cell (including a long label), but never a
      // container shared with any other status control or unrelated content.
      let row = control;
      while (row.parentElement && row.parentElement !== panel) {
        const parent = row.parentElement;
        const nested = Array.from(parent.querySelectorAll(selector));
        if (nested.some(node => !matched.has(node))) break;
        // Only ascend known effect wrappers or a wrapper directly in the grid.
        if (!parent.matches(".effect-container, .effect-control, button, label") && parent.parentElement !== panel) break;
        // An unidentified effect-control in the same group must also survive.
        const otherControls = Array.from(parent.querySelectorAll(".effect-control"));
        if (otherControls.some(node => !node.contains(control) && !matched.has(node))) break;
        row = parent;
      }
      row.remove();
      removed++;
    }
  }
  return removed;
}

/** Run after synchronous renderTokenHUD listeners, regardless of their order.
 *  This is a microtask boundary, not a guessed timeout or a persistent observer.
 *  In CPR 1.3.138 the append and Monk's Little Details 13.03's wrapping are synchronous.
 */
export function registerReminderStatusPanel({ hooks = globalThis.Hooks, config = globalThis.CONFIG, logger = console } = {}) {
  if (registered || !hooks?.on) return false;
  registered = true;
  hooks.on("renderTokenHUD", (app, html) => {
    const root = hudRoot(html);
    const actor = hudActor(app);
    if (!root || !actor) return;
    queueMicrotask(() => {
      try {
        if (hudActor(app) !== actor) return; // The HUD was rebound to another Actor.
        const statusIds = new Set((config?.statusEffects ?? []).map(effect => effect.id).filter(Boolean));
        const count = excludeReminderStatusRows(root, actor, statusIds);
        if (count) logger.debug?.(`${LOG} | Excluded ${count} reminder row(s)`);
      } catch (error) {
        logger.warn?.(`${LOG} | Could not filter rendered status panel`, error);
      }
    });
  });
  return true;
}
