/* ==========================================
   ESP32 IoT Learning
   builder.js
========================================== */

//============================
// ELEMENT
//============================

const deviceInput = document.getElementById("device");
const topicPreview = document.getElementById("topicPreview");

const generateBtn = document.getElementById("generate");
const copyBtn = document.getElementById("copy");

const codeArea = document.getElementById("code");

//============================
// TOPIC PREVIEW
//============================

function updateTopics(){

    const selected = [];
    const prefix = deviceInput.value.trim() || "rumah01";

    selected.push(prefix + "/status");

    if(document.getElementById("relay").checked){
        selected.push(prefix + "/relay");
    }

    if(document.getElementById("dht").checked){
        selected.push(prefix + "/temp");
        selected.push(prefix + "/humidity");
    }

    if(document.getElementById("ultrasonic").checked){
        selected.push(prefix + "/ultrasonic");
    }

    if(document.getElementById("water").checked){
        selected.push(prefix + "/water");
    }

    if(document.getElementById("pir").checked){
        selected.push(prefix + "/pir");
    }

    topicPreview.innerHTML = selected.join("\n");

}

//============================
// UPDATE DEVICE ID
//============================

deviceInput.addEventListener("input", updateTopics);

["relay","dht","ultrasonic","water","pir"].forEach((id)=>{

    document
    .getElementById(id)
    .addEventListener("change", updateTopics);

});

//============================
// GENERATE BUTTON
//============================

generateBtn.addEventListener("click",()=>{

    codeArea.value = generateCode();

});

//============================
// COPY BUTTON
//============================

copyBtn.addEventListener("click",()=>{

    if(codeArea.value==""){

        alert("Generate code terlebih dahulu.");

        return;

    }

    navigator.clipboard.writeText(codeArea.value);

    alert("Code berhasil disalin.");

});

//============================
// INIT
//============================

updateTopics();
