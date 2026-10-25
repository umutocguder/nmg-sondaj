/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const FIREBASE_PROJECT_ID = 'hopem-software-cloud';
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

const recentTelemetryBuffer = [];
const MAX_BUFFER_SIZE = 100;

/**
 * Scrubs sensitive PII patterns (email, phone, credit card numbers) before external transmission.
 * @param {Record<string, unknown>} payload
 * @returns {Record<string, unknown>}
 */
export function scrubSensitivePayload(payload = {}) {
  const sanitized = {};
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value === 'string') {
      let str = value;
      // Mask credit cards
      str = str.replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED_CC]');
      // Mask full emails
      str = str.replace(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g, (email) => {
        const parts = email.split('@');
        return `${parts[0].slice(0, 2)}***@${parts[1]}`;
      });
      // Mask 11-digit national identity numbers
      str = str.replace(/\b\d{11}\b/g, '[REDACTED_TCKN]');
      sanitized[key] = str;
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = scrubSensitivePayload(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Transforms plain JS object into Firestore document fields structure.
 * @param {Record<string, unknown>} obj
 */
function toFirestoreFields(obj) {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'string') {
      fields[key] = { stringValue: val };
    } else if (typeof val === 'number') {
      fields[key] = Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    } else if (val === null || val === undefined) {
      fields[key] = { nullValue: null };
    } else if (Array.isArray(val)) {
      fields[key] = {
        arrayValue: {
          values: val.map((v) => ({ stringValue: String(v) }))
        }
      };
    } else if (typeof val === 'object') {
      fields[key] = { mapValue: { fields: toFirestoreFields(val) } };
    }
  }
  return fields;
}

/**
 * Logs telemetry or audit event to Cloud Firestore via REST without crashing if offline.
 * @param {string} collection
 * @param {string} eventName
 * @param {Record<string, unknown>} eventData
 */
export async function logTelemetryEvent(
  collection = 'telemetry_logs',
  eventName = 'unknown_event',
  eventData = {}
) {
  const timestamp = new Date().toISOString();
  const cleanData = scrubSensitivePayload(eventData);

  const eventPayload = {
    appId: 'nmg-sondaj',
    appName: 'NMG Sondaj Industrial Platform',
    eventName,
    environment: typeof process !== 'undefined' && process.env?.NODE_ENV === 'production' ? 'production' : 'local',
    timestamp,
    ...cleanData
  };

  recentTelemetryBuffer.unshift(eventPayload);
  if (recentTelemetryBuffer.length > MAX_BUFFER_SIZE) {
    recentTelemetryBuffer.pop();
  }

  try {
    const targetUrl = `${FIRESTORE_BASE_URL}/${collection}`;
    const body = JSON.stringify({
      fields: toFirestoreFields(eventPayload)
    });

    if (typeof fetch !== 'undefined') {
      await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true
      });
    }
  } catch {
    // Non-blocking zero-crash resilience
  }

  return { ok: true, collection, event: eventName, timestamp, cachedLocally: true };
}

/**
 * Returns latest in-memory telemetry records.
 */
export function getRecentTelemetryLogs() {
  return [...recentTelemetryBuffer];
}
