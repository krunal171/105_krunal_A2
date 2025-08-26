const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.render('index', { weather: null, error: null });
});

app.post('/weather', async (req, res) => {
    const { city } = req.body;
    
    if (!city) {
        return res.render('index', { 
            weather: null, 
            error: 'Please enter a city name' 
        });
    }

    try {
        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const weatherData = {
            city: response.data.name,
            country: response.data.sys.country,
            temperature: Math.round(response.data.main.temp),
            description: response.data.weather[0].description,
            icon: response.data.weather[0].icon,
            humidity: response.data.main.humidity,
            windSpeed: response.data.wind.speed,
            feelsLike: Math.round(response.data.main.feels_like),
            pressure: response.data.main.pressure
        };

        res.render('index', { weather: weatherData, error: null });

    } catch (error) {
        let errorMessage = 'An error occurred while fetching weather data';
        
        if (error.response && error.response.status === 404) {
            errorMessage = 'City not found. Please check the spelling and try again.';
        } else if (error.response && error.response.status === 401) {
            errorMessage = 'Invalid API key. Please check your configuration.';
        }

        res.render('index', { weather: null, error: errorMessage });
    }
});

// API endpoint for AJAX requests
app.get('/api/weather/:city', async (req, res) => {
    const { city } = req.params;

    try {
        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const weatherData = {
            city: response.data.name,
            country: response.data.sys.country,
            temperature: Math.round(response.data.main.temp),
            description: response.data.weather[0].description,
            icon: response.data.weather[0].icon,
            humidity: response.data.main.humidity,
            windSpeed: response.data.wind.speed,
            feelsLike: Math.round(response.data.main.feels_like),
            pressure: response.data.main.pressure
        };

        res.json({ success: true, data: weatherData });

    } catch (error) {
        let errorMessage = 'An error occurred while fetching weather data';
        
        if (error.response && error.response.status === 404) {
            errorMessage = 'City not found';
        } else if (error.response && error.response.status === 401) {
            errorMessage = 'Invalid API key';
        }

        res.json({ success: false, error: errorMessage });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    if (!API_KEY) {
        console.warn('⚠️  WARNING: WEATHER_API_KEY not found in environment variables!');
    }
});