const http = require('http');
const mongoose = require('mongoose');

// ✅ Connect to MongoDB (make sure MongoDB Compass is running locally)
mongoose.connect('mongodb://127.0.0.1:27017/worldweather', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB connected successfully"))
  .catch(err => console.error("❌ Connection failed:", err));

// ✅ Define Weather Schema
const weatherSchema = new mongoose.Schema({
  city: String,
  country: String,
  temperature: Number,
  humidity: Number,
  condition: String,
  description: String,
  coords: {
    lat: Number,
    lon: Number
  },
  observedAt: Date
});

// ✅ Create model (collection name = 'rainy')
const Weather = mongoose.model('rainy', weatherSchema);

// ✅ Create HTTP Server
const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <h2>World Weather Report Form</h2>
      <form method="POST" action="/add">
        City: <input name="city"><br>
        Country: <input name="country"><br>
        Temperature: <input name="temperature"><br>
        Humidity: <input name="humidity"><br>
        Condition: <input name="condition"><br>
        Description: <input name="description"><br>
        Latitude: <input name="lat"><br>
        Longitude: <input name="lon"><br>
        <button type="submit">Save Report</button>
      </form>
    `);
  }

  else if (req.url === '/add' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      const params = new URLSearchParams(body);

      // ✅ Create new weather document
      const report = new Weather({
        city: params.get('city'),
        country: params.get('country'),
        temperature: parseFloat(params.get('temperature')),
        humidity: parseFloat(params.get('humidity')),
        condition: params.get('condition'),
        description: params.get('description'),
        coords: {
          lat: parseFloat(params.get('lat')),
          lon: parseFloat(params.get('lon'))
        },
        observedAt: new Date()
      });

      try {
        await report.save();
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.write('<h3>✅ Weather Report Saved Successfully!</h3>');
        res.write(`<p>City: ${report.city}</p>`);
        res.write(`<p>Country: ${report.country}</p>`);
        res.write(`<p>Condition: ${report.condition}</p>`);
        res.end();
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end('<h3>❌ Error saving data.</h3>' + error);
      }
    });
  }

  else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h3>404 Not Found</h3>');
  }
});

// ✅ Start Server
server.listen(5000, () => {
  console.log('🌍 Server running at http://127.0.0.1:5000/');
});
