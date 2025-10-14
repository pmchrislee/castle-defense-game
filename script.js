// Game State
const gameState = {
    currentScreen: 'combat',
    playerHealth: 100,
    computerHealth: 100,
    enemy1Health: 100,
    enemy2Health: 100,
    superMoveProgress: 0,
    megaMoveProgress: 0,
    coins: 100,
    diamonds: 0,
    roundsWon: 0,
    currentWeapon: 'cannon',
    weapons: {
        cannon: { name: 'Cannon', damage: 10, cost: 0, owned: true },
        grenades: { name: 'Grenades', damage: 15, cost: 10, owned: false },
        arrows: { name: 'Arrows', damage: 8, cost: 20, owned: false },
        flamethrower: { name: 'Flamethrower', damage: 5, cost: 30, owned: false, isHold: true },
        paintBlaster: { name: 'Paint Blaster', damage: 12, cost: 40, owned: false },
        rocketship: { name: 'Rocketship', damage: 25, cost: 50, owned: false },
        dartBlaster: { name: 'Dart Blaster', damage: 400, cost: 60, owned: false },
        electricCannon: { name: 'Electric Cannon', damage: 35, cost: 70, owned: false },
        cannonBlaster: { name: 'Cannon Blaster', damage: 45, cost: 80, owned: false },
        squids: { name: 'Squids', damage: 50, cost: 90, owned: false },
        stickyGum: { name: 'Sticky Gum', damage: 60, cost: 100, owned: false },
        sprayPaint: { name: 'Spray Paint', damage: 55, cost: 0, diamondCost: 5, owned: false, isSuperweapon: true },
        airplanes: { name: 'Airplanes', damage: 100, cost: 0, diamondCost: 8, owned: false, isSuperweapon: true },
        rockFalling: { name: 'Rock Falling', damage: 25, cost: 0, diamondCost: 10, owned: false, isSuperweapon: true, isContinuous: true }
    },
    gameStats: {
        damageDealt: 0,
        cannonsFired: 0,
        enemiesDefeated: 0,
        startTime: Date.now()
    },
    isFlamethrowerActive: false,
    flamethrowerInterval: null,
    superMoveActive: false,
    superMoveType: null,
    superMoveDots: [],
    superMoveProgress: 0
};

// DOM Elements
const elements = {
    screens: {
        combat: document.getElementById('combat-screen'),
        upgrades: document.getElementById('upgrades-screen'),
        settings: document.getElementById('settings-screen'),
        victory: document.getElementById('victory-screen')
    },
    healthBars: {
        player: document.querySelector('.player-health'),
        computer: document.querySelector('.computer-health'),
        enemy1: document.querySelector('[data-enemy="1"] .enemy-health'),
        enemy2: document.querySelector('[data-enemy="2"] .enemy-health')
    },
    superMoveBar: document.querySelector('.super-move-fill'),
    megaMoveBar: document.querySelector('.mega-move-fill'),
    shootBtn: document.getElementById('shoot-btn'),
    navItems: document.querySelectorAll('.nav-item'),
    weaponItems: document.querySelectorAll('.weapon-item'),
    backBtn: document.getElementById('back-btn'),
    screenTitle: document.getElementById('screen-title'),
    playAgainBtn: document.getElementById('play-again-btn'),
    coinCount: document.getElementById('coin-count'),
    diamondCount: document.getElementById('diamond-count'),
    rewardCoins: document.getElementById('reward-coins'),
    currentWeaponDisplay: document.getElementById('current-weapon-display'),
    prevWeaponBtn: document.getElementById('prev-weapon'),
    nextWeaponBtn: document.getElementById('next-weapon')
};

