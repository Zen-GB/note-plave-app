/**
 * =========================================================
 * SCRIPT.JS - TỐI ƯU HÓA HỆ SINH THÁI PLAVE PETS
 * =========================================================
 */

// --- 1. ĐỊNH NGHĨA THƯ VIỆN PET ---
const petSpeciesLibrary = [
    { name: "Yejun", walk: "images/Yejun Sticker by gossekidd.gif", climb: "images/Yejun Sticker by gossekidd.gif", drag: "images/Yejun Sticker by gossekidd.gif" },
    { name: "Noah", walk: "images/Noah Sticker by gossekidd.gif", climb: "images/Noah Sticker by gossekidd.gif", drag: "images/Noah Sticker by gossekidd.gif" },
    { name: "Bamby", walk: "images/Bamby Sticker by gossekidd.gif", climb: "images/Bamby Sticker by gossekidd.gif", drag: "images/Bamby Sticker by gossekidd.gif" },
    { name: "Eunho", walk: "images/Eunho Sticker by gossekidd.gif", climb: "images/Eunho Sticker by gossekidd.gif", drag: "images/Eunho Sticker by gossekidd.gif" },
    { name: "Hamin", walk: "images/Hamin Sticker by gossekidd.gif", climb: "images/Hamin Sticker by gossekidd.gif", drag: "images/Hamin Sticker by gossekidd.gif" }
];

const petConfig = {
    totalPets: 5,
    baseSpeed: 1.5,
    petSize: 150,
    randomFactor: 0.5
};

let petsArray = [];
let draggedPet = null;
let isDragging = false; 
let dragStartX = 0;
let dragStartY = 0;
let notes = JSON.parse(localStorage.getItem('colorNotes')) || [];

// --- 2. CÁC HÀM TIỆN ÍCH ---
const getRandom = (min, max) => Math.random() * (max - min) + min;
const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];

// --- 3. LOGIC PET (Tạo, Di chuyển, Kéo thả) ---

function createPet() {
    const species = getRandomItem(petSpeciesLibrary);
    const petEl = document.createElement('img');
    petEl.classList.add('pet-sprite');
    petEl.alt = species.name;
    petEl.src = species.walk;
    petEl.onload = () => petEl.classList.add('loaded');
    
    setupDragEvents(petEl);
    document.body.appendChild(petEl);
    
    const ww = window.innerWidth;
    const wh = window.innerHeight;
    const size = petConfig.petSize;
    
    return {
        element: petEl,
        species: species,
        x: getRandom(0, ww - size),
        y: wh - size,
        vx: (getRandom(0, 1) > 0.5 ? 1 : -1) * petConfig.baseSpeed * getRandom(1 - petConfig.randomFactor, 1 + petConfig.randomFactor),
        vy: 0,
        currentEdge: "bottom",
        isAutoMoving: true,
        currentGifType: "walk"
    };
}

function updatePetGifAndRotation(pet) {
    let gifType = "walk";
    let rotation = "0deg";
    let scaleX = pet.vx > 0 ? 1 : -1;
    
    switch (pet.currentEdge) {
        case "bottom": gifType = "walk"; rotation = `rotate(0deg) scaleX(${scaleX})`; break;
        case "right": gifType = "climb"; rotation = `rotate(-90deg) scaleX(${pet.vy < 0 ? 1 : -1})`; break;
        case "top": gifType = "walk"; rotation = `rotate(180deg) scaleX(${pet.vx > 0 ? -1 : 1})`; break;
        case "left": gifType = "climb"; rotation = `rotate(90deg) scaleX(${pet.vy > 0 ? 1 : -1})`; break;
    }
    
    if (pet.currentGifType !== gifType) {
        pet.element.src = pet.species[gifType];
        pet.currentGifType = gifType;
    }
    pet.element.style.transform = rotation;
}

function handleCollision(pet) {
    const ww = window.innerWidth; const wh = window.innerHeight;
    const size = petConfig.petSize;
    const speed = petConfig.baseSpeed * getRandom(1 - petConfig.randomFactor, 1 + petConfig.randomFactor);
    let possibleEdges = [];
    if (pet.x <= 0) possibleEdges.push("left");
    if (pet.x + size >= ww) possibleEdges.push("right");
    if (pet.y <= 0) possibleEdges.push("top");
    if (pet.y + size >= wh) possibleEdges.push("bottom");
    
    possibleEdges = possibleEdges.filter(e => e !== pet.currentEdge);
    if (possibleEdges.length > 0) pet.currentEdge = getRandomItem(possibleEdges);
    
    switch (pet.currentEdge) {
        case "bottom": pet.vx = speed * (getRandom(0,1) > 0.5 ? 1 : -1); pet.vy = 0; break;
        case "right": pet.vx = 0; pet.vy = speed * (getRandom(0,1) > 0.5 ? 1 : -1); break;
        case "top": pet.vx = speed * (getRandom(0,1) > 0.5 ? 1 : -1); pet.vy = 0; break;
        case "left": pet.vx = 0; pet.vy = speed * (getRandom(0,1) > 0.5 ? 1 : -1); break;
    }
}

