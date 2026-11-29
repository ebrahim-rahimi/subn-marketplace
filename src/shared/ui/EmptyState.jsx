export const Empty = ({ t, a }) => (
  <div className="emp">
    <h2>{t}</h2>
    {a || (
      <a className="btn" href="#/">
        Back to home
      </a>
    )}
  </div>
)