// Initialize Game
function initGame() {
    loadGameData();
    updateHealthBars();
    updateSuperMoveBar();
    updateMegaMoveBar();
    updateCoinDisplay();
    updateDiamondDisplay();
    setupEventListeners();
    startComputerAI();
    updateWeaponDisplay();
    updateCurrentWeaponDisplay();
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', () => {
            const screen = item.dataset.screen;
            if (screen === 'combat') {
                switchScreen('combat');
            } else if (screen === 'upgrades') {
                switchScreen('upgrades');
            } else if (screen === 'settings') {
                switchScreen('settings');
            }
        });
    });

    // Shoot button
    elements.shootBtn.addEventListener('click', handleShoot);
    elements.shootBtn.addEventListener('mousedown', handleFlamethrowerStart);
    elements.shootBtn.addEventListener('mouseup', handleFlamethrowerEnd);
    elements.shootBtn.addEventListener('mouseleave', handleFlamethrowerEnd);

    // Touch events for mobile
    elements.shootBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleFlamethrowerStart();
    });
    elements.shootBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        handleFlamethrowerEnd();
    });

    // Weapon purchases
    elements.weaponItems.forEach(item => {
        item.addEventListener('click', () => {
            const weapon = item.dataset.weapon;
            // Convert kebab-case to camelCase for weapon names
            const weaponName = convertToCamelCase(weapon);
            purchaseWeapon(weaponName);
        });
    });

    // Enemy clicks
    document.querySelectorAll('.octopus').forEach(octopus => {
        octopus.addEventListener('click', () => {
            const enemyId = octopus.dataset.enemy;
            attackEnemy(enemyId);
        });
    });

    // Castle clicks for rock falling
    document.querySelectorAll('.castle-container').forEach(castle => {
        castle.addEventListener('click', (e) => {
            if (gameState.currentWeapon === 'rockFalling') {
                handleRockFallingClick(e, castle);
            }
        });
    });

    // Back button
    elements.backBtn.addEventListener('click', () => {
        switchScreen('combat');
    });

    // Play again button
    elements.playAgainBtn.addEventListener('click', () => {
        resetGame();
    });

    // Clear save data button
    document.getElementById('clear-save-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all save data? This cannot be undone!')) {
            clearGameData();
            alert('Save data cleared! The game has been reset to default values.');
        }
    });

    // Weapon switching
    elements.prevWeaponBtn.addEventListener('click', () => {
        switchToPreviousWeapon();
    });
    elements.nextWeaponBtn.addEventListener('click', () => {
        switchToNextWeapon();
    });
}

// Screen Management
function switchScreen(screen) {
    // Hide all screens
    Object.values(elements.screens).forEach(s => s.classList.remove('active'));
    
    // Show target screen
    if (elements.screens[screen]) {
        elements.screens[screen].classList.add('active');
    }

    // Update navigation
    elements.navItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.screen === screen) {
            item.classList.add('active');
        }
    });

    // Update title
    elements.screenTitle.textContent = screen.charAt(0).toUpperCase() + screen.slice(1);
    
    gameState.currentScreen = screen;
}

// Shooting Logic
function handleShoot() {
    if (gameState.currentWeapon === 'flamethrower') {
        return; // Flamethrower is handled by hold events
    }
    
    if (gameState.currentWeapon === 'rockFalling') {
        return; // Rock falling is handled by click events
    }
    
    performShoot();
}

function performShoot() {
    const weapon = gameState.weapons[gameState.currentWeapon];
    if (!weapon.owned) return;

    // Add shoot animation
    elements.shootBtn.classList.add('shoot-animation');
    setTimeout(() => {
        elements.shootBtn.classList.remove('shoot-animation');
    }, 300);

    // Calculate damage
    let damage = weapon.damage;
    
    // Apply damage to computer castle
    gameState.computerHealth -= damage;
    gameState.gameStats.damageDealt += damage;
    gameState.gameStats.cannonsFired++;
    
    // Update super move progress
    gameState.superMoveProgress += 2;
    if (gameState.superMoveProgress >= 100) {
        gameState.superMoveProgress = 100;
    }

    // Update mega move progress
    gameState.megaMoveProgress += 1;
    if (gameState.megaMoveProgress >= 100) {
        gameState.megaMoveProgress = 100;
    }

    updateHealthBars();
    updateSuperMoveBar();
    updateMegaMoveBar();
    
    // Check for victory
    if (gameState.computerHealth <= 0) {
        showVictory();
    }
}

