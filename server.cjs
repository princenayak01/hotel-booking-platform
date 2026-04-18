const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 8787;
const DATA_FILE = path.join(__dirname, 'user-activity.json');
const DIST_DIR = path.join(__dirname, 'dist');

const rooms = [
  {
    id: 'royal-palm-suite',
    name: 'Royal Palm Suite',
    category: 'Suite',
    price: 420,
    capacity: 2,
    size: '62 m²',
    description: 'Ocean-view suite with private lounge, marble bath, and sunset terrace.',
    features: ['Ocean view', 'Private terrace', 'Breakfast included', 'Butler call'],
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616594039964-3de7d5d0f3ec?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'skyline-signature-room',
    name: 'Skyline Signature Room',
    category: 'Deluxe',
    price: 275,
    capacity: 2,
    size: '40 m²',
    description: 'Modern luxury room with skyline views, king bed, and designer lighting.',
    features: ['City view', 'King bed', 'Smart TV', 'Rain shower'],
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'emerald-family-residence',
    name: 'Emerald Family Residence',
    category: 'Family',
    price: 360,
    capacity: 4,
    size: '78 m²',
    description: 'Spacious two-zone residence perfect for families seeking comfort and privacy.',
    features: ['2 sleeping zones', 'Kids welcome kit', 'Dining nook', 'Pool access'],
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1631049552240-59c37f38802b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'imperial-presidential-villa',
    name: 'Imperial Presidential Villa',
    category: 'Luxury',
    price: 890,
    capacity: 6,
    size: '145 m²',
    description: 'Top-tier villa with panoramic lounge, spa bath, dining area, and private host service.',
    features: ['Private host', 'Spa bath', 'Dining room', 'Airport transfer'],
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    ],
  },
];

const services = [
  { id: 'airport-transfer', name: 'Airport Transfer', price: 60, description: 'Private chauffeur pickup and drop-off.' },
  { id: 'spa-access', name: 'Luxury Spa Access', price: 95, description: 'Full day wellness circuit and treatment credit.' },
  { id: 'private-dining', name: 'Private Dining Setup', price: 120, description: 'Chef-curated in-room dining experience.' },
  { id: 'late-checkout', name: 'Late Checkout', price: 45, description: 'Relax longer with an extended departure time.' },
  { id: 'butler-service', name: 'Personal Butler Service', price: 180, description: 'Dedicated on-call assistance during your stay.' },
  { id: 'romantic-decor', name: 'Romantic Room Decor', price: 85, description: 'Luxury floral styling and celebration decor.' },
];

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], emails: [], bookings: [], favorites: [], activity: [] }, null, 2));
  }
}

