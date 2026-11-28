// Minimalist fine-line editorial illustrations with warm gold/terracotta accents,
// one for each stage of the wedding planning journey.

function ConsultationDiagram() {
  return (
    <svg
      className="process-diagram__svg"
      viewBox="-12 -12 304 264"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Subtle framing halo */}
      <circle cx="140" cy="116" r="78" className="diagram-halo" />

      {/* Left hand forming heart */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M28 118c16-4 32-8 48-15 11-5 20-16 32-19 10-2 18 3 22 11 2 5 1 11-2 15"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M66 108c11-11 23-20 36-23 9-2 18 2 22 10"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M32 146c19 1 39 1 56 5 14 3 28 11 40 20 5 4 9 6 12 6"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M106 112c-5 4-6 12-1 17 5 4 12 4 17 0"
      />

      {/* Right hand forming heart */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M252 118c-16-4-32-8-48-15-11-5-20-16-32-19-10-2-18 3-22 11-2 5-1 11 2 15"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M214 108c-11-11-23-20-36-23-9-2-18 2-22 10"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M248 146c-19 1-39 1-56 5-14 3-28 11-40 20-5 4-9 6-12 6"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M174 112c5 4 6 12 1 17-5 4-12 4-17 0"
      />

      {/* Warm accent hand-drawn heart formed between fingertips */}
      <path
        pathLength="1"
        className="diagram-accent"
        d="M140 178c-18-16-38-34-41-56-2-16 9-29 23-29 9 0 15 5 18 12 3-7 9-12 18-12 14 0 25 13 23 29-3 22-23 40-41 56Z"
      />
      {/* Tiny conversational spark */}
      <path pathLength="1" className="diagram-accent diagram-accent--thin" d="M140 52v10M124 58l5 7M156 58l-5 7" />
    </svg>
  )
}

function ConceptBudgetDiagram() {
  return (
    <svg
      className="process-diagram__svg"
      viewBox="-12 -12 304 264"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="140" cy="118" r="78" className="diagram-halo" />

      {/* Open luxury moodbook / blueprint folio */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M48 76c28-8 62-6 92 10 30-16 64-18 92-10v96c-28-8-62-6-92 10-30-16-64-18-92-10V76Z"
      />
      <path pathLength="1" className="diagram-line" d="M140 86v96" />

      {/* Left page: arched mandap sketch */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M68 150v-34c0-15 11-26 26-26s26 11 26 26v34"
      />
      <path pathLength="1" className="diagram-line" d="M62 150h64" />
      <path pathLength="1" className="diagram-line" d="M78 150v-24c0-9 7-16 16-16s16 7 16 16v24" />

      {/* Right page: palette swatches & budget lines */}
      <circle cx="168" cy="106" r="6" className="diagram-accent diagram-accent--thin" />
      <circle cx="187" cy="106" r="6" className="diagram-line" />
      <circle cx="206" cy="106" r="6" className="diagram-line" />
      <path pathLength="1" className="diagram-line" d="M162 126h52M162 140h42M162 154h48" />

      {/* Warm accent ribbon bookmark & seal */}
      <path
        pathLength="1"
        className="diagram-accent"
        d="M140 86v-20c0-6 5-10 10-7l14 8c5 3 5 9 0 12l-14 8"
      />
      <path
        pathLength="1"
        className="diagram-accent"
        d="M140 182l-7 22 7-6 7 6-7-22Z"
      />
    </svg>
  )
}

function DesignVendorsDiagram() {
  return (
    <svg
      className="process-diagram__svg"
      viewBox="-12 -12 304 264"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="140" cy="120" r="78" className="diagram-halo" />

      {/* Minimalist floral / chandelier canopy above */}
      <path pathLength="1" className="diagram-line" d="M72 64c22 14 44 20 68 20s46-6 68-20" />
      <path pathLength="1" className="diagram-line" d="M104 79v12M140 84v14M176 79v12" />
      <circle cx="104" cy="94" r="2.5" className="diagram-accent diagram-accent--thin" />
      <circle cx="140" cy="102" r="3" className="diagram-accent diagram-accent--thin" />
      <circle cx="176" cy="94" r="2.5" className="diagram-accent diagram-accent--thin" />

      {/* Left hand reaching down (pinky promise / vendor harmony, inspired by img 2) */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M66 98c-2 18-6 36-3 54 2 10 7 18 13 21 5 2 9-2 9-8v-14"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M85 151c2 9 7 14 12 13 5-1 8-7 7-15l-2-18"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M102 146c3 5 8 7 12 4 4-3 5-10 2-18l-8-26"
      />

      {/* Right hand reaching down */}
      <path
        pathLength="1"
        className="diagram-line"
        d="M214 98c2 18 6 36 3 54-2 10-7 18-13 21-5 2-9-2-9-8v-14"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M195 151c-2 9-7 14-12 13-5-1-8-7-7-15l2-18"
      />
      <path
        pathLength="1"
        className="diagram-line"
        d="M178 146c-3 5-8 7-12 4-4-3-5-10-2-18l8-26"
      />

      {/* Warm accent sacred thread / knot tying both hands together */}
      <path
        pathLength="1"
        className="diagram-accent"
        d="M111 147c18 6 40 6 58 0"
      />
      <path
        pathLength="1"
        className="diagram-accent"
        d="M140 151c-4-9-11-15-6-19 4-3 8 4 6 19 2-15 8-22 12-19 5 4-6 10-12 19Z"
      />
    </svg>
  )
}

function WeddingDaysDiagram() {
  return (
    <svg
      className="process-diagram__svg"
      viewBox="-12 -12 304 264"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="140" cy="122" r="78" className="diagram-halo" />

      {/* Celebratory fine-line firework starbursts */}
      <path
        pathLength="1"
        className="diagram-accent diagram-accent--thin"
        d="M84 56v14M77 63h14M79 58l10 10M89 58l-10 10"
      />
      <path
        pathLength="1"
        className="diagram-accent diagram-accent--thin"
        d="M196 54v12M190 60h12M192 56l8 8M200 56l-8 8"
      />
      <path
        pathLength="1"
        className="diagram-accent diagram-accent--thin"
        d="M140 36v14M133 43h14"
      />

      {/* Royal Mandap canopy & pillars */}
      <path pathLength="1" className="diagram-line" d="M68 88c24-18 48-26 72-26s48 8 72 26" />
      <path pathLength="1" className="diagram-line" d="M74 88h132" />
      <path pathLength="1" className="diagram-line" d="M84 88v90M94 88v90M186 88v90M196 88v90" />
      <path pathLength="1" className="diagram-line" d="M64 178h152" />

      {/* Draped curtains inside mandap */}
      <path pathLength="1" className="diagram-line" d="M94 88c6 28 2 58-10 90" />
      <path pathLength="1" className="diagram-line" d="M186 88c-6 28-2 58 10 90" />

      {/* Two intertwined varmala garlands & sacred flame in warm accent */}
      <path
        pathLength="1"
        className="diagram-accent"
        d="M126 112c-10 8-10 26 0 34 10 8 24 0 24-17 0-17-14-25-24-17Z"
      />
      <path
        pathLength="1"
        className="diagram-accent"
        d="M154 112c10 8 10 26 0 34-10 8-24 0-24-17 0-17 14-25 24-17Z"
      />
      {/* Sacred havan flame at base */}
      <path
        pathLength="1"
        className="diagram-accent"
        d="M140 168c-6-5-7-13 0-20 7 7 6 15 0 20Z"
      />
    </svg>
  )
}

const DIAGRAMS = [
  ConsultationDiagram,
  ConceptBudgetDiagram,
  DesignVendorsDiagram,
  WeddingDaysDiagram,
]

export default function ProcessDiagram({ stepIndex }) {
  const Diagram = DIAGRAMS[stepIndex] ?? DIAGRAMS[0]
  return (
    <div className="process-diagram" key={stepIndex}>
      <Diagram />
    </div>
  )
}
