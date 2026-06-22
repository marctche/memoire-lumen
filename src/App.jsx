import { useEffect, useMemo, useRef, useState } from "react";

const levels = {
  beginner: {
    label: "Debutant",
    description: "Sequence nouvelle a chaque manche, ordre normal, indices actifs.",
    details: "Depart a 3 tuiles. Deux erreurs permises. Rythme lent.",
    themeKey: "colors",
    playbackSpeed: 720,
    pauseSpeed: 260,
    startingLength: 3,
    maxMistakes: 2,
    recallMode: "forward",
    allowHints: true,
  },
  intermediate: {
    label: "Intermediaire",
    description: "Sequence nouvelle a chaque manche, ordre normal, sans indices.",
    details: "Depart a 4 tuiles. Une erreur permise. Rythme moyen.",
    themeKey: "shapes",
    playbackSpeed: 560,
    pauseSpeed: 210,
    startingLength: 4,
    maxMistakes: 1,
    recallMode: "forward",
    allowHints: false,
  },
  advanced: {
    label: "Avance",
    description: "Sequence nouvelle a chaque manche, rappel en ordre inverse.",
    details: "Depart a 5 tuiles. Aucune erreur permise. Rythme rapide.",
    themeKey: "symbols",
    playbackSpeed: 320,
    pauseSpeed: 120,
    startingLength: 5,
    maxMistakes: 0,
    recallMode: "reverse",
    allowHints: false,
  },
};

const themes = {
  colors: {
    label: "Couleurs",
    tiles: [
      { label: "Cyan", value: "cyan", display: "color" },
      { label: "Lime", value: "lime", display: "color" },
      { label: "Ambre", value: "amber", display: "color" },
      { label: "Rose", value: "rose", display: "color" },
      { label: "Bleu", value: "blue", display: "color" },
      { label: "Menthe", value: "mint", display: "color" },
      { label: "Violet", value: "violet", display: "color" },
      { label: "Corail", value: "coral", display: "color" },
      { label: "Ivoire", value: "ivory", display: "color" },
    ],
  },
  shapes: {
    label: "Formes",
    tiles: [
      { label: "Cercle", value: "cyan", display: "shape", shape: "circle" },
      { label: "Triangle", value: "lime", display: "shape", shape: "triangle" },
      { label: "Losange", value: "amber", display: "shape", shape: "diamond" },
      { label: "Carre", value: "rose", display: "shape", shape: "square" },
      { label: "Hexagone", value: "blue", display: "shape", shape: "hexagon" },
      { label: "Barre", value: "mint", display: "shape", shape: "bar" },
      { label: "Pilier", value: "violet", display: "shape", shape: "pillar" },
      { label: "Capsule", value: "coral", display: "shape", shape: "capsule" },
      { label: "Anneau", value: "ivory", display: "shape", shape: "ring" },
    ],
  },
  symbols: {
    label: "Symboles",
    tiles: [
      { label: "Plus", value: "cyan", display: "symbol", symbol: "+" },
      { label: "Croix", value: "lime", display: "symbol", symbol: "x" },
      { label: "Dieze", value: "amber", display: "symbol", symbol: "#" },
      { label: "Egal", value: "rose", display: "symbol", symbol: "=" },
      { label: "Point", value: "blue", display: "symbol", symbol: "." },
      { label: "Signal", value: "mint", display: "symbol", symbol: "!" },
      { label: "Slash", value: "violet", display: "symbol", symbol: "/" },
      { label: "Percent", value: "coral", display: "symbol", symbol: "%" },
      { label: "Arobase", value: "ivory", display: "symbol", symbol: "@" },
    ],
  },
};

const feedbackModes = {
  minimal: "Minimal",
  detailed: "Detaille",
  focus: "Concentre",
};

const randomTile = (tileCount) => Math.floor(Math.random() * tileCount);

function buildInitialSequence(length, tileCount) {
  return Array.from({ length }, () => randomTile(tileCount));
}

