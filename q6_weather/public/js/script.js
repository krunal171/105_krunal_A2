document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('weatherForm');
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const loadingSpinner = document.getElementById('loadingSpinner');
    
    // Form submission handler
    form.addEventListener('submit', function(e) {
        showLoading();
    });

    // Input focus effects
    cityInput.addEventListener('focus', function() {
        this.parentElement.style.transform = 'translateY(-2px)';
        this.parentElement.style.boxShadow = '0 12px 30px rgba(0,0,0,0.2)';
    });

    cityInput.addEventListener('blur', function() {
        this.parentElement.style.transform = 'translateY(0)';
        this.parentElement.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
    });

    // Enter key handling
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            form.submit();
        }
    });

    // Auto-focus on city input when page loads
    cityInput.focus();

    // Weather card animation on load
    const weatherCard = document.querySelector('.weather-card');
    if (weatherCard) {
        weatherCard.style.opacity = '0';
        weatherCard.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            weatherCard.style.transition = 'all 0.6s ease-out';
            weatherCard.style.opacity = '1';
            weatherCard.style.transform = 'translateY(0)';
        }, 100);
    }

    // Show loading spinner
    function showLoading() {
        searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        searchBtn.disabled = true;
        cityInput.disabled = true;
    }

    // Hide loading spinner
    function hideLoading() {
        searchBtn.innerHTML = '<i class="fas fa-search"></i>';
        searchBtn.disabled = false;
        cityInput.disabled = false;
    }

    // AJAX search function (alternative to form submission)
    function searchWeatherAjax(city) {
        showLoading();
        
        fetch(`/api/weather/${encodeURIComponent(city)}`)
            .then(response => response.json())
            .then(data => {
                hideLoading();
                
                if (data.success) {
                    displayWeatherData(data.data);
                } else {
                    displayError(data.error);
                }
            })
            .catch(error => {
                hideLoading();
                displayError('Network error. Please try again.');
                console.error('Error:', error);
            });
    }

    // Display weather data dynamically
    function displayWeatherData(weather) {
        const container = document.querySelector('.container');
        const existingWeather = document.querySelector('.weather-container');
        const existingError = document.querySelector('.error-container');
        const welcomeMessage = document.querySelector('.welcome-message');
        
        // Remove existing content
        if (existingWeather) existingWeather.remove();
        if (existingError) existingError.remove();
        if (welcomeMessage) welcomeMessage.remove();
        
        // Create weather display
        const weatherHTML = `
            <div class="weather-container">
                <div class="weather-card">
                    <div class="weather-header">
                        <div class="location">
                            <h2><i class="fas fa-map-marker-alt"></i> ${weather.city}, ${weather.country}</h2>
                        </div>
                        <div class="weather-icon">
                            <img src="https://openweathermap.org/img/wn/${weather.icon}@2x.png" 
                                 alt="${weather.description}">
                        </div>
                    </div>
                    
                    <div class="weather-main">
                        <div class="temperature">
                            <span class="temp-value">${weather.temperature}</span>
                            <span class="temp-unit">°C</span>
                        </div>
                        <div class="description">
                            ${weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
                        </div>
                        <div class="feels-like">
                            Feels like ${weather.feelsLike}°C
                        </div>
                    </div>

                    <div class="weather-details">
                        <div class="detail-item">
                            <i class="fas fa-tint"></i>
                            <div class="detail-info">
                                <span class="detail-label">Humidity</span>
                                <span class="detail-value">${weather.humidity}%</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-wind"></i>
                            <div class="detail-info">
                                <span class="detail-label">Wind Speed</span>
                                <span class="detail-value">${weather.windSpeed} m/s</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-thermometer-half"></i>
                            <div class="detail-info">
                                <span class="detail-label">Pressure</span>
                                <span class="detail-value">${weather.pressure} hPa</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Insert weather data before footer
        const footer = document.querySelector('footer');
        footer.insertAdjacentHTML('beforebegin', weatherHTML);
        
        // Animate the new weather card
        const newWeatherCard = document.querySelector('.weather-card');
        newWeatherCard.style.opacity = '0';
        newWeatherCard.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            newWeatherCard.style.transition = 'all 0.6s ease-out';
            newWeatherCard.style.opacity = '1';
            newWeatherCard.style.transform = 'translateY(0)';
        }, 100);
    }

    // Display error message
    function displayError(errorMessage) {
        const container = document.querySelector('.container');
        const existingWeather = document.querySelector('.weather-container');
        const existingError = document.querySelector('.error-container');
        const welcomeMessage = document.querySelector('.welcome-message');
        
        // Remove existing content
        if (existingWeather) existingWeather.remove();
        if (existingError) existingError.remove();
        if (welcomeMessage) welcomeMessage.remove();
        
        // Create error display
        const errorHTML = `
            <div class="error-container">
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    ${errorMessage}
                </div>
            </div>
        `;
        
        // Insert error before footer
        const footer = document.querySelector('footer');
        footer.insertAdjacentHTML('beforebegin', errorHTML);
    }

    // Recent searches functionality (using sessionStorage if available)
    function addToRecentSearches(city) {
        try {
            let recentSearches = JSON.parse(sessionStorage.getItem('recentSearches')) || [];
            
            // Remove city if it already exists
            recentSearches = recentSearches.filter(search => search.toLowerCase() !== city.toLowerCase());
            
            // Add city to beginning of array
            recentSearches.unshift(city);
            
            // Keep only last 5 searches
            recentSearches = recentSearches.slice(0, 5);
            
            sessionStorage.setItem('recentSearches', JSON.stringify(recentSearches));
            updateRecentSearchesDisplay();
        } catch (e) {
            // SessionStorage not available or quota exceeded
            console.log('Could not save recent searches');
        }
    }

    // Update recent searches display
    function updateRecentSearchesDisplay() {
        try {
            const recentSearches = JSON.parse(sessionStorage.getItem('recentSearches')) || [];
            
            // Remove existing recent searches if any
            const existingRecent = document.querySelector('.recent-searches');
            if (existingRecent) existingRecent.remove();
            
            if (recentSearches.length > 0) {
                const recentHTML = `
                    <div class="recent-searches">
                        <h4><i class="fas fa-history"></i> Recent Searches:</h4>
                        <div class="recent-buttons">
                            ${recentSearches.map(city => 
                                `<button class="recent-btn" onclick="searchRecent('${city}')">${city}</button>`
                            ).join('')}
                        </div>
                    </div>
                `;
                
                const searchContainer = document.querySelector('.search-container');
                searchContainer.insertAdjacentHTML('afterend', recentHTML);
            }
        } catch (e) {
            console.log('Could not display recent searches');
        }
    }

    // Search from recent searches
    window.searchRecent = function(city) {
        cityInput.value = city;
        form.submit();
    }

    // Initialize recent searches on page load
    updateRecentSearchesDisplay();

    // Add current search to recent searches when form is submitted
    form.addEventListener('submit', function() {
        const city = cityInput.value.trim();
        if (city) {
            addToRecentSearches(city);
        }
    });

    // Geolocation weather
    function getLocationWeather() {
        if (navigator.geolocation) {
            showLoading();
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    
                    // You would need to modify your backend to handle coordinates
                    // For now, we'll just hide loading
                    hideLoading();
                    alert('Geolocation feature requires backend modification to handle coordinates');
                },
                function(error) {
                    hideLoading();
                    console.log('Geolocation error:', error);
                }
            );
        }
    }

    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            cityInput.focus();
            cityInput.select();
        }
        
        // Escape to clear search
        if (e.key === 'Escape') {
            cityInput.value = '';
            cityInput.focus();
        }
    });

    // Weather background based on conditions
    function updateBackgroundBasedOnWeather(weatherDescription) {
        const body = document.body;
        const description = weatherDescription.toLowerCase();
        
        if (description.includes('rain') || description.includes('drizzle')) {
            body.style.background = 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)';
        } else if (description.includes('snow')) {
            body.style.background = 'linear-gradient(135deg, #e6ddd4 0%, #d5d4d0 100%)';
        } else if (description.includes('cloud')) {
            body.style.background = 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)';
        } else if (description.includes('clear')) {
            body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        } else if (description.includes('thunder')) {
            body.style.background = 'linear-gradient(135deg, #2c3e50 0%, #000000 100%)';
        }
    }

    // Temperature unit conversion
    let isCelsius = true;
    
    window.toggleTemperatureUnit = function() {
        const tempElements = document.querySelectorAll('.temp-value, .feels-like');
        const tempUnit = document.querySelector('.temp-unit');
        
        tempElements.forEach(element => {
            const currentTemp = parseFloat(element.textContent);
            let newTemp;
            
            if (isCelsius) {
                // Convert to Fahrenheit
                newTemp = Math.round((currentTemp * 9/5) + 32);
                if (tempUnit) tempUnit.textContent = '°F';
            } else {
                // Convert to Celsius
                newTemp = Math.round((currentTemp - 32) * 5/9);
                if (tempUnit) tempUnit.textContent = '°C';
            }
            
            element.textContent = element.classList.contains('feels-like') 
                ? `Feels like ${newTemp}°${isCelsius ? 'F' : 'C'}`
                : newTemp;
        });
        
        isCelsius = !isCelsius;
    }

    // Auto-suggestions for city names (simple implementation)
    const popularCities = [
        'New York', 'London', 'Tokyo', 'Paris', 'Sydney', 'Mumbai', 'Delhi',
        'Shanghai', 'Beijing', 'Los Angeles', 'Chicago', 'Toronto', 'Berlin',
        'Madrid', 'Rome', 'Amsterdam', 'Dubai', 'Singapore', 'Bangkok',
        'Hong Kong', 'Seoul', 'Moscow', 'Istanbul', 'Cairo', 'Lagos',
        'São Paulo', 'Mexico City', 'Buenos Aires', 'Lima', 'Bogotá'
    ];

    let currentSuggestions = [];
    
    cityInput.addEventListener('input', function() {
        const value = this.value.toLowerCase();
        const suggestions = popularCities.filter(city => 
            city.toLowerCase().includes(value) && value.length > 0
        ).slice(0, 5);
        
        showSuggestions(suggestions);
    });

    function showSuggestions(suggestions) {
        // Remove existing suggestions
        const existingSuggestions = document.querySelector('.suggestions');
        if (existingSuggestions) existingSuggestions.remove();
        
        if (suggestions.length === 0) return;
        
        const suggestionsHTML = `
            <div class="suggestions">
                ${suggestions.map(city => 
                    `<div class="suggestion-item" onclick="selectSuggestion('${city}')">${city}</div>`
                ).join('')}
            </div>
        `;
        
        const inputGroup = document.querySelector('.input-group');
        inputGroup.insertAdjacentHTML('afterend', suggestionsHTML);
    }

    window.selectSuggestion = function(city) {
        cityInput.value = city;
        const suggestions = document.querySelector('.suggestions');
        if (suggestions) suggestions.remove();
        form.submit();
    }

    // Hide suggestions when clicking outside
    document.addEventListener('click', function(e) {
        const suggestions = document.querySelector('.suggestions');
        if (suggestions && !suggestions.contains(e.target) && e.target !== cityInput) {
            suggestions.remove();
        }
    });

    console.log('Weather App initialized successfully!');
});