const board = document.querySelector('.board');
const startButton = document.querySelector(".btn-start")
const modal = document.querySelector(".modal")
const startGameModal = document.querySelector(".start-game")
const gameOverModal = document.querySelector(".game-over")
const restartButton = document.querySelector(".btn-restart")

const highScoreElement = document.querySelector("#high-score")
const scoreElement = document.querySelector("#score")
const timeElement = document.querySelector("#time")

const blockHeight = 20
const blockWidth = 20

let highScore = localStorage.getItem("highScore") || 0
let score = 0
let time = `00:00`

highScoreElement.innerText = highScore

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;

let snake = [{ x: 1, y: 3 }]
let direction = 'right'

const blocks = []

// ------------------- BOARD CREATION -------------------
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div')
        block.classList.add("block")
        board.appendChild(block)
        blocks[`${row}-${col}`] = block
    }
}

// ------------------- FOOD GENERATION -------------------
function generateFood() {
    let x, y, collision
    do {
        x = Math.floor(Math.random() * rows)
        y = Math.floor(Math.random() * cols)
        collision = snake.some(seg => seg.x === x && seg.y === y)
    } while (collision)

    return { x, y }
}

let food = generateFood()


// ------------------- MAIN RENDER LOOP -------------------
function render() {

    // CLEAR OLD SNAKE APPEARANCE
    snake.forEach(seg => {
        blocks[`${seg.x}-${seg.y}`].classList.remove("fill", "snake-head")
    })

    // DRAW FOOD
    blocks[`${food.x}-${food.y}`].classList.add("food")

    let head

    if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 }
    if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 }
    if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y }
    if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y }

    // WALL COLLISION
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        endGame()
        return
    }

    // SELF COLLISION
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            endGame()
            return
        }
    }

    // FOOD EAT
    if (head.x === food.x && head.y === food.y) {
        blocks[`${food.x}-${food.y}`].classList.remove("food")
        snake.unshift(head)

        food = generateFood()
        blocks[`${food.x}-${food.y}`].classList.add("food")

        score++
        scoreElement.innerText = score

        if (score > highScore) {
            highScore = score
            localStorage.setItem("highScore", highScore.toString())
            highScoreElement.innerText = highScore
        }
    } else {
        snake.unshift(head)
        snake.pop()
    }

    // DRAW SNAKE (HEAD + BODY)
    snake.forEach((seg, index) => {
        const block = blocks[`${seg.x}-${seg.y}`]
        if (index === 0) block.classList.add("snake-head")
        else block.classList.add("fill")
    })
}


// ------------------- END GAME -------------------
function endGame() {
    clearInterval(intervalId)
    clearInterval(timerIntervalId)

    modal.style.display = "flex"
    startGameModal.style.display = "none"
    gameOverModal.style.display = "flex"
}


// ------------------- START GAME -------------------
startButton.addEventListener("click", () => {
    modal.style.display = "none"

    intervalId = setInterval(render, 150)

    timerIntervalId = setInterval(() => {
        let [min, sec] = time.split(":").map(Number)
        sec++
        if (sec === 60) { min++; sec = 0 }

        time = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
        timeElement.innerText = time
    }, 1000)
})


// ------------------- RESTART GAME -------------------
restartButton.addEventListener("click", restartGame)

function restartGame() {
    clearInterval(intervalId)
    clearInterval(timerIntervalId)

    // CLEAR SNAKE + FOOD
    snake.forEach(seg =>
        blocks[`${seg.x}-${seg.y}`].classList.remove("fill", "snake-head")
    )

    document.querySelectorAll(".food").forEach(f => f.classList.remove("food"))

    // RESET
    score = 0
    time = `00:00`
    scoreElement.innerText = score
    timeElement.innerText = time
    highScoreElement.innerText = highScore

    direction = "right"
    snake = [{ x: 1, y: 3 }]
    food = generateFood()

    modal.style.display = "none"

    intervalId = setInterval(render, 150)

    timerIntervalId = setInterval(() => {
        let [min, sec] = time.split(":").map(Number)
        sec++
        if (sec === 60) { min++; sec = 0 }

        time = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
        timeElement.innerText = time
    }, 1000)
}


// ------------------- KEYBOARD CONTROLS -------------------
addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && direction !== "down") direction = "up"
    else if (event.key === "ArrowDown" && direction !== "up") direction = "down"
    else if (event.key === "ArrowRight" && direction !== "left") direction = "right"
    else if (event.key === "ArrowLeft" && direction !== "right") direction = "left"
})


// ------------------- MOBILE SWIPE CONTROLS -------------------
let touchStartX = 0
let touchStartY = 0

let touchEndX = 0
let touchEndY = 0

const minSwipe = 30

board.addEventListener("touchstart", e => {
    const t = e.changedTouches[0]
    touchStartX = t.clientX
    touchStartY = t.clientY
})

board.addEventListener("touchend", e => {
    const t = e.changedTouches[0]
    touchEndX = t.clientX
    touchEndY = t.clientY
    detectSwipe()
})

function detectSwipe() {
    const diffX = touchEndX - touchStartX
    const diffY = touchEndY - touchStartY

    if (Math.abs(diffX) > Math.abs(diffY)) {
        if (Math.abs(diffX) > minSwipe) {
            if (diffX > 0 && direction !== "left") direction = "right"
            else if (diffX < 0 && direction !== "right") direction = "left"
        }
    } else {
        if (Math.abs(diffY) > minSwipe) {
            if (diffY > 0 && direction !== "up") direction = "down"
            else if (diffY < 0 && direction !== "down") direction = "up"
        }
    }
}
