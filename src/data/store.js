/* ─────────────────────────────────────────────
   Karna Travels — Backend Store
   - Shows cached data instantly on load
   - Fetches fresh data from backend silently
   - UptimeRobot keeps backend always awake
───────────────────────────────────────────── */

const BACKEND_URL  = 'https://karna-backend-rmjsc4wri-karnatravelssalems-projects.vercel.app'
const ADMIN_SECRET = 'karna-secret-2026'

// localStorage cache keys
const CACHE_TRIPS   = 'kt_cache_trips'
const CACHE_REVIEWS = 'kt_cache_reviews'

export const SAMPLE_TRIPS = [
  { id:'1', title:'Kodaikanal Hill Retreat', date:'February 2026', location:'Kodaikanal, Tamil Nadu', vehicle:'Mini Bus · 21 Seater', description:"A magical 3-day group trip through the misty hills of Kodaikanal. The team enjoyed Coaker's Walk, boat rides on the lake, and a memorable bonfire night. Perfect weather and zero delays — just the way we do it.", tags:'Group Tour, Hills, 3 Days', img:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=700&q=80', color:'#5C7A3E' },
  { id:'2', title:'Rameswaram Pilgrimage', date:'January 2026', location:'Rameswaram, Tamil Nadu', vehicle:'Mini Bus · 21 Seater', description:'A deeply spiritual journey to the sacred shores of Rameswaram. Our group of devotees experienced the divine Agni Theertham, visited Ramanathaswamy Temple, and returned with peace in their hearts.', tags:'Pilgrimage, Religious, 2 Days', img:'https://images.unsplash.com/photo-1561361058-c24e022d8eb5?w=700&q=80', color:'#8B6914' },
  { id:'3', title:'Ooty Family Getaway', date:'December 2025', location:'Ooty, Tamil Nadu', vehicle:'Toyota Innova', description:'A lovely family vacation to the Queen of Hill Stations. Rose garden walks, tea estates, and the iconic Nilgiri Mountain Railway — a trip the whole family still talks about fondly.', tags:'Family, Hills, 4 Days', img:'https://images.unsplash.com/photo-1585136917228-0c5e6eda3e7e?w=700&q=80', color:'#8B6914' },
  { id:'4', title:'Munnar Corporate Trip', date:'November 2025', location:'Munnar, Kerala', vehicle:'Mini Bus · 21 Seater', description:'A team-building corporate outing for 18 colleagues to the lush tea gardens of Munnar. Customised itinerary, on-time pickups, and a smooth journey that earned us repeat business.', tags:'Corporate, Kerala, 2 Days', img:'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=700&q=80', color:'#5C7A3E' },
]

export const SAMPLE_REVIEWS = [
  { id:'r1', name:'Rajesh Kumar',   location:'Salem',    rating:5, text:'Excellent service! The bus was spotless and the driver was punctual. Our Kodaikanal trip went perfectly. Highly recommend Karna Travels for group bookings.', trip:'Kodaikanal Trip' },
  { id:'r2', name:'Priya Sundaram', location:'Namakkal', rating:5, text:'Booked the Innova for our family trip to Ooty. Very comfortable ride, AC was perfect, and the driver was very friendly and knowledgeable about the routes.', trip:'Ooty Family Trip' },
  { id:'r3', name:'Murugan S.',     location:'Salem',    rating:5, text:'We have been using Karna Travels for our annual office trip for 3 years. Always reliable, always on time. The bus is well-maintained and clean every single time.', trip:'Corporate Outing' },
  { id:'r4', name:'Kavitha R.',     location:'Erode',    rating:5, text:'Our pilgrimage group of 20 people had a wonderful experience. The driver was patient, cooperative, and drove safely even on the mountain roads. Thank you!', trip:'Rameswaram Pilgrimage' },
  { id:'r5', name:'Arun Prakash',   location:'Salem',    rating:5, text:'Quick WhatsApp response, fair pricing, and clean vehicles. Everything was smooth from booking to drop-off. Will definitely book again for our next trip.', trip:'Family Trip' },
]

/* ── Cache helpers ── */
function readCache(key) {
  try { return JSON.parse(localStorage.getItem(key)) || null } catch { return null }
}
function writeCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch {}
}

/* ── Fetch from backend (no cache) ── */
async function fetchFresh(endpoint) {
  const res = await fetch(`${BACKEND_URL}/${endpoint}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

/* ── PUBLIC: getTrips
   1. Returns cached data instantly
   2. Fetches fresh in background and updates cache
   Returns a function you can subscribe to for updates ── */
export async function getTrips(onUpdate) {
  // Step 1 — return cache immediately if available
  const cached = readCache(CACHE_TRIPS)
  if (cached && onUpdate) onUpdate(cached)

  // Step 2 — fetch fresh from backend silently
  try {
    const fresh = await fetchFresh('trips')
    const data = Array.isArray(fresh) && fresh.length > 0 ? fresh : SAMPLE_TRIPS
    writeCache(CACHE_TRIPS, data)
    if (onUpdate) onUpdate(data)
    return data
  } catch (e) {
    console.error('getTrips failed:', e.message)
    return cached || SAMPLE_TRIPS
  }
}

export async function getReviews(onUpdate) {
  const cached = readCache(CACHE_REVIEWS)
  if (cached && onUpdate) onUpdate(cached)

  try {
    const fresh = await fetchFresh('reviews')
    const data = Array.isArray(fresh) && fresh.length > 0 ? fresh : SAMPLE_REVIEWS
    writeCache(CACHE_REVIEWS, data)
    if (onUpdate) onUpdate(data)
    return data
  } catch (e) {
    console.error('getReviews failed:', e.message)
    return cached || SAMPLE_REVIEWS
  }
}

/* ── WRITE (admin only) ── */
export async function saveTrips(trips) {
  const res = await fetch(`${BACKEND_URL}/trips`, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'x-admin-token': ADMIN_SECRET,
    },
    body: JSON.stringify(trips),
  })
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(`Save failed (${res.status}): ${msg}`)
  }
  // Update cache immediately after save
  writeCache(CACHE_TRIPS, trips)
  return true
}

export async function saveReviews(reviews) {
  const res = await fetch(`${BACKEND_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'x-admin-token': ADMIN_SECRET,
    },
    body: JSON.stringify(reviews),
  })
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(`Save failed (${res.status}): ${msg}`)
  }
  writeCache(CACHE_REVIEWS, reviews)
  return true
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}
