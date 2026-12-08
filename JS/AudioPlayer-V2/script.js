const mother = document.querySelector(".mother");
const input = document.querySelector("#inputbtn");
const resetbutton = document.querySelector("#reset");
const childdiv = document.getElementById("child");
const divthree = document.querySelector(".three");
const Player = document.querySelector(".Player");
const controls = document.querySelector(".controls");
const Ejectbutton = document.getElementById("Eject")
const Backbutton = document.getElementById("Backward")
const Forwardbutton = document.getElementById("Forward")

let srcarray = [];
let mediastack = [];
let mediastackkey = "zxcv";
let currentIndex  =  null ;

// 1. EVENT DELEGATION FOR PLAYLIST CLICKS
childdiv.addEventListener("click", async (e) => {
  e.stopPropagation();
  
  if (e.target.tagName === "P") {
    let fileData = e.target.dataset.src;
    let name = e.target.dataset.name;
    let key = e.target.dataset.key;
    let savedmedia = await localforage.getItem(mediastackkey);
    currentIndex = indexfinder(savedmedia, key)
    console.log(currentIndex);
    renderPlayer(fileData, name, key);
  }
});

// Eject Button Event Listener
Ejectbutton.addEventListener("click" , (e) => {
  // FIX 2: Pause media before clearing DOM on Eject
  e.preventDefault();
    const activeMedia = Player.querySelector("audio, video");
    if (activeMedia) activeMedia.pause();
    Player.innerHTML = "";
    currentIndex = null;
})

Player.addEventListener("play" , (e) => {
  e.stopPropagation();
  console.log(e.target.dataset.activeKey)
} , true)

Player.addEventListener("ended" , async (e) => {
  e.stopPropagation();
  console.log(`End ${e.target.dataset.activeKey}`)
  let savedmedia = await fetchmediastack();
  if(currentIndex < savedmedia.length - 1){
    currentIndex += 1;
    let savedmedia = await fetchmediastack(mediastackkey) 
    getChilddiv(savedmedia[currentIndex]);
  }
} , true)

Backbutton.addEventListener("click" , async (e) =>{
  e.preventDefault();
  e.stopPropagation()
  let savedmedia = await fetchmediastack();
  if(currentIndex > 0){
    currentIndex -= 1;
    console.log(currentIndex)
    let savedmedia = await fetchmediastack(mediastackkey) 
    getChilddiv(savedmedia[currentIndex]);
  }
})

Forwardbutton.addEventListener("click" , async (e) =>{
  e.preventDefault();
  e.stopPropagation();
  let savedmedia = await fetchmediastack();
  if(currentIndex === null){

  }
  else {
    if(currentIndex < savedmedia.length - 1){
      currentIndex += 1;
      let savedmedia = await fetchmediastack(mediastackkey) 
      getChilddiv(savedmedia[currentIndex]);
    }
  }
})

//Element Index Finder
function indexfinder(testarray , element){
  let index;
  for(let i = 0 ; i < testarray.length ; i++){
    if(element == testarray[i]){
      index = i;
    }
  }
    return index;
}

//Fresh Array 
async function fetchmediastack(){
  let savedmedia = await localforage.getItem(mediastackkey);
  return savedmedia;
}

//Child DIVs accumulater 
function getChilddiv (mediakey){
  let key = mediakey
  let name ;
  let src ;
  let divs = document.querySelectorAll("#child > div")
  console.log(divs)
  console.log(divs[0].children[0].dataset);
  for(let i = 0 ; i < divs.length ; i++){
        let divchildproperty = divs[i].children;

        for(let j = 0 ; j < divchildproperty.length -1 ; j++){
          // console.log(divchildproperty.length)
          // console.log(divchildproperty[j].dataset.key);
          if(key == divchildproperty[j].dataset.key){
            console.log(`Key ${key} and present ${divchildproperty[j].dataset.key}`);
            console.log('match');
            name = divchildproperty[j].dataset.name;
            src = divchildproperty[j].dataset.src;
            break;
          }
        }

  }
  renderPlayer(src , name , key);
}


