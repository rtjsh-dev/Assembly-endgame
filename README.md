# ⚙️ Assembly Endgame

A fun React + TypeScript game where you must **guess the hidden programming word** before all programming languages are lost to **Assembly**!  
Each wrong guess eliminates a language — survive the apocalypse by guessing fast and smart 💀💻.

---

## 🧩 Features

- 🎮 Interactive **word guessing gameplay**
- 🔊 **Dynamic victory and defeat sound effects** using the Web Audio API
- 🎆 **Confetti celebration** when you win
- 💀 Each wrong guess **“destroys”** a programming language with themed farewell messages
- 🎨 Styled beautifully with **Tailwind CSS**
- 📱 Fully **responsive UI** for mobile and desktop
- ⚡ Built using **React + TypeScript + Vite**

---

## 🚀 Demo

You can play the game locally (instructions below) or visit this **link**:
```bash
https://assembly-endgame-sooty.vercel.app
```

---

## 🧠 How to Play

1. Click letters to guess the hidden word.
2. Each wrong guess destroys a programming language.
3. Guess the entire word before you lose them all!
4. Win = 🎉 Confetti celebration and victory sound  
   Lose = 💀 Dramatic defeat sound and farewell message  

---

## 🛠️ Tech Stack

- **React** (Functional Components + Hooks)
- **TypeScript**
- **Tailwind CSS**
- **Vite**
- **clsx** (for conditional styling)
- **react-confetti** (for celebration effects)
- **Web Audio API** (for sound effects)

---

## ⚙️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/assembly-endgame.git
   cd assembly-endgame
2. **Install dependencies**
   ```bash
   npm install
3. **Run Locally**
   ```bash
   npm run dev
4. **Open your browser and visit:**
   ```bash
   http://localhost:5173
   
## 🧱 Project Structure
```bash
src/
 ┣ App.tsx              # Main game logic
 ┣ languages.ts         # List of programming languages
 ┣ utils.ts             # Farewell text generator
 ┣ words.ts             # Word bank
 ┣ index.css            # Global styles (Tailwind)
 ┗ main.tsx             # Entry point
```

## 🎨 Customization
```bash
Add or remove languages in languages.ts
Change farewell messages in utils.ts
Add new words to words.ts
Modify colors or themes via Tailwind
```

Made with ❤️ by Rajesh Thapa.
