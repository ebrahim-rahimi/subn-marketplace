// `a` is the action shown under the title. Leave it out for "Back to home", pass null for none.
export const Empty = ({ t, a }) => (
  <div className="emp">
    <h2>{t}</h2>
    {a === undefined ? (
      <a className="btn" href="#/">
        Back to home
      </a>
    ) : (
      a
    )}
  </div>
)
