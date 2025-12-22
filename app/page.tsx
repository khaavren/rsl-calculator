"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Inputs = {
  setPieces: number;
  opponentSpeed: number;
  opponentBuffs: number;
  opponentTeamSize: number;
  opponentTurnMeter: number;
  tmReduction: number;
};

export default function HomePage() {
  const [inputs, setInputs] = useState<Inputs>({
    setPieces: 4,
    opponentSpeed: Number.NaN,
    opponentBuffs: 4,
    opponentTeamSize: 4,
    opponentTurnMeter: 20,
    tmReduction: 0
  });
  const [displaySpeed, setDisplaySpeed] = useState(0);
  const targetRef = useRef(0);

  const SPEED_SET_BONUS = {
    threePieces: 0.1,
    fivePieces: 0.1,
    eightPieces: 0.12
  };
  const TURN_METER_PER_BUFF = 0.02; // at 4 pieces, TM fill per buff on each enemy
  const SELF_TM_FILL_BONUS = 0.3; // at 9 pieces, boost self TM fills by 30%
  const EPS = 1e-9; // small guard to avoid division by zero without inflating times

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

    const tmReduction = Math.max(0, Math.min(1, inputs.tmReduction / 100));

    const yourStartTM = Math.min(Math.max(0, tmFillFromBuffs - tmReduction), 0.99);
    const opponentStartTM = Math.min(inputs.opponentTurnMeter / 100, 0.99);

    const opponentRate = Number.isNaN(inputs.opponentSpeed) ? EPS : inputs.opponentSpeed;
    const opponentTime = (1 - opponentStartTM) / Math.max(EPS, opponentRate);

    const targetBaseSpeed =
      ((1 - yourStartTM) / Math.max(EPS, opponentTime)) / Math.max(EPS, speedMultiplier);
    const targetSpeed = Math.max(0, Math.ceil(targetBaseSpeed));

    const yourTimeAtTarget = (1 - yourStartTM) / Math.max(EPS, targetSpeed * speedMultiplier);
    const marginSeconds = Math.round((opponentTime - yourTimeAtTarget) * 1000) / 1000;

    const resolvedOpponentSpeed = Number.isNaN(inputs.opponentSpeed) ? 0 : inputs.opponentSpeed;
    const slowerMargin = Math.max(0, resolvedOpponentSpeed - targetSpeed);
    const needsToMatchOrBeatOpponent = slowerMargin === 0 && targetSpeed >= resolvedOpponentSpeed;

    return { targetSpeed, marginSeconds, needsToMatchOrBeatOpponent, slowerMargin };
  }, [inputs, SPEED_SET_BONUS]);

  useEffect(() => {
    targetRef.current = Number.isFinite(result.targetSpeed) ? result.targetSpeed : 0;
  }, [result.targetSpeed]);

  useEffect(() => {
    let frame: number;
    const animate = () => {
      setDisplaySpeed((prev) => {
        const target = targetRef.current;
        const diff = target - prev;
        const closeEnough = Math.abs(diff) < 0.5;
        if (closeEnough) return target;
        const step = Math.abs(diff) > 10 ? diff * 0.25 : diff * 0.1;
        return prev + step;
      });
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const updateField = (key: keyof Inputs, value: number) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <section className="hero hero-banner hero-full">
        <div className="hero-inner">
          <h1>Supersonic Speed Calculator</h1>
          <p>
            Built for Raid Shadow Legends: see how Supersonic artifacts and enemy buffs change your champion&apos;s speed
            so you can cut in first.
          </p>
          <div className="controls" />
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
                {[4, 6, 9].map((count) => (
                  <option key={count} value={count}>
                    {count} pieces
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="opponentSpeed">Opponent speed</label>
              <input
                id="opponentSpeed"
                type="number"
                min={0}
                max={500}
                placeholder="Target speed"
                value={Number.isNaN(inputs.opponentSpeed) ? "" : inputs.opponentSpeed}
                onChange={(e) =>
                  updateField("opponentSpeed", e.target.value === "" ? Number.NaN : Number(e.target.value))
                }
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
            <div className="field">
              <label htmlFor="tmReduction">Turn meter reduction on you (%)</label>
              <input
                id="tmReduction"
                type="number"
                min={0}
                max={100}
                value={inputs.tmReduction}
                onChange={(e) => updateField("tmReduction", Number(e.target.value))}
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
              <div className="result">{Math.round(displaySpeed)}</div>
            </div>
            <div className="field">
              <label>Gap to close</label>
              <div className="pill">
                {result.slowerMargin > 0
                  ? `Can be ${result.slowerMargin} slower and still go next`
                  : `Needs at least ${result.targetSpeed} speed to go next`}
              </div>
            </div>
            <div className="field">
              <label>Notes</label>
              <div className="muted notes">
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
