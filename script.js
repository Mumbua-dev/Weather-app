const apiKey = "be1d1c831e992f1256b861d8560e34b1"; 
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherInfo = document.getElementById("weatherInfo");
const forecastCards = document.getElementById("forecastCards");

// Event listeners
searchBtn.addEventListener("click", searchWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchWeather();
  }
});

// Search weather function
function searchWeather() {
  const city = cityInput.value.trim();
  if (city !== "") {
    getWeatherData(city);
  } else {
    showError("Please enter a city name!");
  }
}

// Get weather data from API
async function getWeatherData(city) {
  try {
    showLoading();
    
    // Current weather
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const currentResponse = await fetch(currentWeatherUrl);
    
    if (!currentResponse.ok) {
      throw new Error("City not found");
    }
    
    const currentData = await currentResponse.json();
    
    // Forecast
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
    const forecastResponse = await fetch(forecastUrl);
    
    if (!forecastResponse.ok) {
      throw new Error("Forecast data not available");
    }
    
    const forecastData = await forecastResponse.json();
    
    displayWeather(currentData);
    displayForecast(forecastData);
  } catch (error) {
    showError(error.message);
  }
}

// Display current weather
function displayWeather(data) {
  const { name, main, weather, wind, sys } = data;
  const icon = `https://openweathermap.org/img/wn/${weather[0].icon}@4x.png`;
  const country = sys.country;
  const date = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  weatherInfo.innerHTML = `
    <div class="weather-card">
      <h2 class="city-name">${name}, ${country}</h2>
      <p class="date">${date}</p>
      <img class="weather-icon" src="${icon}" alt="${weather[0].description}">
      <div class="temperature">${Math.round(main.temp)}°C</div>
      <div class="description">${weather[0].description}</div>
      <div class="details">
        <div class="detail">
          <i class="fas fa-temperature-high"></i>
          <p>${Math.round(main.feels_like)}°C</p>
          <p>Feels like</p>
        </div>
        <div class="detail">
          <i class="fas fa-tint"></i>
          <p>${main.humidity}%</p>
          <p>Humidity</p>
        </div>
        <div class="detail">
          <i class="fas fa-wind"></i>
          <p>${wind.speed} m/s</p>
          <p>Wind Speed</p>
        </div>
      </div>
    </div>
  `;
}

// Display 5-day forecast
function displayForecast(data) {
  // Filter to get one forecast per day
  const dailyForecast = data.list.filter(item => 
    item.dt_txt.includes("12:00:00")
  );
  
  forecastCards.innerHTML = '';
  
  dailyForecast.forEach(day => {
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
    
    const forecastCard = document.createElement('div');
    forecastCard.className = 'forecast-card';
    forecastCard.innerHTML = `
      <div class="forecast-date">${dayName}</div>
      <img src="${icon}" alt="${day.weather[0].description}">
      <div class="forecast-temp">${Math.round(day.main.temp)}°C</div>
      <div class="forecast-desc">${day.weather[0].description}</div>
    `;
    
    forecastCards.appendChild(forecastCard);
  });
}

// Show loading state
function showLoading() {
  weatherInfo.innerHTML = `
    <div class="loading">
      <i class="fas fa-spinner"></i>
      <p>Loading weather data...</p>
    </div>
  `;
  forecastCards.innerHTML = '';
}

// Show error message
function showError(message) {
  weatherInfo.innerHTML = `
    <div class="error-message">
      <i class="fas fa-exclamation-circle"></i>
      <p>${message}</p>
    </div>
  `;
  forecastCards.innerHTML = '';
}

// Initialize with a default city
getWeatherData("London");