function readData() {
  ensureDataFile();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { users: [], emails: [], bookings: [], favorites: [], activity: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filepath) {
  const ext = path.extname(filepath).toLowerCase();
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };

  fs.readFile(filepath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain; charset=utf-8' });
    res.end(content);
  });
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error('Payload too large'));
        req.socket.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function nightsBetween(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

function getStats(data) {
  const revenue = data.bookings.reduce((sum, booking) => sum + Number(booking.total || 0), 0);
  return {
    bookings: data.bookings.length,
    guests: data.users.length,
    favorites: data.favorites.length,
    revenue,
  };
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (pathname === '/api/rooms' && req.method === 'GET') {
    sendJson(res, 200, rooms);
    return;
  }

  if (pathname === '/api/services' && req.method === 'GET') {
    sendJson(res, 200, services);
    return;
  }

  if (pathname === '/api/dashboard' && req.method === 'GET') {
    const data = readData();
    sendJson(res, 200, {
      stats: getStats(data),
      guests: data.users.slice().reverse(),
      bookings: data.bookings.slice().reverse(),
      favorites: data.favorites.slice().reverse(),
      activity: data.activity.slice().reverse(),
    });
    return;
  }

  if (pathname === '/api/bookings' && req.method === 'GET') {
    const data = readData();
    sendJson(res, 200, data.bookings.slice().reverse());
    return;
  }

  if (pathname === '/api/bookings' && req.method === 'POST') {
    try {
      const body = await collectBody(req);
      const { guest, roomId, services: selectedServices = [], checkIn, checkOut, specialRequest = '', guests = 1 } = body;

      if (!guest?.name || !guest?.email || !checkIn || !checkOut || !roomId) {
        sendJson(res, 400, { error: 'Missing required booking fields.' });
        return;
      }

      const room = rooms.find(item => item.id === roomId);
      if (!room) {
        sendJson(res, 404, { error: 'Room not found.' });
        return;
      }

      const nights = nightsBetween(checkIn, checkOut);
      const serviceItems = services.filter(item => selectedServices.includes(item.id));
      const serviceTotal = serviceItems.reduce((sum, item) => sum + item.price, 0);
      const total = room.price * nights + serviceTotal;

      const data = readData();
      const booking = {
        id: `BK-${Date.now()}`,
        guest: {
          name: guest.name,
          email: guest.email,
          phone: guest.phone || '',
        },
        roomId: room.id,
        roomName: room.name,
        guests: Number(guests),
        checkIn,
        checkOut,
        nights,
        services: serviceItems,
        specialRequest,
        total,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      const guestProfile = {
        name: guest.name,
        email: guest.email,
        phone: guest.phone || '',
        preferredRoom: room.name,
        favoriteServices: serviceItems.map(item => item.name),
        lastBookingId: booking.id,
        updatedAt: new Date().toISOString(),
      };

      data.bookings.push(booking);
      data.users = [
        guestProfile,
        ...data.users.filter(item => item.email !== guestProfile.email),
      ];
      data.activity.push({
        id: `ACT-${Date.now()}`,
        type: 'booking_created',
        text: `${guest.name} booked ${room.name}`,
        createdAt: new Date().toISOString(),
      });
      writeData(data);

      sendJson(res, 201, { booking, stats: getStats(data) });
    } catch (error) {
      sendJson(res, 400, { error: error.message || 'Unable to create booking.' });
    }
    return;
  }

  if (pathname === '/api/favorites' && req.method === 'POST') {
    try {
      const body = await collectBody(req);
      const { roomId, email = '' } = body;
      const room = rooms.find(item => item.id === roomId);
      if (!room) {
        sendJson(res, 404, { error: 'Room not found.' });
        return;
      }
      const data = readData();
      const favorite = {
        id: `FAV-${Date.now()}`,
        roomId,
        roomName: room.name,
        email,
        createdAt: new Date().toISOString(),
      };
      data.favorites.push(favorite);
      data.activity.push({
        id: `ACT-${Date.now()}`,
        type: 'favorite_added',
        text: `${room.name} was saved to favorites`,
        createdAt: new Date().toISOString(),
      });
      writeData(data);
      sendJson(res, 201, { favorite, stats: getStats(data) });
    } catch (error) {
      sendJson(res, 400, { error: error.message || 'Unable to save favorite.' });
    }
    return;
  }

  if (pathname === '/api/newsletter' && req.method === 'POST') {
    try {
      const body = await collectBody(req);
      if (!body.email) {
        sendJson(res, 400, { error: 'Email is required.' });
        return;
      }
      const data = readData();
      const emailEntry = {
        id: `EM-${Date.now()}`,
        email: body.email,
        name: body.name || '',
        createdAt: new Date().toISOString(),
      };
      data.emails = [emailEntry, ...data.emails.filter(item => item.email !== body.email)];
      data.activity.push({
        id: `ACT-${Date.now()}`,
        type: 'newsletter_signup',
        text: `${body.email} joined the journal list`,
        createdAt: new Date().toISOString(),
      });
      writeData(data);
      sendJson(res, 201, { success: true });
    } catch (error) {
      sendJson(res, 400, { error: error.message || 'Unable to save newsletter signup.' });
    }
    return;
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.join(DIST_DIR, safePath);
  if (filePath.startsWith(DIST_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    sendFile(res, filePath);
    return;
  }

  const indexFile = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexFile)) {
    sendFile(res, indexFile);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Prince Haven server running at http://localhost:${PORT}`);
});
