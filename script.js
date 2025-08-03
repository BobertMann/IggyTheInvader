// Read cookie value by name
function getCookie(name) {
  const cookies = document.cookie.split("; ");
  for (let c of cookies) {
    let [key, value] = c.split("=");
    if (key === name) return parseInt(value);
  }
  return -1; // default if not found
}

// Set a cookie
function setCookie(name, value, days = 365) {
  const expires = new Date(Date.now() + days*24*60*60*1000).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/`;
}

//Gameplay Variables
let count = 0;
let activeAntennas = 0;
let maxAntennas = 0;
let gameTickDuration = 0;
let spawnInterval = 0;
let ticksSinceSpawn = 0;
let baseSpawnInterval = 0;
let acceleratedSpawnInterval = 0;
let acceleratedThreshold = 0;
let intervalID = 0;
let currentLevel = 0;


//Iggy variables
let iggyProgress = 0;
let iggyNecProgress = 0;
let iggyProgressGain = 0;
let iggyBaseProgressGain = 0;
let iggyDynamicProgressGain = (value) => value;
let iggyDymamicProgressGainList = [(value) => value, (value) => value ** 1.25]
let iggyBonus = 0;
let iggyBonusThreshold = 0;
let iggyPenalty = 0;
let iggyPenaltyThreshold = 0;

//Player variables
let playerProgress = 0;
let playerAcceleratedProgressGain = 0;
let playerNecProgress = 0;
let playerProgressGain = 0;
let playerBaseProgressGain = 0;
let playerBonus = 0;
let playerBonusThreshold = 0;
let playerPenalty = 0;
let playerPenaltyThreshold = 0;


//Logic constants
const antennaPrefab = document.getElementById("antennaPrefab");
const counter = document.getElementById("counter");
const IGGY = document.getElementById("IGGY");
const activeAntennaList = [];
const iggyProgressBar = document.getElementById("iggyProgressBar");
const playerProgressBar = document.getElementById("playerProgressBar");
const backgroundMusic = document.getElementById("backgroundMusic");
const winSound = document.getElementById("winSound");
const loseSound = document.getElementById("loseSound");
const winnerTitles = [
  "Hip Hip Hooray for the Mighty Iggy Slayer!",
  "Raise Your Hats for the Legendary Iggy Vanquisher!",
  "Give It Up for the Glorious Iggy Crusher!",
  "Three Cheers and a Dizzy Spin for the Iggy Terminator!",
  "Hats Off to the Fearless Iggy Stopper Extraordinaire!"
];
let levelParameters;

//Helper functions
function clamp(value, min, max){
  return Math.min(max, Math.max(min, value));
}

function ordinal(value){
  const s = ["th", "st", "nd", "rd"];
  const v = value % 100;
  return value + (s[(v - 20) % 10] || s[v] || s[0]);
}
function loadText(fileName){
  return fetch(fileName).then(response => response.text());
}

function waitForClick(clickButton) {
  return new Promise((resolve) => {
    function onClick() {
      clickButton.removeEventListener("click", onClick);
      resolve();  // Resolve the promise when clicked
    }
    clickButton.addEventListener("click", onClick);
  });
}

async function genericPopup(Title, Message){
  const popUp = document.getElementById("genericPopUp");
  popUp.querySelector("#genericPopUpTitle").innerHTML = Title;
  popUp.querySelector("#genericPopUpMessage").innerHTML = Message;
  popUp.style.display = "block";
  const closeButton = popUp.querySelector("#genericPopUpCloseButton");
  await waitForClick(closeButton);
  popUp.style.display = "none";
}

function loserPopUp(){
  const title = "YOU HAVE DOOMED US ALL";
  const message = "But our scientists have just finished developing our brand new time machine. We are sending you back try again. For our sake please learn from your mistakes.";
  return [title, message];
}
function winnerPopUp(){
  const title = winnerTitles[Math.floor(Math.random() * winnerTitles.length)];
  console.log(title);
  const message = `You have saved us!!! But iggy is regaining his strength and coming back stronger than ever before. Prepare for his ${ordinal(currentLevel)} attack!!`;
  return [title, message];
}
function continuePopUp(){
  const title = "WELCOME BACK";
  const message = `Iggy's ${ordinal(currentLevel)} attack is imminent. <br> Your expertise is required to end this threat to our species.`
  return [title, message];
}
//GameLogicFunctions

