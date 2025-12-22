"use client";

import { useMemo, useState } from "react";

type Inputs = {
  setPieces: number;
  yourSpeed: number;
  opponentSpeed: number;
  opponentBuffs: number;
  opponentTeamSize: number;
  opponentTurnMeter: number;
};

export default function HomePage() {
  const [inputs, setInputs] = useState<Inputs>({
    setPieces: 5,
    yourSpeed: 220,
    opponentSpeed: 300,
    opponentBuffs: 4,
    opponentTeamSize: 4,
    opponentTurnMeter: 20
  });

  const SPEED_SET_BONUS = {
    threePieces: 0.1,
    fivePieces: 0.1,
    eightPieces: 0.12
  };
  const TURN_METER_PER_BUFF = 0.02; // at 4 pieces, TM fill per buff on each enemy
  const SELF_TM_FILL_BONUS = 0.3; // at 9 pieces, boost self TM fills by 30%

  const result = useMemo(() => {
    const speedBonusPct =
      (inputs.setPieces >= 3 ? SPEED_SET_BONUS.threePieces : 0) +
      (inputs.setPieces >= 5 ? SPEED_SET_BONUS.fivePieces : 0) +
      (inputs.setPieces >= 8 ? SPEED_SET_BONUS.eightPieces : 0);
    const speedMultiplier = 1 + speedBonusPct;

    const totalEnemyBuffs = inputs.opponentBuffs * inputs.opponentTeamSize;

    let tmFillFromBuffs = inputs.setPieces >= 4 ? TURN_METER_PER_BUFF * totalEnemyBuffs : 0;
    if (inputs.setPieces >= 9) {
      tmFillFromBuffs *= 1 + SELF_TM_FILL_BONUS;
    }

    const yourStartTM = Math.min(tmFillFromBuffs, 0.99);
    const opponentStartTM = Math.min(inputs.opponentTurnMeter / 100, 0.99);

    const opponentRate = inputs.opponentSpeed;
    const opponentTime = (1 - opponentStartTM) / Math.max(0.01, opponentRate);

    const targetBaseSpeed =
      ((1 - yourStartTM) / Math.max(0.01, opponentTime)) / Math.max(0.01, speedMultiplier);
    const targetSpeed = Math.max(0, Math.ceil(targetBaseSpeed));
    const extraNeeded = Math.max(0, targetSpeed - inputs.yourSpeed);

    const yourTime = (1 - yourStartTM) / Math.max(0.01, inputs.yourSpeed * speedMultiplier);
    const marginSeconds = Math.round((opponentTime - yourTime) * 1000) / 1000;

    const slowerMargin = Math.max(0, inputs.opponentSpeed - targetSpeed);
    const needsToMatchOrBeatOpponent = slowerMargin === 0 && targetSpeed >= inputs.opponentSpeed;

    return { targetSpeed, marginSeconds, extraNeeded, needsToMatchOrBeatOpponent, slowerMargin };
  }, [inputs, SPEED_SET_BONUS]);

  const updateField = (key: keyof Inputs, value: number) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <section className="card hero">
        <div className="pill">New · Supersonic Speed</div>
        <h1>Supersonic Speed Calculator</h1>
        <p>
          Built for Raid Shadow Legends: see how Supersonic artifacts and enemy buffs change your champion&apos;s speed so
          you can cut in first.
        </p>
        <div className="controls">
          <button
            className="cta"
            type="button"
            onClick={() =>
              setInputs({
                setPieces: 5,
                yourSpeed: 245,
                opponentSpeed: 255,
                opponentBuffs: 4,
                opponentTurnMeter: 20
              })
            }
          >
            Load sample scenario
          </button>
          <span className="muted">Deploy-ready: push to Vercel and go live.</span>
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <div className="hero">
            <h2>Inputs</h2>
            <p className="muted">Adjust the sliders to match your speed plan and what the opponent is doing.</p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div className="field">
              <label htmlFor="setPieces">Supersonic pieces equipped (0-9)</label>
              <select
                id="setPieces"
                value={inputs.setPieces}
                onChange={(e) => updateField("setPieces", Number(e.target.value))}
              >
                {[...Array(10).keys()].map((count) => (
                  <option key={count} value={count}>
                    {count} piece{count === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="yourSpeed">Your current speed</label>
              <input
                id="yourSpeed"
                type="number"
                min={0}
                max={500}
                value={inputs.yourSpeed}
                onChange={(e) => updateField("yourSpeed", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="opponentSpeed">Opponent speed</label>
              <input
                id="opponentSpeed"
                type="number"
                min={0}
                max={500}
                value={inputs.opponentSpeed}
                onChange={(e) => updateField("opponentSpeed", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="opponentBuffs">Avg buffs per enemy</label>
              <input
                id="opponentBuffs"
                type="number"
                min={0}
                max={10}
                value={inputs.opponentBuffs}
                onChange={(e) => updateField("opponentBuffs", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="opponentTeamSize">Opposing team size</label>
              <input
                id="opponentTeamSize"
                type="number"
                min={1}
                max={5}
                value={inputs.opponentTeamSize}
                onChange={(e) => updateField("opponentTeamSize", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="opponentTurnMeter">Opponent turn meter boost (%)</label>
              <input
                id="opponentTurnMeter"
                type="number"
                min={0}
                max={100}
                value={inputs.opponentTurnMeter}
                onChange={(e) => updateField("opponentTurnMeter", Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="hero">
            <h2>Projection</h2>
            <p className="muted">
              Supersonic bonuses applied: +SPD at 3/5/8 pieces, TM fill from enemy buffs at 4 pieces (boosted at 9). Goal:
              take the next turn after the faster opener.
            </p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            <div className="field">
              <label>Target speed to cut in</label>
              <div className="result">{result.targetSpeed}</div>
            </div>
            <div className="field">
              <label>Gap to close</label>
              <div className="pill">
                {result.extraNeeded > 0
                  ? `${result.extraNeeded} more speed`
                  : result.slowerMargin > 0
                    ? `Can be ${result.slowerMargin} slower and still go next`
                    : `Ahead by ${Math.abs(result.marginSeconds)}s`}
              </div>
            </div>
            <div className="field">
              <label>Notes</label>
              <div className="muted">
                SPD stacks at 3/5/8 pieces. At 4 pieces you gain TM per buff on each enemy (30% stronger at 9 pieces).
                Resist/HP bonuses are ignored here for simplicity.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