function movePet(pet) {
    if (!pet.isAutoMoving) return;
    const size = petConfig.petSize; // Lấy size từ config
    const ww = window.innerWidth;
    const wh = window.innerHeight;

    pet.x += pet.vx;
    pet.y += pet.vy;

    if (pet.currentEdge === "bottom") { pet.y = wh - size; if (pet.x + size >= ww || pet.x <= 0) handleCollision(pet); }
    else if (pet.currentEdge === "right") { pet.x = ww - size; if (pet.y + size >= wh || pet.y <= 0) handleCollision(pet); }
    else if (pet.currentEdge === "top") { pet.y = 0; if (pet.x + size >= ww || pet.x <= 0) handleCollision(pet); }
    else if (pet.currentEdge === "left") { pet.x = 0; if (pet.y + size >= wh || pet.y <= 0) handleCollision(pet); }

    pet.x = Math.max(0, Math.min(ww - size, pet.x));
    pet.y = Math.max(0, Math.min(wh - size, pet.y));

    updatePetGifAndRotation(pet);
    pet.element.style.left = pet.x + 'px';
    pet.element.style.top = pet.y + 'px';
}

function setupDragEvents(petElement) {
    petElement.onmousedown = (e) => {
        const petData = petsArray.find(p => p.element === petElement);
        if (!petData) return;
        draggedPet = petData;
        isDragging = true;
        draggedPet.isAutoMoving = false;
        draggedPet.element.src = draggedPet.species.drag;
        draggedPet.element.style.transition = "none";
        draggedPet.element.style.zIndex = "100";
        dragStartX = e.clientX - draggedPet.x;
        dragStartY = e.clientY - draggedPet.y;
    };
}

// --- 4. QUẢN LÝ GHI CHÚ & THEME ---

window.renderNotes = function() {
    const noteList = document.getElementById('noteList');
    noteList.innerHTML = '';
    notes.forEach((note, index) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${note.text}</span><span class="delete-btn" onclick="deleteNote(${index})">✕</span>`;
        noteList.appendChild(li);
    });
    localStorage.setItem('colorNotes', JSON.stringify(notes));
};

window.deleteNote = (index) => {
    notes.splice(index, 1);
    renderNotes();
};

window.changeTheme = function(value, type) {
    const mainBody = document.getElementById('mainBody');
    if (type === 'color') {
        mainBody.style.backgroundImage = 'none';
        mainBody.style.backgroundColor = value;
    } else {
        mainBody.style.backgroundImage = `url('${value}')`;
        mainBody.style.backgroundSize = 'cover';
    }
    localStorage.setItem('appTheme', JSON.stringify({ value, type }));
};

// --- 5. KHỞI CHẠY DUY NHẤT (THE ONLY ONLOAD) ---

window.onload = () => {
    const addBtn = document.getElementById('addBtn');
    const noteInput = document.getElementById('noteInput');

    // Khởi tạo Pets
    petSpeciesLibrary.forEach((species) => {
        // Gọi hàm tạo pet và truyền trực tiếp loài (species) vào
        const newPet = createPetBySpecies(species);
        petsArray.push(newPet);
    });

    function petsGameLoop() {
        petsArray.forEach(movePet);
        requestAnimationFrame(petsGameLoop);
    }
    requestAnimationFrame(petsGameLoop);

    // Sự kiện Ghi chú
    addBtn.onclick = () => {
        const text = noteInput.value.trim();
        if (text !== "") {
            notes.push({ text: text, completed: false });
            noteInput.value = '';
            renderNotes();
        }
    };

    // Load Theme & Notes
    const savedTheme = JSON.parse(localStorage.getItem('appTheme'));
    if (savedTheme) changeTheme(savedTheme.value, savedTheme.type);
    renderNotes();

    // Sự kiện Mouse toàn cục cho Kéo thả
    window.onmousemove = (e) => {
        if (isDragging && draggedPet) {
            draggedPet.x = e.clientX - dragStartX;
            draggedPet.y = e.clientY - dragStartY;
            draggedPet.element.style.left = draggedPet.x + 'px';
            draggedPet.element.style.top = draggedPet.y + 'px';
        }
    };

    window.onmouseup = () => {
        if (isDragging && draggedPet) {
            isDragging = false;
            draggedPet.element.style.zIndex = "5";
            draggedPet.isAutoMoving = true;
            draggedPet = null;
        }
    };

    function createPetBySpecies(species) {
    // Không dùng getRandomItem nữa, vì 'species' đã được truyền vào từ vòng lặp trên
    
    const petEl = document.createElement('img');
    petEl.classList.add('pet-sprite');
    petEl.alt = species.name;
    petEl.src = species.walk;
    petEl.onload = () => petEl.classList.add('loaded');
    
    setupDragEvents(petEl);
    document.body.appendChild(petEl);
    
    const ww = window.innerWidth;
    const wh = window.innerHeight;
    const size = petConfig.petSize;
    
    return {
        element: petEl,
        species: species, // Lưu đúng loài đã chọn
        x: getRandom(0, ww - size),
        y: wh - size,
        vx: (getRandom(0, 1) > 0.5 ? 1 : -1) * petConfig.baseSpeed * getRandom(1 - petConfig.randomFactor, 1 + petConfig.randomFactor),
        vy: 0,
        currentEdge: "bottom",
        isAutoMoving: true,
        currentGifType: "walk"
    };
}
};