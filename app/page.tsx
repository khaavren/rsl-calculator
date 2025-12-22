"use client";

import { useMemo, useState } from "react";

type Inputs = {
  rating: number;
  volatility: number;
  volume: number;
  growth: number;
};

export default function HomePage() {
  const [inputs, setInputs] = useState<Inputs>({
    rating: 1450,
    volatility: 0.06,
    volume: 18,
    growth: 4
  });

  const result = useMemo(() => {
    const stability = inputs.rating * (1 - inputs.volatility);
    const activityBonus = inputs.volume * 1.8;
    const momentum = inputs.growth * 5;
    const score = Math.max(0, Math.round(stability + activityBonus + momentum));
    const floor = Math.max(0, Math.round(score - inputs.rating * 0.08));
    const ceiling = Math.round(score + inputs.rating * 0.08);
    return { score, floor, ceiling };
  }, [inputs]);

  const updateField = (key: keyof Inputs, value: number) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <section className="card hero">
        <div className="pill">New · RSL Calculator</div>
        <h1>Estimate and share your RSL in seconds.</h1>
        <p>
          Lightweight calculator tuned for quick what-if scenarios. Tweak rating, volatility, activity, and expected
          growth to preview a projected RSL band.
        </p>
        <div className="controls">
          <button className="cta" type="button" onClick={() => setInputs({ rating: 1600, volatility: 0.04, volume: 24, growth: 6 })}>
            Load sample scenario
          </button>
          <span className="muted">Deploy-ready: push to Vercel and go live.</span>
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <div className="hero">
            <h2>Inputs</h2>
            <p className="muted">Adjust the sliders to fit your team or event.</p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div className="field">
              <label htmlFor="rating">Current rating</label>
              <input
                id="rating"
                type="number"
                min={0}
                max={3200}
                value={inputs.rating}
                onChange={(e) => updateField("rating", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="volatility">Volatility (0-0.3)</label>
              <input
                id="volatility"
                type="number"
                min={0}
                max={0.3}
                step={0.01}
                value={inputs.volatility}
                onChange={(e) => updateField("volatility", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="volume">Recent matches</label>
              <input
                id="volume"
                type="number"
                min={0}
                max={200}
                value={inputs.volume}
                onChange={(e) => updateField("volume", Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="growth">Expected growth (%)</label>
              <input
                id="growth"
                type="number"
                min={-20}
                max={50}
                value={inputs.growth}
                onChange={(e) => updateField("growth", Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="hero">
            <h2>Projection</h2>
            <p className="muted">These numbers use a simple placeholder formula you can refine later.</p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            <div className="field">
              <label>Projected RSL</label>
              <div className="result">{result.score}</div>
            </div>
            <div className="field">
              <label>Range</label>
              <div className="pill">
                {result.floor} – {result.ceiling}
              </div>
            </div>
            <div className="field">
              <label>Notes</label>
              <div className="muted">
                Lower volatility tightens the band. Increase volume for more confidence, or adjust growth for seasonality.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
