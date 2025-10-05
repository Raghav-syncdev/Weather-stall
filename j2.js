async function searchWeather(e) {
    e.preventDefault();
    

    const city = document.getElementById("cityInput").value;
    const apiKey = "fed46c622794478a0bf37ee2f62e85b6";

    if (!city || /^[0-9]+$/.test(city)) {
        document.getElementById("weather").innerHTML =
            `<p style="color:red">Please enter a valid city name</p>`;
        return;
    }
//create a constant variable called geoUrl.
    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}&units=metric`;

    let geoData;
    try {
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) throw new Error("Geocoding failed");
        geoData = await geoResponse.json();
    } catch (error) {
        document.getElementById("weather").innerHTML =
            `<p style="color:red">${error.message}</p>`;
        return;
    }


    if (geoData.length === 0) {
        document.getElementById("weather").innerHTML =
            `<p style="color:red">❌City not found</p>`;
        return;
    }

    const { lat, lon, name, country } = geoData[0];
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    try {
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error("Weather fetch failed");
        const weatherData = await weatherResponse.json();
        const temp = weatherData.main.temp;
        const body = document.body;

        // Remove any previous temperature class
        if (temp < 10) {
            body.classList.add("cold");
            addEffect("snowfall");
        }

        if (temp > 25) {
            body.classList.add("hot");
            addEffect("sunburst");
        }
        if (temp >= 10 && temp <= 25) {
            body.classList.add("mild");
            addEffect("rain");
        }
        function addEffect(effectClass) {
            // Remove previous effects
            document.querySelectorAll(".snowfall, .sunburst, .rain").forEach(el => el.remove());

            const effect = document.createElement("div");
            effect.className = effectClass;
            document.body.appendChild(effect);
        }


        const desc = weatherData.weather[0].description;
        const icon = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`;
        const sunrise = weatherData.sys.sunrise; // in UTC
        const sunset = weatherData.sys.sunset;   // in UTC
        const now = weatherData.dt;              // current time UTC

        // 🌞 or 🌙 check
        let timeStatus = (now > sunrise && now < sunset) ? "🌞 Daytime" : "🌙 Nighttime";

        let output = `
            <h2>Current Weather in ${city}</h2>
            <div class="forecast-container">
                <div class="forecast-card">
                    <h3>${new Date(now * 1000).toLocaleString()}</h3>
                    <img src="${icon}" alt="${desc}">
                    <p>${desc}</p>
                    <p>🌡️ ${temp} °C</p>
                    <p>${timeStatus}</p>
                    <p>💧 Humidity: ${weatherData.main.humidity}%</p>

                </div>
            </div>
        `;

        document.getElementById("weather").innerHTML = output;

    } catch (err) {
        console.error(err);
        document.getElementById("weather").innerHTML = "⚠️ Error fetching data.";
    }
}