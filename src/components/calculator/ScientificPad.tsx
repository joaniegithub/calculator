import { useCalculatorStore } from '../../store/calculator.store'
import { CalcButton } from './CalcButton'

export function ScientificPad() {
  const inputFunc = useCalculatorStore((s) => s.inputFunc)
  const inputConst = useCalculatorStore((s) => s.inputConst)
  const inputOperator = useCalculatorStore((s) => s.inputOperator)
  const inputPostfix = useCalculatorStore((s) => s.inputPostfix)
  const angleUnit = useCalculatorStore((s) => s.angleUnit)
  const toggleAngleUnit = useCalculatorStore((s) => s.toggleAngleUnit)
  const isInverse = useCalculatorStore((s) => s.isInverse)
  const toggleInverse = useCalculatorStore((s) => s.toggleInverse)

  return (
    <div className="p-0 pt-1">
      <div className="grid grid-cols-4 gap-2">
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('sqrt')}>
          √
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputConst('pi')}>
          π
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputOperator('^')}>
          ^
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputPostfix('fact')}>
          !
        </CalcButton>

        <CalcButton
          variant="function"
          shape="pill"
          onClick={toggleAngleUnit}
          className={angleUnit === 'deg' ? 'text-orange-300' : undefined}
        >
          {angleUnit === 'deg' ? 'Deg' : 'Rad'}
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('sin')}>
          {isInverse ? 'sin⁻¹' : 'sin'}
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('cos')}>
          {isInverse ? 'cos⁻¹' : 'cos'}
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('tan')}>
          {isInverse ? 'tan⁻¹' : 'tan'}
        </CalcButton>

        <CalcButton
          variant="function"
          shape="pill"
          onClick={toggleInverse}
          className={isInverse ? 'text-orange-300' : undefined}
        >
          Inv
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputConst('e')}>
          e
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('ln')}>
          ln
        </CalcButton>
        <CalcButton variant="function" shape="pill" onClick={() => inputFunc('log')}>
          log
        </CalcButton>
      </div>
    </div>
  )
}
