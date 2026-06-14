let container = document.getElementById("scroll-container");
let leftBtn = document.getElementById("left-btn");
let rightBtn = document.getElementById("right-btn");
let form = document.getElementById("form");
let input = document.getElementById("city")
let clearBtn = document.getElementById("clear");
let cityName = document.getElementById("cityName");
let refreshBtn = document.getElementById("refresh");
let currentCity="";

function updateCardData(data){

  let currentTemperature = document.querySelectorAll("#current-temperature p");
  
  let icon = document.querySelector("#current-icon img");

   const today = new Date();

  const day = today.toLocaleDateString("en-US", {
    weekday: "long",
  });

  const date = today.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });

  const result = `${day} | ${date}`;

  // city.textContent = data.resolvedAddress;
  currentTemperature[0].textContent=result;
  currentTemperature[1].textContent= `${data.currentConditions.temp} °C`;
  currentTemperature[2].textContent= data.currentConditions.conditions;
  icon.src=`assests/${data.currentConditions.icon}.png`;

  
  let info= document.getElementsByClassName("info");

  for(let i=0;i<info.length;i++){
    let el= info[i].querySelector("div p:first-child");

    if(i==0)el.textContent = `${data.currentConditions.windspeed} Km/h`;
    else if(i==1) el.textContent = `${data.currentConditions.precipprob} %`;
    else if(i==2) el.textContent = `${data.currentConditions.pressure} mbar`;
    else if(i==3) el.textContent = `${data.currentConditions.humidity} %`;
  }
}


function updateRecordsData(days){
  const today = new Date().toISOString().split("T")[0];

  for(const day of days){
    
    // let tag = getTag(day.datetime);
    // console.log(day.datetime);

    const date = new Date(day.datetime);
    const todayDate= new Date();
    let tag="";

    const result = date.toLocaleDateString("en-US", {
        weekday: "short",
    });
    
    const latestDay=date.getDate();
    

    if(todayDate.getDate() === latestDay)
    {
      tag ="Today";
    }
    else{
      tag =`${result} ${latestDay}`;
    }

    let hour=day.hours;
    for(let index=0;index<hour.length;index++){

      let el=document.createElement("div");
      el.classList.add("item")
       

      if(index==0){
        // console.log(hour);
        el.classList.add("hour-item");
        el.innerHTML=`<span class="day-tag">${tag}</span>`;
      }
           
      let latestHour = Number(hour[index].datetime.split(":")[0]);

      const period = latestHour >= 12 ? "PM" : "AM";

      if(tag.includes("Today") && (latestHour === new Date().getHours())){

          //  console.log("s");
           el.classList.add("now-card");

           el.innerHTML += `
            <p>NOW</p>
            <img src="assests/${hour[index].icon}.png" alt="${hour[index].conditions}">
            <p>${hour[index].conditions}</p>
            <p>${hour[index].temp}<superset>°</superset>C</p>
          `;
          container.appendChild(el);

          continue;
      }

      latestHour = latestHour % 12 || 12;

      let formatted= `${latestHour} ${period}`;

      el.innerHTML += `
        <p>${formatted}</p>
        <img src="assests/${hour[index].icon}.png" alt="${hour[index].conditions}">
        <p>${hour[index].conditions}</p>
        <p>${hour[index].temp}<superset>°</superset>C</p>
      `;
      container.appendChild(el);

    };
  }

  const nowCard = document.querySelector(".now-card");

  if(nowCard){
      nowCard.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
      });
  }
}

async function getDataByCityName(city) {
  try{
      const response = await fetch(
        `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}/yesterday/tomorrow?unitGroup=metric&elements=conditions%2Cdatetime%2Chumidity%2Cicon%2Coffset%2Cprecipprob%2Cpressure%2CsunriseEpoch%2CsunsetEpoch%2Ctemp%2Cwindspeed&include=current%2Chours&key=F68KQLTLSF29EFUFFEVRKET7Q&contentType=json`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data= await response.json();
      cityName.textContent = input.value;
      console.log(data);

      container.innerHTML="";
      updateRecordsData(data.days);
      updateCardData(data);
  }
  catch(err){
    console.error(err);
  }
}


async function getWeather() {
  try {
    // Get user location
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

    const { latitude, longitude } = position.coords;

    // Fetch weather and location simultaneously
    const [weatherResponse, locationResponse] = await Promise.all([
      fetch(
        `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${latitude},${longitude}/yesterday/tomorrow?unitGroup=metric&elements=conditions,datetime,humidity,icon,offset,precipprob,pressure,sunriseEpoch,sunsetEpoch,temp,windspeed&include=current,hours&key=F68KQLTLSF29EFUFFEVRKET7Q&contentType=json`
      ),
      fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      )
    ]);

    // Check for HTTP errors
    if (!weatherResponse.ok) {
      throw new Error(
        `Weather API Error: ${weatherResponse.status}`
      );
    }

    if (!locationResponse.ok) {
      throw new Error(
        `Location API Error: ${locationResponse.status}`
      );
    }

    // Parse JSON
    const weatherData = await weatherResponse.json();
    const locationData = await locationResponse.json();
    
    currentCity=locationData.address.city;

    const area =
      `${locationData.address.city}, ${locationData.address.state}`;
    
    cityName.textContent=area
    
    container.innerHTML="";
    updateCardData(weatherData, area);
    updateRecordsData(weatherData.days);

  } catch (err) {
    if (err.code === 1) {
      console.error("Location permission denied.");
      getDataByCityName("Delhi");
    } else if (err.code === 2) {
      console.error("Location unavailable.");
    } else if (err.code === 3) {
      console.error("Location request timed out.");
    } else {
      console.error("Error:", err.message);
    }
  }
}

clearBtn.addEventListener("click",()=>{
  input.value="";
});

refreshBtn.addEventListener("click",()=>{
    getDataByCityName(currentCity);
});

form.addEventListener("submit",(e)=>{
    e.preventDefault();

    currentCity=input.value;

    getDataByCityName(currentCity);
});


leftBtn.addEventListener("click",()=>{
    container.scrollBy({
        left: -container.clientWidth,
        behavior:"smooth"
    });
});


rightBtn.addEventListener("click",()=>{
    container.scrollBy({
        left: container.clientWidth,
        behavior:"smooth"
    });
});

container.addEventListener("wheel", (e) => {
    e.preventDefault();

    container.scrollLeft += e.deltaY;
});

function updateButtons() {
    leftBtn.disabled = container.scrollLeft <= 0;

    rightBtn.disabled =
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 1;
}

container.addEventListener("scroll", updateButtons);
updateButtons();

window.addEventListener("load", () => {
    getWeather();
});




