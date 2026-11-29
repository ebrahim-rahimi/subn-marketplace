import { TXT } from '../../data/constants.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'

export const Page = ({ k }) => {
  const t = TXT[k]
  return t ? (
    <div style={{ maxWidth: 680 }}>
      <h1>{t[0]}</h1>
      <p>{t[1]}</p>
    </div>
  ) : (
    <Empty t="Page not found" />
  )
}