function choosePosition( newAntenna){

  const antennaWidth = newAntenna.offsetWidth;
  const antennaHeight = newAntenna.offsetHeight;
  const minX = -300;
  var minY = 0;

  const maxX = + 350;
  
  const newX = Math.floor(Math.random() * (maxX - minX) + minX);
  
  var maxY = 300;
  if (newX > 100) minY += 100, maxY -= 50;
  if (newX < -200) minY += 50;
  const newY = Math.floor(Math.random() * (maxY - minY) + minY);
  newAntenna.dataset.deltaX = newX;
  newAntenna.dataset.deltaY = newY;


  // const allignX = window.innerWidth / 2 - antennaWidth / 2;
  // const allignY = IGGY.getBoundingClientRect() + 325;
  // newAntenna.style.left = `${allignX}px`;
  // newAntenna.style.top = `${allignY}px`;
  // newAntenna.style.transform = `translate(${parseFloat(newAntenna.dataset.deltaX)}px, ${parseFloat(newAntenna.dataset.deltaY)}px)`;


}

function setPosition( newAntenna){
  const allignX = window.innerWidth / 2 - newAntenna.offsetWidth / 2;
  const allignY = IGGY.getBoundingClientRect().top + 325;
  newAntenna.style.left = `${allignX}px`;
  newAntenna.style.top = `${allignY}px`;
  newAntenna.style.transform = `translate(${newAntenna.dataset.deltaX}px, ${newAntenna.dataset.deltaY}px)`;
}

function taieAntena(newAntenna){
  newAntenna.remove();
  activeAntennas--;
  activeAntennaList.splice(activeAntennaList.indexOf(newAntenna), 1);
  console.log("taiat", activeAntennaList.length);
  

  count++;
  setCookie("clickCount", count);
}

function spawnAntenna(){
  if (activeAntennas >= maxAntennas) return false;
  activeAntennas++;
  console.log("spawnez antena");
  const newAntenna = antennaPrefab.cloneNode(true);
  document.body.appendChild(newAntenna);
  newAntenna.id = "";
  newAntenna.style.display = "block";
  choosePosition(newAntenna);
  setPosition(newAntenna);
  activeAntennaList.push(newAntenna);
  window.addEventListener('resize', () => {
    activeAntennaList.forEach(newAntenna => setPosition(newAntenna));
  });
  return true;
}

function updateBars(){
  iggyProgressBar.style.height = `${iggyProgress / iggyNecProgress * 100}%`;
  playerProgressBar.style.height = `${playerProgress / playerNecProgress * 100}%`;
}

function updateProgress(){
  iggyProgressGain = iggyBaseProgressGain + iggyDynamicProgressGain(activeAntennas);
  playerProgressGain = playerBaseProgressGain;

  if (activeAntennas >= iggyBonusThreshold)
      iggyProgressGain += iggyBonus;
  if (activeAntennas <= iggyPenaltyThreshold)
      iggyProgressGain -= iggyPenalty;

  if (activeAntennas <= playerBonusThreshold)
      playerProgressGain += playerBonus;
  if (activeAntennas >= playerPenaltyThreshold)
      playerProgressGain -= playerPenalty;

  iggyProgress = clamp(iggyProgress + iggyProgressGain, 0, iggyNecProgress);
  playerProgress = clamp(playerProgress + playerProgressGain, 0, playerNecProgress);

  console.log("Iggy", iggyProgress, iggyProgressGain);
  console.log("Player", playerProgress, playerProgressGain);

}

function gameTick(){
  updateProgress();
  updateBars();

  if (playerProgress >= acceleratedThreshold){
    spawnInterval = acceleratedSpawnInterval;
    playerBaseProgressGain = playerAcceleratedProgressGain;
  }
  if (iggyProgress == iggyNecProgress){
    endGame(0);
  }
  else if (playerProgress == playerNecProgress){
    endGame(1);
  }

  ticksSinceSpawn++;
  if (ticksSinceSpawn >= spawnInterval){
    if (spawnAntenna())
      ticksSinceSpawn -= spawnInterval;
  }
}