// Flamethrower Logic
function handleFlamethrowerStart() {
    if (gameState.currentWeapon !== 'flamethrower' || !gameState.weapons.flamethrower.owned) {
        return;
    }
    
    if (gameState.isFlamethrowerActive) return;
    
    gameState.isFlamethrowerActive = true;
    elements.shootBtn.classList.add('flamethrower-active');
    
    // Start continuous damage
    gameState.flamethrowerInterval = setInterval(() => {
        if (gameState.isFlamethrowerActive) {
            const weapon = gameState.weapons.flamethrower;
            gameState.computerHealth -= weapon.damage;
            gameState.gameStats.damageDealt += weapon.damage;
            gameState.gameStats.cannonsFired++;
            
            gameState.superMoveProgress += 1;
            if (gameState.superMoveProgress >= 100) {
                gameState.superMoveProgress = 100;
            }
            
            updateHealthBars();
            updateSuperMoveBar();
            
            if (gameState.computerHealth <= 0) {
                showVictory();
            }
        }
    }, 200);
}

function handleFlamethrowerEnd() {
    if (gameState.currentWeapon !== 'flamethrower') return;
    
    gameState.isFlamethrowerActive = false;
    elements.shootBtn.classList.remove('flamethrower-active');
    
    if (gameState.flamethrowerInterval) {
        clearInterval(gameState.flamethrowerInterval);
        gameState.flamethrowerInterval = null;
    }
}

// Enemy Attack
function attackEnemy(enemyId) {
    const weapon = gameState.weapons[gameState.currentWeapon];
    if (!weapon.owned) return;

    let damage = weapon.damage;
    
    if (enemyId === '1') {
        gameState.enemy1Health -= damage;
        if (gameState.enemy1Health <= 0) {
            gameState.enemy1Health = 0;
            gameState.gameStats.enemiesDefeated++;
        }
    } else if (enemyId === '2') {
        gameState.enemy2Health -= damage;
        if (gameState.enemy2Health <= 0) {
            gameState.enemy2Health = 0;
            gameState.gameStats.enemiesDefeated++;
        }
    }
    
    gameState.gameStats.damageDealt += damage;
    gameState.gameStats.cannonsFired++;
    
    // Update super move progress
    gameState.superMoveProgress += 2;
    if (gameState.superMoveProgress >= 100) {
        gameState.superMoveProgress = 100;
    }

    updateHealthBars();
    updateSuperMoveBar();
}

// Super Move
function useSuperMove() {
    if (gameState.superMoveProgress < 100) return;
    
    // 1000 cannons attack
    const damage = 1000;
    gameState.computerHealth -= damage;
    gameState.gameStats.damageDealt += damage;
    gameState.gameStats.cannonsFired += 1000;
    
    // Reset super move
    gameState.superMoveProgress = 0;
    
    updateHealthBars();
    updateSuperMoveBar();
    
    if (gameState.computerHealth <= 0) {
        showVictory();
    }
}

// Mega Move
function useMegaMove() {
    if (gameState.megaMoveProgress < 100) return;
    
    // 5000 cannons attack
    const damage = 5000;
    gameState.computerHealth -= damage;
    gameState.gameStats.damageDealt += damage;
    gameState.gameStats.cannonsFired += 5000;
    
    // Reset mega move
    gameState.megaMoveProgress = 0;
    
    updateHealthBars();
    updateMegaMoveBar();
    
    if (gameState.computerHealth <= 0) {
        showVictory();
    }
}

// Computer AI
function startComputerAI() {
    setInterval(() => {
        if (gameState.currentScreen === 'combat' && gameState.computerHealth > 0 && gameState.playerHealth > 0) {
            // Computer attacks player
            const damage = Math.random() * 15 + 5; // 5-20 damage
            gameState.playerHealth -= damage;
            
            if (gameState.playerHealth <= 0) {
                gameState.playerHealth = 0;
                showGameOver();
            }
            
            updateHealthBars();
        }
    }, 2000);
}

