import { useState } from 'react'
import type { FormEvent } from 'react'
import Brand from '../components/Brand'
import Icon from '../components/Icon'
import { demoUser, signIn } from '../session'

export default function LoginPage({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState(demoUser.email)
  const [password, setPassword] = useState(demoUser.password)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (signIn(email, password)) onEnter()
    else setError('Неправильний email або пароль.')
  }

  return (
    <main className="auth">
      <div className="auth__wrap">
        <Brand />
        <section className="auth__card">
          <div className="auth__icon"><Icon name="lock" size={23} /></div>
          <h1>Вхід</h1>
          <p>Демо-дані вже заповнено.</p>
          <form className="auth__form" onSubmit={submit}>
            <label className="field">Email
              <input type="email" value={email} required autoComplete="username"
                onChange={(event) => { setEmail(event.target.value); setError('') }} />
            </label>
            <label className="field">Пароль
              <input type="password" value={password} required autoComplete="current-password"
                onChange={(event) => { setPassword(event.target.value); setError('') }} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button--primary">Увійти<Icon name="chevron" size={17} /></button>
          </form>
        </section>
      </div>
    </main>
  )
}
