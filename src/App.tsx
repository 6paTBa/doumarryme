import Gifts from './Gifts'
import { useState } from 'react'
import './winter.css'

const flakes = Array.from({ length: 76 }, (_, i) => {
  const size = 2 + i % 5
  return <i key={i} style={{
    left: (i * 61.803 % 100) + '%',
    width: size, height: size,
    animationDuration: (26 - size * 2 + i % 4) + 's',
    animationDelay: -(i * 7.31 % 27) + 's',
  }} />
})

function Snowflake() {
  return <svg className="crystal" viewBox="-50 -50 100 100" aria-hidden="true">
    {[0,60,120,180,240,300].map(angle =>
      <path key={angle} transform={`rotate(${angle})`}
        d="M0 0V-45 M-10-34L0-24 10-34 M-6-42L0-36 6-42 M0-18L9-15 0-5 -9-15Z" />
    )}
  </svg>
}

export default function App() {
  const [screen, setScreen] = useState<'welcome' | 'leaving' | 'gifts'>('welcome')
  const gifts = screen === 'gifts'
  return <main>
    <div className="snow" aria-hidden="true">{flakes}</div>
    <div className={screen} onAnimationEnd={event => {
      if (event.animationName === 'leave') setScreen('gifts')
    }} key={gifts ? 'gifts' : 'welcome'}>
      {gifts ? <Gifts back={() => setScreen("welcome")} /> : <section>
        <div className="ornament"><Snowflake /></div>
        <h1>С Новым Годом!</h1>
        <p>Друзья, пусть в новом году будет больше хороших новостей, спонтанных поездок и вечеров, когда мы собираемся все вместе!</p>
        <p className="signature">Рад, что вы рядом!</p>
        <button disabled={screen === 'leaving'} onClick={() => setScreen('leaving')}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 9H22V13H2Z M4 13V21H20V13 M12 9V21 M12 9C2 9 5 0 9 4Q11 5 12 9C22 9 19 0 15 4Q13 5 12 9"/>
          </svg>
          Подарки
        </button>
      </section>}
    </div>
  </main>
}