async function loadGame(){
  console.log("loading game");
  
  let level = currentLevel;
  if (currentLevel > levelParameters.iggyBaseProgressGain.length)
      currentLevel = levelParameters.iggyBaseProgressGain.length;
  currentLevel--;
  ticksSinceSpawn = 0;
  activeAntennas = 0;

  iggyProgress = 0;
  maxAntennas = levelParameters.maxAntennas[currentLevel];
  iggyNecProgress = levelParameters.iggyNecProgress[currentLevel];
  iggyBaseProgressGain = levelParameters.iggyBaseProgressGain[currentLevel];
  iggyDynamicProgressGain = iggyDymamicProgressGainList[levelParameters.iggyDynamicProgressIds[currentLevel]];
  iggyBonus = levelParameters.iggyBonus[currentLevel];
  iggyBonusThreshold = levelParameters.iggyBonusThreshold[currentLevel];
  iggyPenalty = levelParameters.iggyPenalty[currentLevel]
  iggyPenaltyThreshold = levelParameters.iggyPenaltyThreshold[currentLevel];
  
  playerProgress = 0;
  playerNecProgress = levelParameters.playerNecProgress[currentLevel];
  playerBaseProgressGain = levelParameters.playerBaseProgressGain[currentLevel];
  playerAcceleratedProgressGain = levelParameters.playerAcceleratedProgressGain[currentLevel];
  playerBonus = levelParameters.playerBonus[currentLevel];
  playerBonusThreshold = levelParameters.playerBonusThreshold[currentLevel];
  playerPenalty = levelParameters.playerPenalty[currentLevel];
  playerPenaltyThreshold = levelParameters.playerPenaltyThreshold[currentLevel];
  
  baseSpawnInterval = levelParameters.baseSpawnInterval[currentLevel];
  spawnInterval = baseSpawnInterval;
  acceleratedSpawnInterval = levelParameters.acceleratedSpawnInterval[currentLevel];
  acceleratedThreshold = levelParameters.acceleratedThreshold[currentLevel];
  
  currentLevel = level;

  updateBars();
  if (currentLevel == 1){
    await genericPopup("WELCOME EVERYBODY", await loadText("welcomeMessage.txt"));
  }
  else{
    await genericPopup(...continuePopUp());
  }
  backgroundMusic.play();

  spawnAntenna();
  intervalID = setInterval(gameTick, gameTickDuration);

}

async function endGame(winner){
  ticksSinceSpawn = 0;
  await clearInterval(intervalID);
  intervalID = 0;
  [...activeAntennaList].forEach(antena => taieAntena(antena));
  console.log(activeAntennaList.length);
  backgroundMusic.pause();
  backgroundMusic.currentTime = 0;
  if (winner == 0){
    //Winner is Iggy
    await loseSound.play();
    await genericPopup(...loserPopUp());
    await loseSound.pause();
    loseSound.currentTime = 0;
  }
  else if (winner == 1){
    //Winner is Player
    await winSound.play();
    currentLevel++;
    setCookie("currentLevel", currentLevel);
    await genericPopup(...winnerPopUp());
    await winSound.pause();
    winSound.currentTime = 0.75;
  }
  loadGame();
}
window.addEventListener("load", async () => {
  backgroundMusic.volume = 0.5;
  winSound.currentTime = 0.75;
  await fetch("levelParameters.json")
    .then(response => response.json())
    .then(data => {
      levelParameters = data;
    });
  count = getCookie("clickCount");
  if (count == -1){
    count = 0;
    setCookie("clickCount", count);
  }
  gameTickDuration = getCookie("gameTickDuration");
  if (gameTickDuration == -1){
    gameTickDuration = 250;  
    setCookie("gameTickDuration", gameTickDuration);
  }
  currentLevel = getCookie("currentLevel");
  if (currentLevel < 1){
    currentLevel = 1;
    setCookie("currentLevel", currentLevel);
  }
  loadGame();
});

