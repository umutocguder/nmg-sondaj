/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin } from '../../_lib/adminUtils.js';
import {
  buildSiteConfigFromRows,
  ensureCmsSchema,
  normalizeBgVideo,
  normalizeHomepageVideos,
  normalizeLayoutConfig,
  normalizeTextOverrides
} from '../../_lib/cmsUtils.js';

/**
 * Returns the dynamic site layout, custom sections, and text overrides for the admin panel.
 */
export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  await ensureCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT key, value_json, updated_at FROM site_settings').all();
  const rows = Array.isArray(res?.results) ? res.results : [];
  return jsonResponse({ ok: true, ...buildSiteConfigFromRows(rows) }, 200);
}

/**
 * Updates site layout (section order, visibility, custom sections) and/or text overrides.
 */
export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  await ensureCmsSchema(env.DB);
  const now = new Date().toISOString();

  if (body?.action === 'reset_layout') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('layout').run();
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_layout_reset', {}));
    const res = await env.DB.prepare('SELECT key, value_json FROM site_settings').all();
    return jsonResponse({ ok: true, ...buildSiteConfigFromRows(res?.results || []) }, 200);
  }

  if (body?.action === 'reset_texts') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('texts').run();
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_texts_reset', {}));
    const res = await env.DB.prepare('SELECT key, value_json FROM site_settings').all();
    return jsonResponse({ ok: true, ...buildSiteConfigFromRows(res?.results || []) }, 200);
  }

  if (body?.action === 'reset_videos') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('videos').run();
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_videos_reset', {}));
    const res = await env.DB.prepare('SELECT key, value_json FROM site_settings').all();
    return jsonResponse({ ok: true, ...buildSiteConfigFromRows(res?.results || []) }, 200);
  }

  if (body?.action === 'reset_bg_video') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('bg_video').run();
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_bg_video_reset', {}));
    const res = await env.DB.prepare('SELECT key, value_json FROM site_settings').all();
    return jsonResponse({ ok: true, ...buildSiteConfigFromRows(res?.results || []) }, 200);
  }

  const upsertSetting = async (key, value) => {
    await env.DB.prepare(`
      INSERT INTO site_settings (key, value_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value_json = excluded.value_json,
        updated_at = excluded.updated_at
    `).bind(key, JSON.stringify(value), now).run();
  };

  if (body?.layout && typeof body.layout === 'object') {
    const cleanLayout = normalizeLayoutConfig(body.layout);
    await upsertSetting('layout', cleanLayout);
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_layout_update', {
        sectionCount: cleanLayout.sections.length,
        customCount: cleanLayout.customSections.length
      })
    );
  }

  if (body?.texts && typeof body.texts === 'object') {
    const cleanTexts = normalizeTextOverrides(body.texts);
    await upsertSetting('texts', cleanTexts);
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_texts_update', {
        overrideCount: Object.keys(cleanTexts).length
      })
    );
  }

  if (Array.isArray(body?.videos)) {
    const cleanVideos = normalizeHomepageVideos(body.videos);
    await upsertSetting('videos', cleanVideos);
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_videos_update', {
        videoCount: cleanVideos.length
      })
    );
  }

  if (body?.bgVideo && typeof body.bgVideo === 'object') {
    const cleanBg = normalizeBgVideo(body.bgVideo);
    await upsertSetting('bg_video', cleanBg);
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_bg_video_update', {
        enabled: cleanBg.enabled,
        blurPx: cleanBg.blurPx
      })
    );
  }

  const res = await env.DB.prepare('SELECT key, value_json FROM site_settings').all();
  return jsonResponse({ ok: true, ...buildSiteConfigFromRows(res?.results || []), updatedAt: now }, 200);
}
