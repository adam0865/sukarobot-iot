/* ============================================
   ESP32 IoT Learning Platform
   generator.js
   Generates Arduino .ino code from selected components
============================================ */

function getValue(id){
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
}

function isChecked(id){
    const el = document.getElementById(id);
    return !!(el && el.checked);
}

/* ============================================
   READ FORM
============================================ */

function readForm(){
    return {
        ssid: getValue("ssid"),
        wifiPassword: getValue("wifiPassword"),
        host: getValue("host"),
        port: getValue("port"),
        username: getValue("user"),
        password: getValue("pass"),
        device: getValue("device") || "esp32",

        relay: isChecked("relay"),
        dht: isChecked("dht"),
        ultrasonic: isChecked("ultrasonic"),
        water: isChecked("water"),
        pir: isChecked("pir"),

        relayPin: getValue("relayPin"),
        dhtPin: getValue("dhtPin"),
        trigPin: getValue("trigPin"),
        echoPin: getValue("echoPin"),
        waterPin: getValue("waterPin"),
        pirPin: getValue("pirPin")
    };
}

/* ============================================
   VALIDATION
============================================ */

function validatePin(label, value, used){
    if(value === ""){
        return "GPIO " + label + " masih kosong.";
    }

    if(!/^\d+$/.test(value)){
        return "GPIO " + label + " harus berupa angka.";
    }

    const number = Number(value);

    if(number < 0 || number > 39){
        return "GPIO " + label + " harus berada di rentang 0 sampai 39.";
    }

    if(used.includes(value)){
        return "GPIO " + value + " digunakan lebih dari satu komponen.";
    }

    used.push(value);
    return "";
}

function validate(cfg){
    if(cfg.ssid === ""){
        return "WiFi SSID masih kosong.";
    }

    if(cfg.host === ""){
        return "HiveMQ Host masih kosong.";
    }

    if(cfg.port !== "" && !/^\d+$/.test(cfg.port)){
        return "Port MQTT harus berupa angka.";
    }

    if(cfg.device === ""){
        return "Device ID masih kosong.";
    }

    if(!cfg.relay && !cfg.dht && !cfg.ultrasonic && !cfg.water && !cfg.pir){
        return "Pilih minimal satu komponen.";
    }

    const used = [];
    let err = "";

    if(cfg.relay){
        err = validatePin("Relay", cfg.relayPin, used);
        if(err) return err;
    }

    if(cfg.dht){
        err = validatePin("DHT11", cfg.dhtPin, used);
        if(err) return err;
    }

    if(cfg.ultrasonic){
        err = validatePin("Trigger Ultrasonic", cfg.trigPin, used);
        if(err) return err;

        err = validatePin("Echo Ultrasonic", cfg.echoPin, used);
        if(err) return err;
    }

    if(cfg.water){
        err = validatePin("Water Level", cfg.waterPin, used);
        if(err) return err;
    }

    if(cfg.pir){
        err = validatePin("PIR", cfg.pirPin, used);
        if(err) return err;
    }

    return "";
}

/* ============================================
   HELPERS
============================================ */

function escArduinoString(value){
    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"');
}

function isTLSPort(port){
    return Number(port) === 8883;
}

function buildHeader(cfg){
    const components = [];
    const deviceId = cfg.device || "esp32";

    if(cfg.relay) components.push("Relay");
    if(cfg.dht) components.push("DHT11");
    if(cfg.ultrasonic) components.push("Ultrasonic");
    if(cfg.water) components.push("Water Level");
    if(cfg.pir) components.push("PIR");

    return `/*
================================================
ESP32 IoT Learning Platform
Generated Automatically

Dashboard topic prefix: ${deviceId}
Selected components: ${components.join(", ")}
================================================
*/

`;
}

/* ============================================
   CODE GENERATOR
============================================ */