// 2. MAIN STAGE RENDERER (Your original if/else structure)
function renderPlayer(fileData, name, key) {
  const playeraud = document.createElement("audio");
  const playervid  = document.createElement("video");
  const player_para = document.createElement("p");
  // removebutton.textContent = "Eject";

  // Check file extension using original logic
  if (name.toLowerCase().endsWith(".mp4")) {
    Player.innerHTML = "";
    playervid.src = fileData;
    playervid.controls = true;
    playervid.width = 300;
    playervid.height = 200;
    playervid.play();
    
    // FIX 1: Attach key to track active player
    playervid.dataset.activeKey = key;

    player_para.textContent = name;
    Player.appendChild(playervid);
    Player.appendChild(player_para);
  } else {
    Player.innerHTML = "";
    playeraud.src = fileData;
    playeraud.controls = true;
    playeraud.play();
    // FIX 1: Attach key to track active player
    playeraud.dataset.activeKey = key;

    player_para.textContent = name;
    Player.appendChild(playeraud);
    Player.appendChild(player_para);
  }
}

// 3. SIDEBAR ITEM RENDERER (Your original layout)
function renderMediaItem(fileData, fileName, uniqueKey) {
  const srcfile = URL.createObjectURL(fileData);
  const mediakey = uniqueKey;
  srcarray.push(srcfile);

  const para = document.createElement("p");
  const section = document.createElement("div");

  para.textContent = fileName;
  para.classList.add("para-one");
  para.dataset.src = srcfile;
  para.dataset.name = fileName;
  para.dataset.key = mediakey;
  section.appendChild(para);

  const reset_indv = document.createElement("button");
  reset_indv.textContent = "Remove";
  section.append(reset_indv);

  // INDIVIDUAL REMOVAL
  reset_indv.addEventListener("click", async (e) => {
    e.preventDefault();
    //Array removal 
    let savedmedia = await fetchmediastack();
    let index =  indexfinder(savedmedia , mediakey)
    if(index !== -1){
      if (currentIndex !== null) {
  if (index < currentIndex) currentIndex -= 1;
  else if (index === currentIndex) currentIndex = null;
}
      savedmedia.splice(index , 1);
      mediastack = savedmedia || [] ;
      console.log(mediastack)
      await localforage.setItem(mediastackkey , mediastack);
    }

    // FIX 3: If active track in .three is deleted, stop & clear .three
    const activeMedia = Player.querySelector("audio, video");
    if (activeMedia && activeMedia.dataset.activeKey === mediakey) {
      activeMedia.pause();
      Player.innerHTML = "";

    }
    

    URL.revokeObjectURL(srcfile);
    await localforage.removeItem(mediakey);
    
    // Clean URL from tracker array
    srcarray = srcarray.filter((url) => url !== srcfile);
  
    section.remove();
  });

  childdiv.appendChild(section);
}

// 4. LOAD PERSISTENT DATA ON REFRESH
window.addEventListener("DOMContentLoaded", async () => {
  try {
    let savedmedia = await localforage.getItem(mediastackkey)
    mediastack = savedmedia || []; //imp as if in initial state array is empty it will reassign null to the array making it null instead of making array
    await localforage.setItem(mediastackkey , mediastack);
    
    for (const key of mediastack) {
      const item = await localforage.getItem(key);
      if (item) {
        renderMediaItem(item.fileData, item.name, key);
      }
    }
    console.log("Restored saved tracks from localForage!");
  } catch (err) {
    console.error("Failed to load saved tracks:", err);
  }
});

// 5. GLOBAL RESET BUTTON
resetbutton.addEventListener("click", async (e) => {
  e.preventDefault();

  // Pause active media before clearing
  const activeMedia = Player.querySelector("audio, video");
  if (activeMedia) activeMedia.pause();
  currentIndex = null;
  srcarray.forEach((item) => {
    URL.revokeObjectURL(item);
  });
  srcarray = [];
  mediastack = await localforage.getItem(mediastackkey);
  mediastack = [];
  await localforage.setItem(mediastackkey , mediastack);
  await localforage.clear();
  childdiv.innerHTML = "";
  Player.innerHTML = "";
  console.log("Database cleared. Empty!");
});

// 6. FILE UPLOAD HANDLER
input.addEventListener("change", async (e) => {
  const filelist = e.target.files;

  for (const files of filelist) {
    const lowerName = files.name.toLowerCase();
    if (!(lowerName.endsWith(".mp3") || lowerName.endsWith(".mp4"))) {
      alert("Please Select MP3 or MP4 Files");
      continue;
    }

    const uniqueKey = `track_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    await localforage.setItem(uniqueKey, {
      name: files.name,
      fileData: files
    });

    renderMediaItem(files, files.name, uniqueKey);

    mediastack.push(uniqueKey);
    // for (media of mediastack){
    //   console.log(media);
    // }

    await localforage.setItem(mediastackkey , mediastack)
  }
});