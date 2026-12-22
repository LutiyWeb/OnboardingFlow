import Icon from './Icon'

export default function Brand() {
  return (
    <div className="brand">
      <span className="brand__logo"><Icon name="brand" size={23} /></span>
      <span>OnboardFlow</span>
    </div>
  )
}