function generateCode(){
    const cfg = readForm();
    const err = validate(cfg);

    if(err !== ""){
        alert(err);
        return "";
    }

    const mqttPort = Number(cfg.port || 8883);
    const useTls = isTLSPort(mqttPort);
    const deviceId = cfg.device || "esp32";

    let code = "";

    code += buildHeader(cfg);

    code += `#include <WiFi.h>\n`;

    if(useTls){
        code += `#include <WiFiClientSecure.h>\n`;
    }

    code += `#include <PubSubClient.h>\n`;

    if(cfg.dht){
        code += `#include <DHT.h>\n`;
    }

    code += `\n`;

    if(cfg.relay){
        code += `const int RELAY_PIN = ${Number(cfg.relayPin)};\n`;
    }

    if(cfg.dht){
        code += `const int DHT_PIN = ${Number(cfg.dhtPin)};\n`;
        code += `DHT dht(DHT_PIN, DHT11);\n`;
    }

    if(cfg.ultrasonic){
        code += `const int TRIG_PIN = ${Number(cfg.trigPin)};\n`;
        code += `const int ECHO_PIN = ${Number(cfg.echoPin)};\n`;
    }

    if(cfg.water){
        code += `const int WATER_PIN = ${Number(cfg.waterPin)};\n`;
    }

    if(cfg.pir){
        code += `const int PIR_PIN = ${Number(cfg.pirPin)};\n`;
    }

    code += `\n`;

    code += `const char* WIFI_SSID = "${escArduinoString(cfg.ssid)}";\n`;
    code += `const char* WIFI_PASS = "${escArduinoString(cfg.wifiPassword)}";\n\n`;

    code += `const char* MQTT_HOST = "${escArduinoString(cfg.host)}";\n`;
    code += `const uint16_t MQTT_PORT = ${mqttPort};\n`;
    code += `const char* MQTT_USER = "${escArduinoString(cfg.username)}";\n`;
    code += `const char* MQTT_PASS = "${escArduinoString(cfg.password)}";\n\n`;

    code += `const char* TOPIC_STATUS = "${escArduinoString(deviceId)}/status";\n`;
    code += `const char* TOPIC_DEBUG = "${escArduinoString(deviceId)}/debug";\n`;

    if(cfg.relay){
        code += `const char* TOPIC_RELAY = "${escArduinoString(deviceId)}/relay";\n`;
    }

    if(cfg.dht){
        code += `const char* TOPIC_TEMP = "${escArduinoString(deviceId)}/temp";\n`;
        code += `const char* TOPIC_HUM = "${escArduinoString(deviceId)}/humidity";\n`;
    }

    if(cfg.ultrasonic){
        code += `const char* TOPIC_DISTANCE = "${escArduinoString(deviceId)}/ultrasonic";\n`;
    }

    if(cfg.water){
        code += `const char* TOPIC_WATER = "${escArduinoString(deviceId)}/water";\n`;
    }

    if(cfg.pir){
        code += `const char* TOPIC_PIR = "${escArduinoString(deviceId)}/pir";\n`;
    }

    code += `\n`;

    if(useTls){
        code += `WiFiClientSecure wifiClient;\n`;
    } else {
        code += `WiFiClient wifiClient;\n`;
    }

    code += `PubSubClient mqtt(wifiClient);\n`;
    code += `String clientId = "ESP32_${escArduinoString(deviceId)}_";\n`;
    code += `unsigned long lastPublish = 0;\n`;
    code += `const unsigned long PUBLISH_INTERVAL_MS = 2000;\n\n`;

    code += `void publishText(const char* topic, const String& payload, bool retained = false){\n`;
    code += `  bool ok = mqtt.publish(topic, payload.c_str(), retained);\n`;
    code += `  Serial.print("Publish ");\n`;
    code += `  Serial.print(topic);\n`;
    code += `  Serial.print(" = ");\n`;
    code += `  Serial.print(payload);\n`;
    code += `  Serial.print(" -> ");\n`;
    code += `  Serial.println(ok ? "OK" : "FAILED");\n`;
    code += `}\n\n`;

    code += `const char* mqttStateText(int state){\n`;
    code += `  switch(state){\n`;
    code += `    case MQTT_CONNECTION_TIMEOUT: return "connection timeout";\n`;
    code += `    case MQTT_CONNECTION_LOST: return "connection lost";\n`;
    code += `    case MQTT_CONNECT_FAILED: return "connect failed";\n`;
    code += `    case MQTT_DISCONNECTED: return "disconnected";\n`;
    code += `    case MQTT_CONNECTED: return "connected";\n`;
    code += `    case MQTT_CONNECT_BAD_PROTOCOL: return "bad protocol";\n`;
    code += `    case MQTT_CONNECT_BAD_CLIENT_ID: return "bad client id";\n`;
    code += `    case MQTT_CONNECT_UNAVAILABLE: return "server unavailable";\n`;
    code += `    case MQTT_CONNECT_BAD_CREDENTIALS: return "bad username/password";\n`;
    code += `    case MQTT_CONNECT_UNAUTHORIZED: return "unauthorized";\n`;
    code += `    default: return "unknown error";\n`;
    code += `  }\n`;
    code += `}\n\n`;

    if(cfg.relay){
        code += `void setRelay(const String& payload){\n`;
        code += `  if(payload == "ON"){\n`;
        code += `    digitalWrite(RELAY_PIN, HIGH);\n`;
        code += `  } else if(payload == "OFF"){\n`;
        code += `    digitalWrite(RELAY_PIN, LOW);\n`;
        code += `  }\n`;
        code += `}\n\n`;

        code += `void onMqttMessage(char* topic, byte* payload, unsigned int length){\n`;
        code += `  String message;\n`;
        code += `  for(unsigned int i = 0; i < length; i++){\n`;
        code += `    message += (char)payload[i];\n`;
        code += `  }\n`;
        code += `  message.trim();\n\n`;
        code += `  if(String(topic) == TOPIC_RELAY){\n`;
        code += `    setRelay(message);\n`;
        code += `  }\n`;
        code += `}\n\n`;
    }

    code += `void connectWiFi(){\n`;
    code += `  Serial.print("[WiFi] Connecting to: ");\n`;
    code += `  Serial.println(WIFI_SSID);\n`;
    code += `  WiFi.mode(WIFI_STA);\n`;
    code += `  WiFi.begin(WIFI_SSID, WIFI_PASS);\n\n`;
    code += `  unsigned long start = millis();\n`;
    code += `  while(WiFi.status() != WL_CONNECTED){\n`;
    code += `    Serial.print(".");\n`;
    code += `    delay(500);\n`;
    code += `    if(millis() - start > 20000){\n`;
    code += `      Serial.println("\\n[WiFi] Still connecting. Check SSID/password and make sure the router uses 2.4GHz.");\n`;
    code += `      start = millis();\n`;
    code += `    }\n`;
    code += `  }\n`;
    code += `  Serial.println("\\n[WiFi] Connected.");\n`;
    code += `  Serial.print("[WiFi] IP address: ");\n`;
    code += `  Serial.println(WiFi.localIP());\n`;
    code += `}\n\n`;

    code += `void connectMQTT(){\n`;

    if(useTls){
        code += `  wifiClient.setInsecure();\n`;
    }

    code += `  if(WiFi.status() != WL_CONNECTED){\n`;
    code += `    Serial.println("[HiveMQ] Cannot connect because WiFi is not connected.");\n`;
    code += `    return;\n`;
    code += `  }\n\n`;
    code += `  Serial.print("[HiveMQ] Connecting MQTT: ");\n`;
    code += `  Serial.print(MQTT_HOST);\n`;
    code += `  Serial.print(":");\n`;
    code += `  Serial.println(MQTT_PORT);\n`;
    code += `  while(!mqtt.connected()){\n`;
    code += `    String id = clientId + String((uint32_t)esp_random(), HEX);\n`;
    code += `    Serial.print("[HiveMQ] Client id: ");\n`;
    code += `    Serial.println(id);\n`;
    code += `    bool connected = mqtt.connect(id.c_str(), MQTT_USER, MQTT_PASS, TOPIC_STATUS, 1, true, "offline");\n\n`;
    code += `    if(connected){\n`;
    code += `      Serial.println("[HiveMQ] Connected. Data should appear on the web dashboard now.");\n`;
    code += `      publishText(TOPIC_STATUS, "online", true);\n`;
    code += `      publishText(TOPIC_DEBUG, "wifi_connected", true);\n`;
    code += `      publishText(TOPIC_DEBUG, "hivemq_connected", true);\n`;

    if(cfg.relay){
        code += `      Serial.print("Subscribe: ");\n`;
        code += `      Serial.println(TOPIC_RELAY);\n`;
        code += `      mqtt.subscribe(TOPIC_RELAY);\n`;
    }

    code += `    } else {\n`;
    code += `      int state = mqtt.state();\n`;
    code += `      Serial.print("[HiveMQ] Failed, state ");\n`;
    code += `      Serial.print(state);\n`;
    code += `      Serial.print(" = ");\n`;
    code += `      Serial.println(mqttStateText(state));\n`;
    code += `      Serial.println("[HiveMQ] Check host, port, username, password, TLS port, and Web/Arduino topic prefix.");\n`;
    code += `      Serial.println("[HiveMQ] Retrying in 2 seconds...");\n`;
    code += `      delay(2000);\n`;
    code += `    }\n`;
    code += `  }\n`;
    code += `}\n\n`;

    if(cfg.dht){
        code += `void publishDHT11(){\n`;
        code += `  float temperature = dht.readTemperature();\n`;
        code += `  float humidity = dht.readHumidity();\n\n`;
        code += `  if(!isnan(temperature)){\n`;
        code += `    publishText(TOPIC_TEMP, String(temperature, 1));\n`;
        code += `  }\n\n`;
        code += `  if(!isnan(humidity)){\n`;
        code += `    publishText(TOPIC_HUM, String(humidity, 1));\n`;
        code += `  }\n`;
        code += `}\n\n`;
    }

    if(cfg.ultrasonic){
        code += `long readDistanceCm(){\n`;
        code += `  digitalWrite(TRIG_PIN, LOW);\n`;
        code += `  delayMicroseconds(2);\n`;
        code += `  digitalWrite(TRIG_PIN, HIGH);\n`;
        code += `  delayMicroseconds(10);\n`;
        code += `  digitalWrite(TRIG_PIN, LOW);\n\n`;
        code += `  long duration = pulseIn(ECHO_PIN, HIGH, 30000);\n`;
        code += `  if(duration <= 0){\n`;
        code += `    return -1;\n`;
        code += `  }\n\n`;
        code += `  return duration / 58;\n`;
        code += `}\n\n`;

        code += `void publishUltrasonic(){\n`;
        code += `  long distance = readDistanceCm();\n`;
        code += `  if(distance >= 0){\n`;
        code += `    publishText(TOPIC_DISTANCE, String(distance));\n`;
        code += `  }\n`;
        code += `}\n\n`;
    }

    if(cfg.water){
        code += `void publishWaterLevel(){\n`;
        code += `  int raw = analogRead(WATER_PIN);\n`;
        code += `  int percent = map(raw, 0, 4095, 0, 100);\n`;
        code += `  percent = constrain(percent, 0, 100);\n`;
        code += `  publishText(TOPIC_WATER, String(percent));\n`;
        code += `}\n\n`;
    }

    if(cfg.pir){
        code += `void publishPir(){\n`;
        code += `  int motion = digitalRead(PIR_PIN) == HIGH ? 1 : 0;\n`;
        code += `  publishText(TOPIC_PIR, String(motion));\n`;
        code += `}\n\n`;
    }

    code += `void setup(){\n`;
    code += `  Serial.begin(115200);\n`;
    code += `  delay(1000);\n`;
    code += `  Serial.println("\\nESP32 IoT Learning Platform starting...");\n`;
    code += `  Serial.print("Topic prefix: ");\n`;
    code += `  Serial.println("${escArduinoString(deviceId)}");\n`;

    if(cfg.relay){
        code += `  pinMode(RELAY_PIN, OUTPUT);\n`;
        code += `  digitalWrite(RELAY_PIN, LOW);\n`;
    }

    if(cfg.dht){
        code += `  dht.begin();\n`;
    }

    if(cfg.ultrasonic){
        code += `  pinMode(TRIG_PIN, OUTPUT);\n`;
        code += `  pinMode(ECHO_PIN, INPUT);\n`;
        code += `  digitalWrite(TRIG_PIN, LOW);\n`;
    }

    if(cfg.water){
        code += `  pinMode(WATER_PIN, INPUT);\n`;
    }

    if(cfg.pir){
        code += `  pinMode(PIR_PIN, INPUT);\n`;
    }

    code += `\n`;
    code += `  connectWiFi();\n`;
    code += `  mqtt.setServer(MQTT_HOST, MQTT_PORT);\n`;

    if(cfg.relay){
        code += `  mqtt.setCallback(onMqttMessage);\n`;
    }

    code += `  connectMQTT();\n`;
    code += `}\n\n`;

    code += `void loop(){\n`;
    code += `  if(WiFi.status() != WL_CONNECTED){\n`;
    code += `    Serial.println("[WiFi] Disconnected. Reconnecting before sending sensor data...");\n`;
    code += `    connectWiFi();\n`;
    code += `  }\n\n`;
    code += `  if(!mqtt.connected()){\n`;
    code += `    connectMQTT();\n`;
    code += `  }\n\n`;
    code += `  mqtt.loop();\n\n`;
    code += `  unsigned long now = millis();\n`;
    code += `  if(now - lastPublish >= PUBLISH_INTERVAL_MS){\n`;
    code += `    lastPublish = now;\n`;

    if(cfg.dht){
        code += `    publishDHT11();\n`;
    }

    if(cfg.ultrasonic){
        code += `    publishUltrasonic();\n`;
    }

    if(cfg.water){
        code += `    publishWaterLevel();\n`;
    }

    if(cfg.pir){
        code += `    publishPir();\n`;
    }

    code += `  }\n`;
    code += `}\n`;

    return code;
}
