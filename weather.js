const API_KEY = "138e5e9c6c410d915e605bb3b98f197e";

function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${days[date.getDay()]} ${
    months[date.getMonth()]
  } ${date.getDate()} ${date.getFullYear()}`;
}

function formatTime(timestamp) {
  const date = new Date(timestamp * 1000);
  const hours = date.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;
  return `${formattedHours}:00 ${ampm}`;
}

function getWeatherIcon(code) {
  const weatherIcons = {
    "01d": "sun.png", // clear sky day
    "01n": "sun.png", // clear sky night
    "02d": "cloudy.png", // few clouds day
    "02n": "cloudy.png", // few clouds night
    "03d": "cloudy.png", // scattered clouds
    "03n": "cloudy.png",
    "04d": "cloudy.png",
    "04n": "cloudy.png",
    "09d": "rainy_FILL0_wght400_GRAD0_opsz24.png", // shower rain
    "09n": "rainy_FILL0_wght400_GRAD0_opsz24.png",
    "10d": "rainy_FILL0_wght400_GRAD0_opsz24.png", // rain
    "10n": "rainy_FILL0_wght400_GRAD0_opsz24.png",
    "11d": "thunderstorm_FILL0_wght400_GRAD0_opsz24.png", // thunderstorm
    "11n": "thunderstorm_FILL0_wght400_GRAD0_opsz24.png",
    "13d": "weather_snowy_FILL0_wght400_GRAD0_opsz24.png", // snow
    "13n": "weather_snowy_FILL0_wght400_GRAD0_opsz24.png",
    "50d": "weather_mix_FILL0_wght400_GRAD0_opsz24.png", // mist
    "50n": "weather_mix_FILL0_wght400_GRAD0_opsz24.png",
  };
  return `icons/${weatherIcons[code] || "weather-app.png"}`;
}

function updateHourlyForecast(hourlyData) {
  const templist = document.querySelector(".templist");
  templist.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    const forecast = hourlyData[i];
    const div = document.createElement("div");
    div.className = "next";
    div.innerHTML = `
            <div>
                <p class="time">${formatTime(forecast.dt)}</p>
                <p>${Math.round(forecast.main.temp)}°C / ${Math.round(
      forecast.main.temp_min
    )}°C</p>
            </div>
            <p class="desc">${forecast.weather[0].description}</p>
        `;
    templist.appendChild(div);
  }
}

function updateDailyForecast(dailyData) {
  const weekF = document.querySelector(".weekF");
  weekF.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    const forecast = dailyData[i];
    const div = document.createElement("div");
    div.className = "dayF";
    div.innerHTML = `
            <p class="date">${formatDate(forecast.dt)}</p>
            <p>${Math.round(forecast.main.temp)}°C / ${Math.round(
      forecast.main.temp_min
    )}°C</p>
            <img class="dayficons" src="${getWeatherIcon(
              forecast.weather[0].icon
            )}" alt="">
            <p class="desc">${forecast.weather[0].description}</p>
        `;
    weekF.appendChild(div);
  }
}

async function showdeg() {
  try {
    const CITY = document.getElementById("input").value.trim();
    if (!CITY) {
      alert("Please enter a city name");
      return;
    }

    // Get current weather
    const WEATHER_API = `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`;
    const weatherResponse = await fetch(WEATHER_API);
    if (!weatherResponse.ok) {
      throw new Error(`Weather API Error: ${weatherResponse.status}`);
    }
    const weatherData = await weatherResponse.json();

    // Update current weather
    const cityname = document.getElementById("city");
    const temperature = document.querySelector("#temperature");
    const weatherIcon = document.querySelector("#img"); // Updated to match HTML id
    const description = document.querySelector("#clouds");

    cityname.innerHTML = CITY;
    const iconURL = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}.png`;
    weatherIcon.setAttribute("src", iconURL);
    temperature.textContent = `${Math.round(weatherData.main.temp)}°C`;
    description.textContent = weatherData.weather[0].description;

    // Get coordinates for forecast
    const lat = weatherData.coord.lat;
    const lon = weatherData.coord.lon;

    // Get 5-day forecast
    const FORECAST_API = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const forecastResponse = await fetch(FORECAST_API);
    if (!forecastResponse.ok) {
      throw new Error(`Forecast API Error: ${forecastResponse.status}`);
    }
    const forecastData = await forecastResponse.json();

    if (!forecastData.list || forecastData.list.length === 0) {
      throw new Error("No forecast data available");
    }

    // Update hourly forecast (next 15 hours)
    updateHourlyForecast(forecastData.list.slice(0, 5));

    // Update daily forecast (next 5 days)
    const dailyForecasts = [];
    const seenDates = new Set();

    for (const forecast of forecastData.list) {
      const date = new Date(forecast.dt * 1000).toDateString();
      if (!seenDates.has(date)) {
        seenDates.add(date);
        dailyForecasts.push(forecast);
        if (dailyForecasts.length >= 7) break;
      }
    }

    updateDailyForecast(dailyForecasts);
  } catch (error) {
    console.log("Error:", error);
    if (error.message.includes("API Error: 404")) {
      alert("City not found. Please check the city name and try again.");
    } else if (error.message.includes("API Error")) {
      alert(
        "Weather service is currently unavailable. Please try again later."
      );
    } else {
      alert(
        "An error occurred while fetching the weather data. Please try again."
      );
    }
  }
}
