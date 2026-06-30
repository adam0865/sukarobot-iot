/* ======================================
   mqtt.js
   IoT Learning Platform
====================================== */

let client = null;

/* ---------- Topic ---------- */

const TOPIC = {

    STATUS : "rumah01/status",

    DEBUG : "rumah01/debug",

    RELAY : "rumah01/relay",

    TEMP : "rumah01/temp",

    HUM : "rumah01/humidity",

    DIST : "rumah01/ultrasonic",

    WATER : "rumah01/water",

    PIR : "rumah01/pir"

};

/* ---------- Element ---------- */

const hostInput = document.getElementById("host");
const portInput = document.getElementById("port");
const deviceInput = document.getElementById("device");
const userInput = document.getElementById("username");
const passInput = document.getElementById("password");

const brokerStatus = document.getElementById("brokerStatus");

const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");
const resetConfigBtn = document.getElementById("resetConfigBtn");

/* ---------- Device Topic ---------- */

function getDeviceId(){

    return deviceInput.value.trim() || "rumah01";

}

function updateTopics(){

    const prefix = getDeviceId();

    TOPIC.STATUS = prefix + "/status";
    TOPIC.DEBUG = prefix + "/debug";
    TOPIC.RELAY = prefix + "/relay";
    TOPIC.TEMP = prefix + "/temp";
    TOPIC.HUM = prefix + "/humidity";
    TOPIC.DIST = prefix + "/ultrasonic";
    TOPIC.WATER = prefix + "/water";
    TOPIC.PIR = prefix + "/pir";

}

function saveConfig(){

    localStorage.setItem("mqtt_device",deviceInput.value);

    localStorage.setItem("mqtt_host",hostInput.value);

    localStorage.setItem("mqtt_port",portInput.value);

    localStorage.setItem("mqtt_user",userInput.value);

    localStorage.setItem("mqtt_pass",passInput.value);

}

function resetConfig(){

    localStorage.removeItem("mqtt_device");

    localStorage.removeItem("mqtt_host");

    localStorage.removeItem("mqtt_user");

    localStorage.removeItem("mqtt_pass");

    deviceInput.value = "";

    hostInput.value = "";

    userInput.value = "";

    passInput.value = "";

    updateTopics();

    if(client){

        client.end();

        client = null;

    }

    brokerStatus.innerHTML="Offline";

    brokerStatus.className="offline";

    logConsole("Configuration reset. Port tetap disimpan.");

}

/* ---------- Load Saved Config ---------- */

window.addEventListener("load", () => {

    deviceInput.value = localStorage.getItem("mqtt_device") || "rumah01";

    hostInput.value = localStorage.getItem("mqtt_host") || "";

    portInput.value = localStorage.getItem("mqtt_port") || "8884";

    userInput.value = localStorage.getItem("mqtt_user") || "";

    passInput.value = localStorage.getItem("mqtt_pass") || "";

    updateTopics();

});

[deviceInput, hostInput, portInput, userInput, passInput].forEach((input) => {

    input.addEventListener("input", () => {

        saveConfig();

        updateTopics();

    });

});

/* ---------- Console ---------- */

function logConsole(text){

    const consoleBox = document.getElementById("console");

    const time = new Date().toLocaleTimeString();

    consoleBox.innerHTML += "[" + time + "] " + text + "<br>";

    consoleBox.scrollTop = consoleBox.scrollHeight;

}

/* ---------- Connect ---------- */

connectBtn.onclick = function(){

    updateTopics();

    saveConfig();

    const url =
    "wss://" +
    hostInput.value +
    ":" +
    portInput.value +
    "/mqtt";

    client = mqtt.connect(url,{

        username:userInput.value,

        password:passInput.value,

        clean:true,

        reconnectPeriod:3000,

        clientId:
        "Web_" +
        Math.random().toString(16).substr(2,8)

    });

    client.on("connect",()=>{

        brokerStatus.innerHTML="Online";

        brokerStatus.className="online";

        logConsole("Connected to HiveMQ");

        client.subscribe(getDeviceId() + "/#");

    });

    client.on("reconnect",()=>{

        logConsole("Reconnecting...");

    });

    client.on("close",()=>{

        brokerStatus.innerHTML="Offline";

        brokerStatus.className="offline";

        logConsole("Disconnected");

    });

    client.on("message",(topic,message)=>{

        updateSensor(topic,message.toString());

    });

};

/* ---------- Disconnect ---------- */

disconnectBtn.onclick=function(){

    if(client){

        client.end();

    }

};

resetConfigBtn.onclick=function(){

    resetConfig();

};

/* ---------- Publish ---------- */

function publish(topic,payload){

    if(client){

        client.publish(topic,payload);

        logConsole("Publish : " + topic + " = " + payload);

    }

}
