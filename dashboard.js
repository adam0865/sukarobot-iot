/* ==========================================
   dashboard.js
   IoT Learning Platform
========================================== */

/* ---------- Element ---------- */

const tempText = document.getElementById("temp");
const humText = document.getElementById("humidity");
const distText = document.getElementById("distance");
const waterText = document.getElementById("water");
const pirText = document.getElementById("pir");
const deviceStatus = document.getElementById("deviceStatus");

/* ---------- Relay Button ---------- */

document
.getElementById("relayOn")
.addEventListener("click", () => {

    publish(TOPIC.RELAY, "ON");

});

document
.getElementById("relayOff")
.addEventListener("click", () => {

    publish(TOPIC.RELAY, "OFF");

});

/* ---------- Chart ---------- */

const chartX = [];

const chartY = [];

const ctx = document
.getElementById("tempChart")
.getContext("2d");

const tempChart = new Chart(ctx,{

    type:"line",

    data:{

        labels:chartX,

        datasets:[{

            label:"Temperature",

            data:chartY,

            borderColor:"#38bdf8",

            backgroundColor:"rgba(56,189,248,.2)",

            fill:true,

            tension:.3

        }]

    },

    options:{

        responsive:true,

        maintainAspectRatio:false,

        animation:false,

        scales:{

            y:{

                beginAtZero:true

            }

        }

    }

});

/* ---------- Update Sensor ---------- */

function updateSensor(topic,payload){

    logConsole(topic + " : " + payload);

    function updateDeviceConnectionStatus(){

        if(payload==="online" || payload==="hivemq_connected"){

            deviceStatus.innerHTML="Online";

            deviceStatus.style.color="#22c55e";

        }else if(payload==="wifi_connecting"){

            deviceStatus.innerHTML="WiFi Connecting";

            deviceStatus.style.color="#f59e0b";

        }else if(payload==="wifi_connected"){

            deviceStatus.innerHTML="WiFi Connected";

            deviceStatus.style.color="#38bdf8";

        }else{

            deviceStatus.innerHTML="Offline";

            deviceStatus.style.color="#ef4444";

        }

    }

    switch(topic){

        case TOPIC.STATUS:

            updateDeviceConnectionStatus();

        break;

        case TOPIC.DEBUG:

            updateDeviceConnectionStatus();

        break;

        case TOPIC.TEMP:

            tempText.innerHTML = payload + " \u00B0C";

            addChart(payload);

        break;

        case TOPIC.HUM:

            humText.innerHTML = payload + " %";

        break;

        case TOPIC.DIST:

            distText.innerHTML = payload + " cm";

        break;

        case TOPIC.WATER:

            waterText.innerHTML = payload + " %";

        break;

        case TOPIC.PIR:

            if(payload==="1"){

                pirText.innerHTML="Motion";

                pirText.style.color="#22c55e";

            }else{

                pirText.innerHTML="No Motion";

                pirText.style.color="#ef4444";

            }

        break;

    }

}

/* ---------- Chart Function ---------- */

function addChart(value){

    const now = new Date();

    const label =
        now.getHours() + ":" +
        now.getMinutes() + ":" +
        now.getSeconds();

    chartX.push(label);

    chartY.push(Number(value));

    if(chartX.length > 15){

        chartX.shift();

        chartY.shift();

    }

    tempChart.update();

}
