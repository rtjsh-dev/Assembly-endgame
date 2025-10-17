import { useState, useEffect } from "react";
import { languages } from "./languages";
import { getFarewellText } from "./utils";
import clsx from "clsx";
import { words } from "./words";
import ReactConfetti from "react-confetti";

interface WindowSize {
  width: number
  height: number
}

interface AudioNote{
  freq: number
  duration: number
  harmony?: number[]
}
const App = () => {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [CurrentWord, setCurrentWord] = useState<string>("");
  const [ClickedLetter, setClickedLetter] = useState<string []>([]);
  const [showFarewell, setShowFarewell] = useState<boolean>(false);
  const [showEncouragement, setShowEncouragement] = useState<boolean>(false);
  const [lastWrongGuessCount, setLastWrongGuessCount] = useState<number>(0);

  const LetterHandler = (ch: string) => {
    setClickedLetter((prev: string[]) => {
      if (prev.includes(ch)) return prev;
      const next = [...prev, ch];
      console.log(next);

      // Check if this is a wrong guess
      if (CurrentWord && !CurrentWord.includes(ch)) {
        setShowFarewell(true);
        setShowEncouragement(false);
      } else {
        // Correct guess - show encouragement if there were previous wrong guesses
        const currentWrongCount = prev.filter(letter => !CurrentWord.includes(letter)).length;
        if (currentWrongCount > 0) {
          setShowEncouragement(true);
          setShowFarewell(false);
        } else {
          setShowFarewell(false);
          setShowEncouragement(false);
        }
      }

      return next;
    });
  };

  const RandomWord = () => {
    const RandomIndex:number = Math.floor(Math.random() * words.length);
    const randomWord: string = words[RandomIndex];
    console.log(randomWord);
    setCurrentWord(randomWord);
    setClickedLetter([]);
  };

  useEffect(() => {
    RandomWord();
  }, []);
  const isWordGuessed:boolean = CurrentWord.split("").every((letter) =>
    ClickedLetter.includes(letter)
  );
  const isCorrectLetter = (ch: string):boolean => CurrentWord.includes(ch);
  const wrongGuessCount = ClickedLetter.filter(
    (letter) => !CurrentWord.includes(letter)
  ).length;

  // Play sound when game is won
  useEffect(() => {
    if (isWordGuessed) {
      // Create audio context and play a celebration sound
      const audioContext = new (window.AudioContext || 
        (window as any).webkitAudioContext)();

      const playWinSound = () => {
        // Extended celebratory melody - victory fanfare
        const melody = [
          { freq: 523.25, duration: 300 }, // C5
          { freq: 659.25, duration: 300 }, // E5
          { freq: 783.99, duration: 300 }, // G5
          { freq: 1046.5, duration: 400 }, // C6 (hold longer)
          { freq: 783.99, duration: 200 }, // G5
          { freq: 1046.5, duration: 200 }, // C6
          { freq: 1318.51, duration: 300 }, // E6
          { freq: 1046.5, duration: 600 }, // C6 (finale - hold longest)
          // Add some celebratory chords
          { freq: 523.25, duration: 800, harmony: [659.25, 783.99] }, // C major chord
        ];

        let currentTime = 0;

        melody.forEach((note) => {
          setTimeout(() => {
            // Main note
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(
              note.freq,
              audioContext.currentTime
            );
            oscillator.type = "triangle";

            gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + note.duration / 1000
            );

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + note.duration / 1000);

            // Add harmony notes if specified
            if (note.harmony) {
              note.harmony.forEach((harmonyFreq, harmonyIndex) => {
                setTimeout(() => {
                  const harmonyOsc = audioContext.createOscillator();
                  const harmonyGain = audioContext.createGain();

                  harmonyOsc.connect(harmonyGain);
                  harmonyGain.connect(audioContext.destination);

                  harmonyOsc.frequency.setValueAtTime(
                    harmonyFreq,
                    audioContext.currentTime
                  );
                  harmonyOsc.type = "triangle";

                  harmonyGain.gain.setValueAtTime(
                    0.15,
                    audioContext.currentTime
                  );
                  harmonyGain.gain.exponentialRampToValueAtTime(
                    0.01,
                    audioContext.currentTime + note.duration / 1000
                  );

                  harmonyOsc.start(audioContext.currentTime);
                  harmonyOsc.stop(
                    audioContext.currentTime + note.duration / 1000
                  );
                }, harmonyIndex * 50); // Slight delay for richer sound
              });
            }
          }, currentTime);

          currentTime += note.duration + 100; // Small gap between notes
        });
      };

      playWinSound();
    }
  }, [isWordGuessed]);



  // Update lastWrongGuessCount when wrongGuessCount changes
  useEffect(() => {
    if (wrongGuessCount > lastWrongGuessCount) {
      setLastWrongGuessCount(wrongGuessCount);
    }
  }, [wrongGuessCount, lastWrongGuessCount]);

  const youAreWrong = wrongGuessCount >= languages.length - 1;
  const isGameOver = youAreWrong || isWordGuessed;

    // Play sound when game is lost
  useEffect(() => {
    if (youAreWrong && isGameOver) {
      // Create audio context and play a defeat sound
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      const playLoseSound = () => {
        const melody = [
          { freq: 523.25, duration: 400 }, // C5
          { freq: 466.16, duration: 400 }, // Bb4
          { freq: 415.3, duration: 400 }, // Ab4
          { freq: 369.99, duration: 500 }, // F#4
          { freq: 311.13, duration: 600 }, // Eb4
          { freq: 277.18, duration: 800 }, // C#4 
          // Final dramatic chord - minor chord
          { freq: 220.0, duration: 1200, harmony: [261.63, 311.13] }, // A minor chord (A3, C4, Eb4)
        ];

        let currentTime = 0;

        melody.forEach((note: AudioNote) => {
          setTimeout(() => {
            // Main note with darker tone
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(
              note.freq,
              audioContext.currentTime
            );
            oscillator.type = "sawtooth"; // Darker, more dramatic sound

            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + note.duration / 1000
            );

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + note.duration / 1000);

            // Add harmony notes for the final chord
            if (note.harmony) {
              note.harmony.forEach((harmonyFreq: number, harmonyIndex: number) => {
                setTimeout(() => {
                  const harmonyOsc = audioContext.createOscillator();
                  const harmonyGain = audioContext.createGain();

                  harmonyOsc.connect(harmonyGain);
                  harmonyGain.connect(audioContext.destination);

                  harmonyOsc.frequency.setValueAtTime(
                    harmonyFreq,
                    audioContext.currentTime
                  );
                  harmonyOsc.type = "sawtooth";

                  harmonyGain.gain.setValueAtTime(
                    0.12,
                    audioContext.currentTime
                  );
                  harmonyGain.gain.exponentialRampToValueAtTime(
                    0.01,
                    audioContext.currentTime + note.duration / 1000
                  );

                  harmonyOsc.start(audioContext.currentTime);
                  harmonyOsc.stop(
                    audioContext.currentTime + note.duration / 1000
                  );
                }, harmonyIndex * 100); 
              });
            }
          }, currentTime);

          currentTime += note.duration + 150; 
        });
      };

      playLoseSound();
    }
  }, [youAreWrong, isGameOver]);

  if (isGameOver) {
    console.log("Game Over! All languages are lost!");
  }

  return (
    <>
      <div className="flex flex-col justify-center items-center min-h-screen text-center p-4 sm:p-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-4 px-4">
          Assembly Endgame
        </h1>
        <p className="text-sm sm:text-base md:text-lg max-w-xs sm:max-w-md md:max-w-xl text-gray-400 px-4 mb-6">
          Guess the words under 8 attempts to make the programming language safe
          from assembly.
        </p>

        {/* Show farewell message only after wrong guess, hide after correct guess */}
        {showFarewell && wrongGuessCount > 0 && !isGameOver && (
          <div
            className="mt-3 sm:mt-6 px-3 sm:px-4 py-2 w-72 sm:w-80 rounded mb-3 sm:mb-6 border-2 border-opacity-50 mx-2"
            style={{
              backgroundColor: languages[wrongGuessCount - 1].backgroundColor,
              color: languages[wrongGuessCount - 1].color,
              borderColor: languages[wrongGuessCount - 1].backgroundColor,
            }}
          >
            <div className="flex items-center mb-2">
              <span className="text-xl sm:text-2xl mr-2">💀</span>
              <span className="font-bold text-sm sm:text-base">
                {languages[wrongGuessCount - 1].name} is lost!
              </span>
            </div>
            <p className="text-xs sm:text-sm italic">
              "{getFarewellText(languages[wrongGuessCount - 1].name)}"
            </p>
          </div>
        )}

        {/* Show encouragement message when correct guess after wrong ones */}
        {showEncouragement && wrongGuessCount > 0 && !isGameOver && (
          <div className="mt-3 sm:mt-6 px-3 sm:px-4 py-2 w-72 sm:w-80 rounded mb-3 sm:mb-6 border-2 border-opacity-50 mx-2 bg-green-600 text-white border-green-600">
            <div className="flex items-center mb-2">
              <span className="text-xl sm:text-2xl mr-2">✅</span>
              <span className="font-bold text-sm sm:text-base">
                You are on the right track!
              </span>
            </div>
            <p className="text-xs sm:text-sm italic">
              "Keep going!"
            </p>
          </div>
        )}

        {isWordGuessed && (
          <ReactConfetti
            width={windowSize.width}
            height={windowSize.height}
            recycle={false}
            numberOfPieces={200}
            gravity={0.3}
          />
        )}

        {isGameOver && (
          <div
            className={clsx(
              "mt-3 sm:mt-6 px-3 sm:px-4 py-2 w-52 sm:w-60 rounded mb-3 sm:mb-6 mx-2",
              isWordGuessed
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
            )}
          >
            <p className="text-lg sm:text-2xl">
              {isWordGuessed ? "You won!" : "You lost!"}
            </p>
            <p className="text-xs sm:text-sm italic">
              {isWordGuessed
                ? "Well done! 🎉"
                : "Better start learning assembly!"}
            </p>
          </div>
        )}

        <div className="flex flex-wrap max-w-xs sm:max-w-md md:max-w-lg text-center justify-center mb-6 sm:mb-6 px-4">
          {languages.map((lang, idx) => (
            <div
              key={lang.name}
              className={clsx(
                "p-2 sm:p-3 md:p-4 rounded shadow text-center m-1 sm:m-0.5 relative text-xs sm:text-sm",
                idx < wrongGuessCount ? "bg-gray-700 opacity-30" : ""
              )}
              style={
                idx < wrongGuessCount
                  ? {}
                  : {
                      backgroundColor: lang.backgroundColor,
                      color: lang.color,
                    }
              }
            >
              {/* Language name */}
              {lang.name}

              {/* Fire overlay for lost languages */}
              {idx < wrongGuessCount && (
                <div className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl md:text-4xl">
                  💀
                </div>
              )}
            </div>
          ))}
        </div>

        {youAreWrong && (
          <div className="mb-2 sm:mb-4 text-base sm:text-xl text-yellow-400 px-2">
            The correct word was:{" "}
            <span className="font-bold">{CurrentWord}</span>
          </div>
        )}

        <div className="flex flex-wrap justify-center items-end gap-1 mb-6 sm:mb-6 px-4">
          {(CurrentWord || "").split("").map((ch, idx) => (
            <span
              key={idx}
              className="inline-block px-2 sm:px-3 pb-1 border-b-2 border-white text-lg sm:text-xl uppercase bg-gray-900"
            >
              {ClickedLetter.includes(ch) ? ch : "_"}
            </span>
          ))}
        </div>

        <div className="w-full max-w-xs sm:max-w-sm md:max-w-lg mb-4 sm:mb-6 px-4">
          {["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((row, rIdx) => (
            <div
              key={rIdx}
              className={
                "flex justify-center gap-1 sm:gap-2 mb-1 sm:mb-2 " +
                (rIdx === 1 ? "ml-1 sm:ml-2" : rIdx === 2 ? "ml-3 sm:ml-6" : "")
              }
            >
              {row.split("").map((ch) => (
                <button
                  onClick={() => {
                    if (isWordGuessed || isGameOver) return null;
                    LetterHandler(ch);
                  }}
                  key={ch}
                  className={clsx(
                    "w-8 h-8 sm:w-10 sm:h-10 rounded-md shadow flex items-center justify-center uppercase active:scale-95 text-xs sm:text-sm",
                    ClickedLetter.includes(ch)
                      ? isCorrectLetter(ch)
                        ? "bg-green-500 text-white" // correct letter
                        : "bg-red-500 text-white" // wrong letter
                      : "bg-yellow-500 text-black hover:bg-orange-700 hover:text-white hover:cursor-pointer" // unguessed word
                  )}
                >
                  <span>{ch}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        {isGameOver && (
          <button
            onClick={RandomWord}
            className="px-3 sm:px-4 py-2 w-48 sm:w-60 bg-blue-500 text-white rounded mb-4 sm:mb-6 hover:bg-blue-800 hover:cursor-pointer text-sm sm:text-base mx-2"
          >
            New Game
          </button>
        )}
      </div>
    </>
  );
};

export default App;
