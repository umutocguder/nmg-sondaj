/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logAdminAudit, requireAdmin } from '../../_lib/adminUtils.js';
import { ensureCmsSchema } from '../../_lib/cmsUtils.js';

const ALLOWED_STATUSES = new Set(['PENDING_ENGINEERING_REVIEW', 'QUOTED', 'CLOSED', 'SPAM']);

/**
 * Lists submitted customer RFQ leads and recent admin audit logs from D1.
 */
export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  await ensureCmsSchema(env.DB);
  const [rfqRes, auditRes] = await Promise.all([
    env.DB.prepare('SELECT * FROM rfq_requests ORDER BY created_at DESC LIMIT 200').all(),
    env.DB.prepare('SELECT id, action, actor, country, detail_json, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 100').all()
  ]);

  return jsonResponse({
    ok: true,
    rfqs: Array.isArray(rfqRes?.results) ? rfqRes.results : [],
    auditLogs: Array.isArray(auditRes?.results) ? auditRes.results : []
  });
}

/**
 * Updates the workflow status of an RFQ request.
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

  const id = Number(body?.id);
  const status = String(body?.status || '').trim();
  if (!Number.isInteger(id) || id <= 0 || !ALLOWED_STATUSES.has(status)) {
    return jsonResponse({ ok: false, error: 'Valid RFQ id and status are required.' }, 400);
  }

  await ensureCmsSchema(env.DB);
  const res = await env.DB.prepare('UPDATE rfq_requests SET status = ? WHERE id = ?')
    .bind(status, id)
    .run();
  if (res?.meta && Number(res.meta.changes) === 0) {
    return jsonResponse({ ok: false, error: 'RFQ not found.' }, 404);
  }

  await logAdminAudit(env, request, 'admin_rfq_status_update', { id, status });
  return jsonResponse({ ok: true, id, status });
}

/**
 * Deletes an RFQ entry (e.g. spam or test record) from D1.
 */
export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'Valid RFQ id is required.' }, 400);
  }

  await ensureCmsSchema(env.DB);
  await env.DB.prepare('DELETE FROM rfq_requests WHERE id = ?').bind(id).run();
  await logAdminAudit(env, request, 'admin_rfq_delete', { id });
  return jsonResponse({ ok: true, id, deleted: true });
}