// Utility function to convert kebab-case to camelCase
function convertToCamelCase(str) {
    return str.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
}

// Weapon System
function purchaseWeapon(weaponName) {
    const weapon = gameState.weapons[weaponName];
    if (!weapon || weapon.owned) {
        return;
    }
    
    // Check if it's a superweapon (uses diamonds)
    if (weapon.isSuperweapon) {
        if (gameState.diamonds < weapon.diamondCost) {
            return;
        }
        gameState.diamonds -= weapon.diamondCost;
        updateDiamondDisplay();
    } else {
        // Regular weapon (uses coins)
        if (gameState.coins < weapon.cost) {
            return;
        }
        gameState.coins -= weapon.cost;
        updateCoinDisplay();
    }
    
    weapon.owned = true;
    gameState.currentWeapon = weaponName;
    
    updateWeaponDisplay();
    updateShootButton();
    autoSave();
}

function updateWeaponDisplay() {
    elements.weaponItems.forEach(item => {
        const weaponName = convertToCamelCase(item.dataset.weapon);
        const weapon = gameState.weapons[weaponName];
        
        if (weapon.owned) {
            item.style.opacity = '0.8';
            item.style.cursor = 'pointer';
            item.style.border = '2px solid #4CAF50';
        } else if (weapon.isSuperweapon && gameState.diamonds < weapon.diamondCost) {
            item.style.opacity = '0.4';
            item.style.cursor = 'not-allowed';
            item.style.border = '2px solid transparent';
        } else if (!weapon.isSuperweapon && gameState.coins < weapon.cost) {
            item.style.opacity = '0.4';
            item.style.cursor = 'not-allowed';
            item.style.border = '2px solid transparent';
        } else {
            item.style.opacity = '1';
            item.style.cursor = 'pointer';
            item.style.border = '2px solid transparent';
        }
    });
}

function updateShootButton() {
    const weapon = gameState.weapons[gameState.currentWeapon];
    elements.shootBtn.textContent = weapon.name;
    
    if (weapon.isHold) {
        elements.shootBtn.textContent += ' (Hold)';
    }
}

// Weapon Switching
function getOwnedWeapons() {
    return Object.keys(gameState.weapons).filter(weaponName => 
        gameState.weapons[weaponName].owned
    );
}

function switchToNextWeapon() {
    const ownedWeapons = getOwnedWeapons();
    if (ownedWeapons.length <= 1) return;
    
    const currentIndex = ownedWeapons.indexOf(gameState.currentWeapon);
    const nextIndex = (currentIndex + 1) % ownedWeapons.length;
    gameState.currentWeapon = ownedWeapons[nextIndex];
    
    updateCurrentWeaponDisplay();
    updateShootButton();
    autoSave();
}

function switchToPreviousWeapon() {
    const ownedWeapons = getOwnedWeapons();
    if (ownedWeapons.length <= 1) return;
    
    const currentIndex = ownedWeapons.indexOf(gameState.currentWeapon);
    const prevIndex = currentIndex === 0 ? ownedWeapons.length - 1 : currentIndex - 1;
    gameState.currentWeapon = ownedWeapons[prevIndex];
    
    updateCurrentWeaponDisplay();
    updateShootButton();
    autoSave();
}

function updateCurrentWeaponDisplay() {
    const weapon = gameState.weapons[gameState.currentWeapon];
    const weaponIcons = {
        cannon: '🔫',
        grenades: '💣',
        arrows: '🏹',
        flamethrower: '🔥',
        paintBlaster: '🎨',
        rocketship: '🚀',
        dartBlaster: '🎯',
        electricCannon: '⚡',
        cannonBlaster: '💥',
        squids: '🦑',
        stickyGum: '🍯',
        sprayPaint: '🎨',
        airplanes: '✈️',
        rockFalling: '🪨'
    };
    
    elements.currentWeaponDisplay.innerHTML = `
        <span class="weapon-icon">${weaponIcons[gameState.currentWeapon] || '🔫'}</span>
        <span class="weapon-name">${weapon.name}</span>
    `;
}