export default function App() {
  const [levelKey, setLevelKey] = useState("beginner");
  const [feedbackMode, setFeedbackMode] = useState("detailed");
  const [showHints, setShowHints] = useState(true);
  const [gameStatus, setGameStatus] = useState("config");
  const [sequence, setSequence] = useState([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [activeTile, setActiveTile] = useState(null);
  const [message, setMessage] = useState("Choisis une configuration pour commencer.");
  const [messageType, setMessageType] = useState("instruction");
  const [mistakes, setMistakes] = useState(0);
  const [round, setRound] = useState(1);
  const [bestRound, setBestRound] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [tileFeedback, setTileFeedback] = useState(null);
  const [gridFeedback, setGridFeedback] = useState("");
  const [statPulse, setStatPulse] = useState([]);
  const previousStatsRef = useRef(null);
  const timeoutsRef = useRef([]);

  const level = levels[levelKey];
  const theme = themes[level.themeKey];
  const isWaitingForInput = gameStatus === "input";
  const isFinished = gameStatus === "finished";
  const mistakesLeft = Math.max(level.maxMistakes - mistakes, 0);
  const stats = useMemo(
    () => ({
      round,
      length: sequence.length || level.startingLength,
      mistakesLeft,
      bestRound,
    }),
    [bestRound, level.startingLength, mistakesLeft, round, sequence.length],
  );

  const statusLabel = useMemo(() => {
    if (gameStatus === "config") return "Configuration";
    if (gameStatus === "playback") return "Observe";
    if (gameStatus === "input") return "A toi";
    if (gameStatus === "feedback") return "Verification";
    return "Fin";
  }, [gameStatus]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const previousStats = previousStatsRef.current;

    if (previousStats) {
      const changedStats = Object.entries(stats)
        .filter(([key, value]) => previousStats[key] !== value)
        .map(([key]) => key);

      if (changedStats.length > 0) {
        setStatPulse(changedStats);
        const timeoutId = window.setTimeout(() => setStatPulse([]), 520);
        return () => window.clearTimeout(timeoutId);
      }
    }

    previousStatsRef.current = stats;
    return undefined;
  }, [stats]);

  useEffect(() => {
    if (statPulse.length === 0) {
      previousStatsRef.current = stats;
    }
  }, [statPulse.length, stats]);

  function clearScheduledPlayback() {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }

  function scheduleTimeout(callback, delay) {
    const timeoutId = window.setTimeout(callback, delay);
    timeoutsRef.current.push(timeoutId);
    return timeoutId;
  }

  function updateMessage(nextMessage, nextType = "neutral") {
    setMessage(nextMessage);
    setMessageType(nextType);
  }

  function getPlaybackMessage() {
    if (feedbackMode === "minimal") return "Memorise.";
    if (feedbackMode === "focus") return "Observe uniquement la sequence.";
    return "Observe cette nouvelle sequence. La prochaine manche changera de sequence.";
  }

  function getInputMessage() {
    if (feedbackMode === "minimal") return "A toi.";
    if (level.recallMode === "reverse") {
      return feedbackMode === "focus"
        ? "Reproduis en ordre inverse."
        : "Reproduis la sequence en ordre inverse, de la derniere tuile vers la premiere.";
    }
    if (feedbackMode === "focus") return "Reproduis la sequence.";
    return "Reproduis la sequence dans le bon ordre, une tuile a la fois.";
  }

  function getCorrectMessage(isSequenceComplete) {
    if (feedbackMode === "minimal") return isSequenceComplete ? "Reussi." : "OK.";
    if (feedbackMode === "focus") {
      return isSequenceComplete ? "Sequence validee." : "Correct.";
    }
    return isSequenceComplete
      ? "Bonne sequence. Une nouvelle sequence plus longue arrive."
      : "Correct. Continue avec la prochaine tuile.";
  }

  function getWrongMessage() {
    if (feedbackMode === "minimal") return "Erreur.";
    if (feedbackMode === "focus") return "Erreur detectee. Relecture.";
    return "Pas exactement. La sequence va etre rejouee pour soutenir la memorisation.";
  }

  function flashTile(index, type) {
    setTileFeedback({ index, type });
    scheduleTimeout(() => setTileFeedback(null), type === "wrong" ? 420 : 260);
  }

  function scheduleSequencePlayback(nextSequence) {
    clearScheduledPlayback();
    setGridFeedback("");
    setTileFeedback(null);
    setGameStatus("playback");
    setPlayerIndex(0);
    setActiveTile(null);
    updateMessage(getPlaybackMessage(), "playback");

    let cursor = 0;
    nextSequence.forEach((tileIndex) => {
      scheduleTimeout(() => {
        setActiveTile(tileIndex);
      }, cursor);
      cursor += level.playbackSpeed;

      scheduleTimeout(() => {
        setActiveTile(null);
      }, cursor);
      cursor += level.pauseSpeed;
    });

    scheduleTimeout(() => {
      setActiveTile(null);
      setGameStatus("input");
      updateMessage(getInputMessage(), "input");
    }, cursor + 80);
  }

  function startGame() {
    if (isStarting) return;
    setIsStarting(true);
    updateMessage("Preparation de la premiere sequence...", "instruction");
    scheduleTimeout(() => {
      const firstSequence = buildInitialSequence(level.startingLength, theme.tiles.length);
      setSequence(firstSequence);
      setMistakes(0);
      setRound(1);
      setBestRound((currentBest) => Math.max(currentBest, 1));
      setIsStarting(false);
      scheduleSequencePlayback(firstSequence);
    }, 360);
  }

  function finishGame(nextMessage) {
    clearScheduledPlayback();
    setActiveTile(null);
    setGameStatus("finished");
    setBestRound((currentBest) => Math.max(currentBest, round));
    updateMessage(nextMessage, "game-over");
  }

  function handleTileClick(tileIndex) {
    if (!isWaitingForInput) return;

    const expectedSequence =
      level.recallMode === "reverse" ? [...sequence].reverse() : sequence;
    const expectedTile = expectedSequence[playerIndex];
    setActiveTile(tileIndex);
    setGridFeedback("");
    scheduleTimeout(() => setActiveTile(null), 180);

    if (tileIndex !== expectedTile) {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      flashTile(tileIndex, "wrong");

      if (nextMistakes > level.maxMistakes) {
        finishGame("Partie terminee. La sequence a depasse ta limite d'erreurs.");
        return;
      }

      setGameStatus("feedback");
      updateMessage(getWrongMessage(), "error");
      scheduleTimeout(() => scheduleSequencePlayback(sequence), 900);
      return;
    }

    flashTile(tileIndex, "correct");
    const nextPlayerIndex = playerIndex + 1;
    setPlayerIndex(nextPlayerIndex);

    if (nextPlayerIndex === sequence.length) {
      const nextRound = round + 1;
      const nextSequence = buildInitialSequence(
        level.startingLength + nextRound - 1,
        theme.tiles.length,
      );
      setGameStatus("feedback");
      setRound(nextRound);
      setBestRound((currentBest) => Math.max(currentBest, nextRound));
      setGridFeedback("success");
      updateMessage(getCorrectMessage(true), "success");
      scheduleTimeout(() => {
        setGridFeedback("");
        setSequence(nextSequence);
        scheduleSequencePlayback(nextSequence);
      }, 900);
      return;
    }

    updateMessage(getCorrectMessage(false), "success");
  }

  function resetToConfig() {
    clearScheduledPlayback();
    setIsStarting(false);
    setGridFeedback("");
    setTileFeedback(null);
    setGameStatus("config");
    setSequence([]);
    setPlayerIndex(0);
    setActiveTile(null);
    updateMessage("Choisis une configuration pour commencer.", "instruction");
    setMistakes(0);
    setRound(1);
  }

  function handleLevelSelect(key) {
    setLevelKey(key);
    if (gameStatus === "config") {
      updateMessage(
        `Mode ${levels[key].label} selectionne avec le theme ${themes[levels[key].themeKey].label}. Appuie sur Commencer.`,
        "instruction",
      );
    }
  }

  return (
    <main className="app-shell">
      <section
        className={`game-frame level-${levelKey} feedback-${feedbackMode} state-${gameStatus}`}
        aria-labelledby="page-title"
      >
        <header className="app-header">
          <div>
            <p className="course-label">SEG3525 / Devoir 3</p>
            <h1 id="page-title">
              <span>Memoire</span>
              <em>Lumen</em>
            </h1>
          </div>
          <div className={`status-pill status-${gameStatus}`} aria-live="polite">
            {statusLabel}
          </div>
        </header>

        <div className="game-layout">
          <aside className="control-panel" aria-label="Configuration du jeu">
            <div className="panel-section">
              <p className="panel-label">Niveau</p>
              <div className="option-stack">
                {Object.entries(levels).map(([key, option]) => (
                  <button
                    className={`option-button ${levelKey === key ? "selected" : ""}`}
                    disabled={gameStatus !== "config"}
                    key={key}
                    onClick={() => handleLevelSelect(key)}
                    type="button"
                  >
                    <span>{option.label}</span>
                    <small>{option.description}</small>
                    <small>{option.details}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-section">
              <p className="panel-label">Options</p>
              <div className="theme-summary" aria-live="polite">
                <span>Theme lie au niveau</span>
                <strong>{theme.label}</strong>
                <small>
                  Debutant utilise les couleurs, Intermediaire les formes, Avance les
                  symboles.
                </small>
              </div>

              <label>
                Retroaction
                <select
                  disabled={gameStatus !== "config"}
                  onChange={(event) => setFeedbackMode(event.target.value)}
                  value={feedbackMode}
                >
                  {Object.entries(feedbackModes).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="toggle-row">
                <input
                  checked={showHints}
                  disabled={gameStatus !== "config"}
                  onChange={(event) => setShowHints(event.target.checked)}
                  type="checkbox"
                />
                Afficher les indices de progression
              </label>
            </div>

            <div className="action-row">
              {gameStatus === "config" ? (
                <button
                  className={`primary-action ${isStarting ? "loading" : ""}`}
                  disabled={isStarting}
                  onClick={startGame}
                  type="button"
                >
                  {isStarting ? "Preparation..." : "Commencer"}
                </button>
              ) : (
                <button className="secondary-action" onClick={resetToConfig} type="button">
                  Nouvelle configuration
                </button>
              )}
            </div>
          </aside>

          <section className="play-area" aria-label="Zone de jeu">
            <div className="score-strip">
              <div className={statPulse.includes("round") ? "stat-updated" : ""}>
                <span>Manche</span>
                <strong>{stats.round}</strong>
              </div>
              <div className={statPulse.includes("length") ? "stat-updated" : ""}>
                <span>Longueur</span>
                <strong>{stats.length}</strong>
              </div>
              <div
                className={`${statPulse.includes("mistakesLeft") ? "stat-updated stat-warning" : ""}`}
              >
                <span>Erreurs</span>
                <strong>{stats.mistakesLeft}</strong>
              </div>
              <div
                className={`${statPulse.includes("bestRound") ? "stat-updated stat-reward" : ""}`}
              >
                <span>Meilleur</span>
                <strong>{stats.bestRound}</strong>
              </div>
            </div>

            <div className={`message-bar message-${messageType}`} aria-live="polite">
              <span key={message}>{message}</span>
            </div>

            <div
              className={`tile-grid ${gridFeedback === "success" ? "grid-success" : ""}`}
              aria-label="Plateau de sequence"
            >
              {theme.tiles.map((tile, index) => (
                <button
                  aria-label={`Tuile ${tile.label}`}
                  className={`memory-tile tile-${tile.value} ${
                    activeTile === index ? "active" : ""
                  } ${
                    tileFeedback?.index === index ? tileFeedback.type : ""
                  } ${
                    showHints && level.allowHints && playerIndex > index && isWaitingForInput
                      ? "completed"
                      : ""
                  }`}
                  disabled={!isWaitingForInput}
                  key={`${tile.value}-${tile.label}`}
                  onClick={() => handleTileClick(index)}
                  type="button"
                >
                  {tile.display === "shape" ? (
                    <span className={`tile-shape shape-${tile.shape}`} aria-hidden="true" />
                  ) : (
                    <span>{tile.symbol}</span>
                  )}
                </button>
              ))}
            </div>

            {isFinished ? (
              <div className="end-panel">
                <p className="panel-label">Resultat</p>
                <h2>Sequence maximale: {sequence.length}</h2>
                <p>
                  Tu as atteint la manche {round}. Tu peux recommencer avec la meme
                  configuration ou revenir aux options.
                </p>
                <button className="primary-action" onClick={startGame} type="button">
                  Rejouer
                </button>
              </div>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}
