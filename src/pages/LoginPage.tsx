import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Brand from '../components/Brand'
import { demoUser, signIn } from '../session'
import { useToast } from '../toast'

export default function LoginPage({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState(demoUser.email)
  const [password, setPassword] = useState(demoUser.password)
  const [invalid, setInvalid] = useState(false)
  const passwordField = useRef<HTMLInputElement>(null)
  const errorToast = useRef<number | null>(null)
  const toast = useToast()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (errorToast.current !== null) toast.dismiss(errorToast.current)
    if (signIn(email, password)) {
      toast.show({ type: 'success', title: 'Вхід виконано' })
      onEnter()
      return
    }
    errorToast.current = toast.show({ type: 'error', title: 'Не вдалося увійти', text: 'Перевірте email і пароль' })
    setInvalid(true)
    passwordField.current?.focus()
  }

  return (
    <main className="auth">
      <div className="auth__wrap">
        <Brand />
        <section className="auth__card">
          <h1>Вхід</h1>
          <p>Демо-дані вже заповнено.</p>
          <form className="auth__form" onSubmit={submit}>
            <label className="field">Email
              <input type="email" value={email} required aria-invalid={invalid} autoComplete="username"
                onChange={(event) => { setEmail(event.target.value); setInvalid(false) }} />
            </label>
            <label className="field">Пароль
              <input type="password" ref={passwordField} value={password} required aria-invalid={invalid} autoComplete="current-password"
                onChange={(event) => { setPassword(event.target.value); setInvalid(false) }} />
            </label>
            <button type="submit" className="button button--primary">Увійти</button>
          </form>
        </section>
      </div>
    </main>
  )
}