// Rock Falling Mechanics
function handleRockFallingClick(event, castle) {
    if (gameState.currentWeapon !== 'rockFalling' || !gameState.weapons.rockFalling.owned) {
        return;
    }
    
    const weapon = gameState.weapons.rockFalling;
    let damage = weapon.damage;
    
    // Check if clicking on player castle or computer castle
    const isPlayerCastle = castle.querySelector('.player-health');
    const isComputerCastle = castle.querySelector('.computer-health');
    
    if (isPlayerCastle) {
        // Clicking on own castle damages player
        gameState.playerHealth -= damage;
        gameState.gameStats.damageDealt += damage;
        showRockFallingEffect(event, 'self-damage');
    } else if (isComputerCastle) {
        // Clicking on computer castle damages computer
        gameState.computerHealth -= damage;
        gameState.gameStats.damageDealt += damage;
        showRockFallingEffect(event, 'enemy-damage');
    }
    
    gameState.gameStats.cannonsFired++;
    
    // Update super move progress
    gameState.superMoveProgress += 2;
    if (gameState.superMoveProgress >= 100) {
        gameState.superMoveProgress = 100;
    }
    
    updateHealthBars();
    updateSuperMoveBar();
    
    // Check for victory or game over
    if (gameState.computerHealth <= 0) {
        showVictory();
    } else if (gameState.playerHealth <= 0) {
        showGameOver();
    }
}

function showRockFallingEffect(event, type) {
    const rock = document.createElement('div');
    rock.textContent = '🪨';
    rock.style.position = 'fixed';
    rock.style.left = event.clientX + 'px';
    rock.style.top = '0px';
    rock.style.fontSize = '24px';
    rock.style.zIndex = '1000';
    rock.style.pointerEvents = 'none';
    rock.style.color = type === 'self-damage' ? '#FF5722' : '#4CAF50';
    
    document.body.appendChild(rock);
    
    // Animate rock falling
    let position = 0;
    const fallInterval = setInterval(() => {
        position += 10;
        rock.style.top = position + 'px';
        
        if (position > window.innerHeight) {
            clearInterval(fallInterval);
            document.body.removeChild(rock);
        }
    }, 50);
}

// Health and UI Updates
function updateHealthBars() {
    elements.healthBars.player.style.width = `${Math.max(0, gameState.playerHealth)}%`;
    elements.healthBars.computer.style.width = `${Math.max(0, gameState.computerHealth)}%`;
    elements.healthBars.enemy1.style.width = `${Math.max(0, gameState.enemy1Health)}%`;
    elements.healthBars.enemy2.style.width = `${Math.max(0, gameState.enemy2Health)}%`;
    
    // Add damaged class when health is low
    if (gameState.playerHealth < 30) {
        elements.healthBars.player.classList.add('damaged');
    } else {
        elements.healthBars.player.classList.remove('damaged');
    }
    
    if (gameState.computerHealth < 30) {
        elements.healthBars.computer.classList.add('damaged');
    } else {
        elements.healthBars.computer.classList.remove('damaged');
    }
}

function updateSuperMoveBar() {
    elements.superMoveBar.style.width = `${gameState.superMoveProgress}%`;
    
    // Enable super move when full
    if (gameState.superMoveProgress >= 100) {
        elements.shootBtn.addEventListener('click', handleSuperMoveActivation);
        elements.shootBtn.style.background = 'linear-gradient(135deg, #2196F3, #03DAC6)';
        elements.shootBtn.textContent = 'SUPER MOVE!';
    } else {
        elements.shootBtn.removeEventListener('click', handleSuperMoveActivation);
        elements.shootBtn.style.background = 'linear-gradient(135deg, #2196F3, #1976D2)';
        updateShootButton();
    }
}

