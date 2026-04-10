// ================================================================
//  api.js — Axios wrapper for the FastAPI backend
// ================================================================

import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8001'

const client = axios.create({ baseURL: API_BASE })

// ── Upload PDF ────────────────────────────────────────────────
export async function uploadPDF(file, { password, userId } = {}) {
  const form = new FormData()
  form.append('file', file)
  if (password) form.append('password', password)
  if (userId)   form.append('user_id', userId)

  const res = await client.post('/api/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    validateStatus: (s) => s < 500,  // Don't throw on 422
  })
  return res.data
}

// ── Run prediction ────────────────────────────────────────────
export async function runPrediction(uploadId) {
  const res = await client.post(`/api/predict/${uploadId}`)
  return res.data
}

// ── Get dashboard stats ───────────────────────────────────────
export async function getDashboard(userId = 'demo-user') {
  const res = await client.get('/api/dashboard', { params: { user_id: userId } })
  return res.data
}

// ── Download anomaly report ────────────────────────────────────
export function getReportUrl(uploadId) {
  return `${API_BASE}/api/report/${uploadId}`
}

export default client
