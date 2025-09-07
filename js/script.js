const API_KEY = 'd11e51f5af664a358ca202542252504';
let isCelsius = true;

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const weatherToday = document.getElementById('weather-today');
const weeklyForecast = document.getElementById('weekly-forecast');
const recentList = document.getElementById('recent-list');
const recentList2 = document.getElementById('recent-list2');

const cityName = document.querySelector('.city-name');
const day = document.querySelector('.day');
const temperature = document.querySelector('.temperature');
const weatherIcon = document.querySelector('.weather-icon');
const hourlyForecast = document.getElementById('hourly-forecast');
const weatherDetails = document.getElementById('weather-details');
const weeklyForecastContent = document.getElementById('weekly-forecast-content');

document.getElementById('fahrenheit').addEventListener('click', () => {
  isCelsius = false;
  document.getElementById('celsius').classList.remove('active');
  document.getElementById('fahrenheit').classList.add('active');
  if (cityName.textContent) fetchWeather(cityName.textContent);
});

document.getElementById('celsius').addEventListener('click', () => {
  isCelsius = true;
  document.getElementById('fahrenheit').classList.remove('active');
  document.getElementById('celsius').classList.add('active');
  if (cityName.textContent) fetchWeather(cityName.textContent);
});

searchForm.addEventListener('submit', e => {
  e.preventDefault();
  const city = searchInput.value.trim();
  if (city) {
    fetchWeather(city);
    searchInput.value = ''; 
    renderRecentSearches(); 
    recentSearchesSection.classList.remove('show'); 
  }
});



function showLoading(state) {
  loading.classList.toggle('hidden', !state);
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
  weatherToday.classList.add('hidden');
  weeklyForecast.classList.add('hidden');
}


function saveRecentSearch(city, country) {
  let recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
  const entry = { city, country };
  recent = [entry, ...recent.filter(r => r.city && r.city.toLowerCase() !== city.toLowerCase())].slice(0, 5);
  localStorage.setItem('recentSearches', JSON.stringify(recent));
  renderRecentSearches();
  renderRecentSearches2();
}

async function fetchWeatherData(city) {
  try {
      const res = await fetch(`http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}&aqi=no`);
      if (!res.ok) throw new Error('Failed to fetch weather data');
      const data = await res.json();
      return {
          icon: `https:${data.current.condition.icon}`,
          temp: isCelsius ? data.current.temp_c : data.current.temp_f,
          country: location.country
      };
  } catch (err) {
      console.error(`Error fetching weather data for ${city}:`, err.message);
      return { icon: '', temp: null }; 
  }
}

async function renderRecentSearches(filter = '') {
  const recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
  recentList.innerHTML = '';
  const filtered = recent.filter(r => r.city && typeof r.city === 'string' && r.city.toLowerCase().includes(filter.toLowerCase()));
  if (filtered.length === 0 && filter) {
      const li = document.createElement('li');
      li.textContent = 'No results found';
      li.style.color = 'gray';
      recentList.appendChild(li);
  } else {
      for (const r of filtered) {
          const li = document.createElement('li');
          li.className = 'recent-item1';
          li.innerHTML = `
              <span>${r.city}/</span>
              <span class="country">${r.country}</span>
          `;
          li.addEventListener('click', () => fetchWeather(r.city));
          recentList.appendChild(li);
      }
  }
}

async function renderRecentSearches2(filter = '') {
  const recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
  recentList2.innerHTML = '';
  const filtered = recent.filter(r => r.city && typeof r.city === 'string' && r.city.toLowerCase().includes(filter.toLowerCase()));
  if (filtered.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'You have no recent locations';
      li.style.color = 'gray';
      recentList2.appendChild(li);
  } else {
      for (const r of filtered) {
          const weatherData = await fetchWeatherData(r.city);
          const li = document.createElement('li');
          li.className = 'recent-item';
          li.innerHTML = `
              <div class="item1">
                <img src="${weatherData.icon}" alt="Weather Icon">
                <span class="temp">${Math.round(weatherData.temp)}°</span>
                <div class="item2">
                  <h5>${r.city}</h5>
                  <p class="country">${r.country}</p>
                </div>
              </div>
              <i class="fa-solid fa-trash-can delete-btn"></i>
          `;
          li.addEventListener('click', () => fetchWeather(r.city));
          li.querySelector('.delete-btn').addEventListener('click', (e) => {
              e.stopPropagation();
              deleteRecentSearch(r.city);
          });
          recentList2.appendChild(li);
      }
  }
}

function deleteRecentSearch(city) {
  let recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
  recent = recent.filter(r => r.city && r.city.toLowerCase() !== city.toLowerCase());
  localStorage.setItem('recentSearches', JSON.stringify(recent));
  renderRecentSearches2(searchInput.value.trim());
}

document.getElementById('clear-all').addEventListener('click', () => {
  localStorage.removeItem('recentSearches');
  renderRecentSearches2();
});

searchInput.addEventListener('input', () => {
renderRecentSearches(searchInput.value.trim());
});

const recentSearchesSection = document.getElementById('recent-searches');
const recentSearchesSection2 = document.getElementById('recent-searches2');

searchInput.addEventListener('input', () => {
  const value = searchInput.value.trim();
  renderRecentSearches(value);

  if (value !== '') {
    recentSearchesSection.classList.add('show');
    recentSearchesSection2.classList.remove('show');
  }else {
    recentSearchesSection.classList.remove('show');
    recentSearchesSection2.classList.add('show');
  }
});