function updateMegaMoveBar() {
    elements.megaMoveBar.style.width = `${gameState.megaMoveProgress}%`;
    
    // Enable mega move when full
    if (gameState.megaMoveProgress >= 100) {
        elements.shootBtn.addEventListener('click', useMegaMove);
        elements.shootBtn.style.background = 'linear-gradient(135deg, #FF5722, #FF9800)';
        elements.shootBtn.textContent = 'MEGA MOVE!';
    } else if (gameState.superMoveProgress < 100) {
        elements.shootBtn.removeEventListener('click', useMegaMove);
        elements.shootBtn.style.background = 'linear-gradient(135deg, #2196F3, #1976D2)';
        updateShootButton();
    }
}

function updateCoinDisplay() {
    elements.coinCount.textContent = gameState.coins;
}

function updateDiamondDisplay() {
    elements.diamondCount.textContent = gameState.diamonds;
}

function showDiamondReward(amount) {
    // Create a temporary notification for diamond reward
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '50%';
    notification.style.left = '50%';
    notification.style.transform = 'translate(-50%, -50%)';
    notification.style.background = 'rgba(0, 191, 255, 0.9)';
    notification.style.color = 'white';
    notification.style.padding = '20px';
    notification.style.borderRadius = '10px';
    notification.style.fontSize = '18px';
    notification.style.fontWeight = 'bold';
    notification.style.zIndex = '10000';
    notification.style.border = '2px solid #00BFFF';
    notification.innerHTML = `💎 +${amount} Diamonds!`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        document.body.removeChild(notification);
    }, 3000);
}

// Victory/Game Over
function showVictory() {
    // Award coins for victory
    const coinReward = 50;
    gameState.coins += coinReward;
    elements.rewardCoins.textContent = `+${coinReward}`;
    
    // Track rounds won and award diamonds
    gameState.roundsWon++;
    if (gameState.roundsWon % 7 === 0) {
        const diamondReward = 10;
        gameState.diamonds += diamondReward;
        updateDiamondDisplay();
        
        // Show diamond reward notification
        showDiamondReward(diamondReward);
    }
    
    updateVictoryStats();
    updateCoinDisplay();
    autoSave();
    switchScreen('victory');
}

function showGameOver() {
    // Could add a game over screen here
    alert('Game Over! The computer defeated you!');
    resetGame();
}

