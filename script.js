const API_KEY = ""; // <-- put your OpenWeather API key

const el = id => document.getElementById(id);

const q = el("q");
const searchBtn = el("searchBtn");
const geoBtn = el("geoBtn");
const locationEl = el("location");
const condEl = el("cond");
const tempEl = el("temp");
const feelsEl = el("feels");
const metaEl = el("meta");
const hourlyList = el("hourlyList");
const updatedEl = el("updated");
const rainSound = el("rainSound");
const unitBtn = el("unitBtn");
const soundBtn = el("soundBtn");
const forecastEl = el("forecast");

let unit = "metric"; // metric = °C, imperial = °F

// Search button
searchBtn.onclick = () => {
  if (q.value.trim() !== "") fetchWeather(q.value.trim());
};

// Geo button
geoBtn.onclick = () => {
  navigator.geolocation.getCurrentPosition((pos)=>{
    fetchWeather(`${pos.coords.latitude},${pos.coords.longitude}`);
  });
};

// Main fetch
async function fetchWeather(query){
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${query}&units=${unit}&appid=${API_KEY}`;
    const r = await fetch(url);
    const data = await r.json();

    if(data.cod !== 200){
      alert("City not found!");
      return;
    }

    // Show data
    const icon = data.weather[0].icon;
    const desc = data.weather[0].description;
    const temp = Math.round(data.main.temp);

    locationEl.textContent = data.name;
    condEl.textContent = desc;
    tempEl.textContent = temp + (unit === "metric" ? "°C" : "°F");
    feelsEl.textContent = "Feels like " + Math.round(data.main.feels_like);
    metaEl.textContent = 
      "Humidity " + data.main.humidity + "% • " +
      "Wind " + data.wind.speed + (unit==="metric"?" m/s":" mph");

    document.getElementById("icon").textContent = iconEmoji(icon);

    updatedEl.textContent = new Date().toLocaleTimeString();

    // Forecast
    fetchForecast(data.coord.lat, data.coord.lon);

  } catch (e){
    alert("Error loading weather");
  }
}

// Icons
function iconEmoji(code){
  const map = {
    "01d":"☀️","01n":"🌙",
    "02d":"🌤️","02n":"☁️",
    "03d":"☁️","03n":"☁️",
    "04d":"☁️","04n":"☁️",
    "09d":"🌧️","09n":"🌧️",
    "10d":"🌦️","10n":"🌧️",
    "11d":"🌩️","11n":"🌩️",
    "13d":"❄️","13n":"❄️",
    "50d":"🌫️","50n":"🌫️"
  };
  return map[code] || "☀️";
}

// 5-day forecast
async function fetchForecast(lat, lon){
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`;
  const r = await fetch(url);
  const data = await r.json();

  forecastEl.innerHTML = "";

  let days = {};

  data.list.forEach(item=>{
    const d = item.dt_txt.split(" ")[0];
    if(!days[d]) days[d] = item;
  });

  Object.keys(days).slice(0,4).forEach(d=>{
    const i = days[d];
    const temp = Math.round(i.main.temp);
    const icon = iconEmoji(i.weather[0].icon);

    forecastEl.innerHTML += `
      <div class="day">
        <div>${new Date(d).toDateString().slice(0,10)}</div>
        <div style="font-size:32px">${icon}</div>
        <div>${temp}°</div>
      </div>
    `;
  });
}

// Toggle unit
unitBtn.onclick = ()=>{
  unit = unit === "metric" ? "imperial" : "metric";
  if(q.value.trim() !== "") fetchWeather(q.value.trim());
};

// Toggle sound
soundBtn.onclick = ()=>{
  if(rainSound.paused) rainSound.play();
  else rainSound.pause();
};