searchInput.addEventListener('blur', () => {
  setTimeout(() => {
    recentSearchesSection.classList.remove('show');
    recentSearchesSection2.classList.remove('show');
  }, 200);
});

searchInput.addEventListener('mousedown', () => {
  renderRecentSearches2();
  recentSearchesSection2.classList.add('show');
});

async function fetchWeather(city) {
            showLoading(true);
            errorMessage.classList.add('hidden');

            try {
                const res = await fetch(`http://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=no&alerts=no`);
                if (!res.ok) throw new Error('City not found');
                const data = await res.json();
                displayWeather(data);
                saveRecentSearch(data.location.name);
            } catch (err) {
                showError(err.message);
            } finally {
                showLoading(false);
            }
        }

        function displayWeather(data) {
            const today = new Date();
            cityName.textContent = data.location.name;
            day.textContent = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
            const current = data.current;
            const forecastDay = data.forecast.forecastday[0];
            const temp = isCelsius ? current.temp_c : current.temp_f;
            const maxTemp = isCelsius ? forecastDay.day.maxtemp_c : forecastDay.day.maxtemp_f;
            const minTemp = isCelsius ? forecastDay.day.mintemp_c : forecastDay.day.mintemp_f;
            temperature.textContent = `${Math.round(maxTemp)}° / ${Math.round(minTemp)}°`;
            weatherIcon.src = `https:${current.condition.icon}`;

            hourlyForecast.innerHTML = '';
            const hours = forecastDay.hour;
            for (let i = 0; i < 8; i++) {
                const hourData = hours[i * 3];
                const time = new Date(hourData.time).toLocaleTimeString('en-US', { hour: '2-digit', hour12: true });
                const hourTemp = isCelsius ? hourData.temp_c : hourData.temp_f;
                hourlyForecast.innerHTML += `
                    <div class="forecast-card">
                        <p>${time}</p>
                        <img src="https:${hourData.condition.icon}" alt="">
                        <p>${Math.round(hourTemp)}°</p>
                    </div>`;
            }

            weatherDetails.innerHTML = `
                <div class="detail-box">
                    <div class="detail">
                      <p>Sunrise</p>
                      <span>${forecastDay.astro.sunrise}</span>
                    </div>
                    <img src="img/Group233.png" alt="img1">
                </div>
                <div class="detail-box">
                    <div class="detail">
                      <p>Sunset</p>
                      <span>${forecastDay.astro.sunset}</span>
                    </div>
                    <img src="img/Group233.png" alt="img2">
                </div>
                <div class="detail-box">
                  <div class="detail">
                    <p>Chance of rain</p>
                    <span>${forecastDay.day.daily_chance_of_rain}%</span>
                  </div>
                  <img src="img/material-symbols_water-drop.png" alt="img3">
                </div>
                <div class="detail-box">
                  <div class="detail">
                    <p>Wind</p>
                    <span>${current.wind_kph} ${isCelsius ? 'km/h' : 'mph'}</span>
                  </div>
                  <img src="img/tabler_wind.png" alt="img4">
                </div>
                <div class="detail-box">
                  <div class="detail">
                    <p>UV index</p>
                    <span>${current.uv} of 10</span>
                  </div>
                  <img src="img/Group.png" alt="img5">
                </div>
                <div class="detail-box">
                  <div class="detail">
                    <p>Feels like</p>
                    <span>${Math.round(isCelsius ? current.feelslike_c : current.feelslike_f)}°</span>
                  </div>
                  <img src="img/fluent_temperature-16-filled.png" alt="img6">
                </div>
            `;

            weeklyForecastContent.innerHTML = '';
            const forecastDays = data.forecast.forecastday;
            for (let i = 0; i < forecastDays.length; i++) {
                const item = forecastDays[i];
                if (!item || !item.date) continue;  
                const date = new Date(item.date);
                const maxTempDay = isCelsius ? item.day.maxtemp_c : item.day.maxtemp_f;
                const minTempDay = isCelsius ? item.day.mintemp_c : item.day.mintemp_f;
                weeklyForecastContent.innerHTML += `
                    <div class="weekly-card">
                        <div class="weekly1">
                            <p>${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                            <h4>${date.toLocaleDateString('en-GB', { weekday: 'long' })}</h4>
                        </div>
                        <div class="weekly2">
                            <img src="https:${item.day.condition.icon}" alt="">
                            <span>${item.day.condition.text}</span>
                        </div>
                        <span class="weekly3">${Math.round(maxTempDay)}° / ${Math.round(minTempDay)}°</span>
                    </div>
                    <div class="line"></div>`;
            }

            weatherToday.classList.remove('hidden');
            weeklyForecast.classList.remove('hidden');
        }

        async function fetchWeatherByCoords(lat, lon) {
            showLoading(true);
            errorMessage.classList.add('hidden');
            try {
                const res = await fetch(`http://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=7&aqi=no&alerts=no`);
                if (!res.ok) throw new Error('Location weather not found');
                const data = await res.json();
                displayWeather(data);
                saveRecentSearch(data.location.name);
            } catch (err) {
                showError(err.message);
            } finally {
                showLoading(false);
            }
        }


renderRecentSearches();

window.addEventListener('load', () => {
  const loader = document.querySelector(".loader");
  loader.classList.add("loader-hidden");
  loader.addEventListener("transitioned", () => {
    document.body.removeChild("loader");
  })
if (navigator.geolocation) {
navigator.geolocation.getCurrentPosition(
  position => {
    const { latitude, longitude } = position.coords;
    fetchWeatherByCoords(latitude, longitude);
  },
  () => {
    console.warn('Access to the site was not permitted.');
  }
);
}
});