function updateVictoryStats() {
    const timeElapsed = Math.floor((Date.now() - gameState.gameStats.startTime) / 1000);
    const minutes = Math.floor(timeElapsed / 60);
    const seconds = timeElapsed % 60;
    
    document.getElementById('damage-dealt').textContent = gameState.gameStats.damageDealt.toLocaleString();
    document.getElementById('cannons-fired').textContent = gameState.gameStats.cannonsFired;
    document.getElementById('enemies-defeated').textContent = gameState.gameStats.enemiesDefeated;
    document.getElementById('time-survived').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function resetGame() {
    gameState.playerHealth = 100;
    gameState.computerHealth = 100;
    gameState.enemy1Health = 100;
    gameState.enemy2Health = 100;
    gameState.superMoveProgress = 0;
    gameState.megaMoveProgress = 0;
    gameState.gameStats = {
        damageDealt: 0,
        cannonsFired: 0,
        enemiesDefeated: 0,
        startTime: Date.now()
    };
    
    updateHealthBars();
    updateSuperMoveBar();
    updateMegaMoveBar();
    switchScreen('combat');
}

// Super Move System
function handleSuperMoveActivation() {
    if (gameState.superMoveProgress < 100) return;
    
    // Activate super move based on current weapon
    const weaponType = gameState.currentWeapon;
    if (weaponType === 'flamethrower' || weaponType === 'grenades' || 
        weaponType === 'rocketship' || weaponType === 'dartBlaster' || 
        weaponType === 'arrows' || weaponType === 'paintBlaster') {
        activateSuperMove(weaponType);
    } else {
        // Default super move for other weapons
        useSuperMove();
    }
}

function activateSuperMove(weaponType) {
    if (gameState.superMoveActive) return;
    
    gameState.superMoveActive = true;
    gameState.superMoveType = weaponType;
    gameState.superMoveProgress = 0;
    
    // Create super move dots based on weapon type
    createSuperMoveDots(weaponType);
    
    // Add click listener for super move completion
    document.addEventListener('click', handleSuperMoveClick);
    document.addEventListener('mousemove', handleSuperMoveMouseMove);
}

function createSuperMoveDots(weaponType) {
    const dotCount = getSuperMoveDotCount(weaponType);
    const dotIcon = getSuperMoveDotIcon(weaponType);
    
    gameState.superMoveDots = [];
    
    for (let i = 0; i < dotCount; i++) {
        const dot = {
            id: i,
            x: Math.random() * (window.innerWidth - 40),
            y: Math.random() * (window.innerHeight - 40),
            collected: false,
            element: null
        };
        
        gameState.superMoveDots.push(dot);
        createDotElement(dot, dotIcon);
    }
}

function getSuperMoveDotCount(weaponType) {
    const dotCounts = {
        flamethrower: 5,
        grenades: 8,
        rocketship: 7,
        dartBlaster: 10,
        arrows: 77,
        paintBlaster: 6
    };
    return dotCounts[weaponType] || 5;
}

function getSuperMoveDotIcon(weaponType) {
    const icons = {
        flamethrower: '🔥',
        grenades: '💣',
        rocketship: '🚀',
        dartBlaster: '🎯',
        arrows: '🏹',
        paintBlaster: '🎨'
    };
    return icons[weaponType] || '⭐';
}

function createDotElement(dot, icon) {
    const dotElement = document.createElement('div');
    dotElement.className = 'super-move-dot';
    dotElement.style.position = 'fixed';
    dotElement.style.left = dot.x + 'px';
    dotElement.style.top = dot.y + 'px';
    dotElement.style.width = '30px';
    dotElement.style.height = '30px';
    dotElement.style.background = 'rgba(255, 255, 255, 0.9)';
    dotElement.style.borderRadius = '50%';
    dotElement.style.display = 'flex';
    dotElement.style.alignItems = 'center';
    dotElement.style.justifyContent = 'center';
    dotElement.style.fontSize = '16px';
    dotElement.style.cursor = 'pointer';
    dotElement.style.zIndex = '1000';
    dotElement.style.border = '2px solid #FFD700';
    dotElement.style.boxShadow = '0 0 10px rgba(255, 215, 0, 0.5)';
    dotElement.textContent = icon;
    
    dotElement.addEventListener('click', () => collectDot(dot.id));
    
    document.body.appendChild(dotElement);
    dot.element = dotElement;
}

function collectDot(dotId) {
    const dot = gameState.superMoveDots.find(d => d.id === dotId);
    if (!dot || dot.collected) return;
    
    dot.collected = true;
    dot.element.style.opacity = '0.3';
    dot.element.style.transform = 'scale(0.5)';
    
    gameState.superMoveProgress++;
    
    // Check if all dots are collected
    if (gameState.superMoveProgress >= gameState.superMoveDots.length) {
        completeSuperMove();
    }
}

function handleSuperMoveClick(event) {
    if (!gameState.superMoveActive) return;
    
    // For paint blaster, check if clicking in a straight line
    if (gameState.superMoveType === 'paintBlaster') {
        // This would need more complex logic for straight line detection
        // For now, just collect dots normally
    }
}

function handleSuperMoveMouseMove(event) {
    if (!gameState.superMoveActive) return;
    
    // For arrows, check if mouse is moving rapidly (shaking)
    if (gameState.superMoveType === 'arrows') {
        // This would need to track mouse movement speed
        // For now, just collect dots normally
    }
}

function completeSuperMove() {
    const damage = getSuperMoveDamage(gameState.superMoveType);
    
    // Apply damage
    gameState.computerHealth -= damage;
    gameState.gameStats.damageDealt += damage;
    gameState.gameStats.cannonsFired += getSuperMoveShotCount(gameState.superMoveType);
    
    // Clean up
    gameState.superMoveDots.forEach(dot => {
        if (dot.element) {
            document.body.removeChild(dot.element);
        }
    });
    
    gameState.superMoveDots = [];
    gameState.superMoveActive = false;
    gameState.superMoveType = null;
    gameState.superMoveProgress = 0;
    
    // Reset super move bar
    gameState.superMoveProgress = 0;
    
    // Remove event listeners
    document.removeEventListener('click', handleSuperMoveClick);
    document.removeEventListener('mousemove', handleSuperMoveMouseMove);
    
    updateHealthBars();
    updateSuperMoveBar();
    
    if (gameState.computerHealth <= 0) {
        showVictory();
    }
}

function getSuperMoveDamage(weaponType) {
    const damages = {
        flamethrower: 50,
        grenades: 50,
        rocketship: 100,
        dartBlaster: 30,
        arrows: 277,
        paintBlaster: 50
    };
    return damages[weaponType] || 50;
}

function getSuperMoveShotCount(weaponType) {
    const shotCounts = {
        flamethrower: 1,
        grenades: 1,
        rocketship: 7,
        dartBlaster: 1,
        arrows: 77,
        paintBlaster: 1
    };
    return shotCounts[weaponType] || 1;
}

// Save System
function saveGameData() {
    const gameData = {
        coins: gameState.coins,
        diamonds: gameState.diamonds,
        roundsWon: gameState.roundsWon,
        currentWeapon: gameState.currentWeapon,
        weapons: gameState.weapons,
        gameStats: gameState.gameStats
    };
    
    try {
        localStorage.setItem('castleDefenseGame', JSON.stringify(gameData));
        console.log('Game data saved successfully');
    } catch (error) {
        console.error('Failed to save game data:', error);
    }
}

function loadGameData() {
    try {
        const savedData = localStorage.getItem('castleDefenseGame');
        if (savedData) {
            const gameData = JSON.parse(savedData);
            
            // Restore game state
            gameState.coins = gameData.coins || 100;
            gameState.diamonds = gameData.diamonds || 0;
            gameState.roundsWon = gameData.roundsWon || 0;
            gameState.currentWeapon = gameData.currentWeapon || 'cannon';
            
            // Restore weapons
            if (gameData.weapons) {
                Object.keys(gameData.weapons).forEach(weaponName => {
                    if (gameState.weapons[weaponName]) {
                        gameState.weapons[weaponName].owned = gameData.weapons[weaponName].owned || false;
                    }
                });
            }
            
            // Restore game stats
            if (gameData.gameStats) {
                gameState.gameStats = {
                    damageDealt: gameData.gameStats.damageDealt || 0,
                    cannonsFired: gameData.gameStats.cannonsFired || 0,
                    enemiesDefeated: gameData.gameStats.enemiesDefeated || 0,
                    startTime: Date.now()
                };
            }
            
            console.log('Game data loaded successfully');
        }
    } catch (error) {
        console.error('Failed to load game data:', error);
    }
}

function clearGameData() {
    try {
        localStorage.removeItem('castleDefenseGame');
        console.log('Game data cleared');
        // Reset to default values
        gameState.coins = 100;
        gameState.diamonds = 0;
        gameState.roundsWon = 0;
        gameState.currentWeapon = 'cannon';
        
        // Reset all weapons to not owned except cannon
        Object.keys(gameState.weapons).forEach(weaponName => {
            gameState.weapons[weaponName].owned = weaponName === 'cannon';
        });
        
        // Reset game stats
        gameState.gameStats = {
            damageDealt: 0,
            cannonsFired: 0,
            enemiesDefeated: 0,
            startTime: Date.now()
        };
        
        // Update displays
        updateCoinDisplay();
        updateDiamondDisplay();
        updateWeaponDisplay();
        updateCurrentWeaponDisplay();
        
    } catch (error) {
        console.error('Failed to clear game data:', error);
    }
}

// Auto-save functions
function autoSave() {
    saveGameData();
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', initGame);
