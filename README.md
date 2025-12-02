🎮 **Netflix Series Memory Card Game**

A simple, responsive memory card-matching game built using HTML, CSS, and JavaScript, featuring Netflix-series themed cards.
Players flip two cards at a time and try to match all pairs using the fewest moves possible.

🚀 **Features**
🃏 **Memory Game Mechanics**

Flip cards to reveal Netflix series images.

Match identical pairs to keep them face-up.

Non-matching cards automatically flip back.

Game automatically shuffles cards on every start.

📱 **Responsive Layout**

Fully responsive grid (4×n, 3×n, or 2×n depending on screen size).

Supports desktop, tablet, and mobile screens.

🔁 **Restart Functionality**

Restart button resets the game.

Random shuffle is applied on every restart.

🎯 **Move Counter & Scoring System**

The game counts every attempt to match a pair.

Score is awarded based on performance:

Total Moves	Points Awarded
0–5	  ⭐ 10 points
6–10	⭐ 5 points
> 10	⭐ 2 points

🏆 **Win Message**

Displays a custom toast-style win message showing:

Total Moves

Points Earned

📂 **Project Structure**

project-folder/
│
├── index.html
├── style.css        → Styling for the game (rectangular card deck look)
├── main.js          → Game logic (flip, match, shuffle, scoring)
└── README.md        → Project documentation

🧩 **How It Works**
1️⃣ **Game Board**

Cards are arranged inside a grid and each card has:

.out-img → Netflix icon (back of card)

.in-img → Actual series image (front of card)

.series → Card wrapper element

2️⃣ **CSS Flip Animation**

Cards flip using CSS 3D transform by toggling the .is-flipped class.

3️⃣ **Matching Logic**

First click flips firstCard

Second click flips secondCard

Logic checks if both keys match (from data-card or image name)

Match stays flipped; otherwise both unflip

4️⃣ **Scoring**

Move counter increments after each pair attempt

Score calculated at win:

≤ 5 moves → 10 points

6–10 moves → 5 points

>10 moves → 2 points

🛠️ Setup & Usage

Download or clone the project.

Ensure all three main files are present:

index.html

style.css

main.js

Open index.html in any browser.

**Play the game!**
