import express from 'express';
import axios from 'axios';
const app = express();
const port = process.env.PORT || 3002;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => {
    res.render('index');
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'online' });
});

app.post('/weather', async (req, res) => {
    const { lat, lon } = req.body;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
        return res.status(503).json({ error: 'Weather service is not configured' });
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return res.status(400).json({ error: 'Valid latitude and longitude are required' });
    }

    try {
        const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
            params: { lat, lon, appid: apiKey, units: 'metric' },
            timeout: 5000
        });
        const data = response.data;
        res.json({
            temp: data.main.temp,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            city: data.name
        });
    } catch (error) {
        console.error('Error fetching weather data:', error.message);
        res.status(502).json({ error: 'Failed to fetch weather' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});