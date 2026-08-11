import { useCalculatorStore } from '../../store/calculator.store'
import { CalcButton } from './CalcButton'

interface BasicPadProps {
  shape: 'circle' | 'pill'
}

export function BasicPad({ shape }: BasicPadProps) {
  const inputDigit = useCalculatorStore((s) => s.inputDigit)
  const inputDecimal = useCalculatorStore((s) => s.inputDecimal)
  const inputOperator = useCalculatorStore((s) => s.inputOperator)
  const inputPercent = useCalculatorStore((s) => s.inputPercent)
  const inputParen = useCalculatorStore((s) => s.inputParen)
  const backspace = useCalculatorStore((s) => s.backspace)
  const clear = useCalculatorStore((s) => s.clear)
  const evaluate = useCalculatorStore((s) => s.evaluate)

  return (
    <div className="grid grid-cols-4 gap-2">
      <CalcButton variant="equals" shape={shape} onClick={clear}>
        AC
      </CalcButton>
      <CalcButton variant="function" shape={shape} onClick={inputParen}>
        ( )
      </CalcButton>
      <CalcButton variant="operator" shape={shape} onClick={inputPercent}>
        %
      </CalcButton>
      <CalcButton variant="operator" shape={shape} onClick={() => inputOperator('/')}>
        ÷
      </CalcButton>

      <CalcButton shape={shape} onClick={() => inputDigit('7')}>
        7
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('8')}>
        8
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('9')}>
        9
      </CalcButton>
      <CalcButton variant="operator" shape={shape} onClick={() => inputOperator('*')}>
        ×
      </CalcButton>

      <CalcButton shape={shape} onClick={() => inputDigit('4')}>
        4
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('5')}>
        5
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('6')}>
        6
      </CalcButton>
      <CalcButton variant="operator" shape={shape} onClick={() => inputOperator('-')}>
        −
      </CalcButton>

      <CalcButton shape={shape} onClick={() => inputDigit('1')}>
        1
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('2')}>
        2
      </CalcButton>
      <CalcButton shape={shape} onClick={() => inputDigit('3')}>
        3
      </CalcButton>
      <CalcButton variant="operator" shape={shape} onClick={() => inputOperator('+')}>
        +
      </CalcButton>

      <CalcButton shape={shape} onClick={() => inputDigit('0')}>
        0
      </CalcButton>
      <CalcButton shape={shape} onClick={inputDecimal}>
        .
      </CalcButton>
      <CalcButton variant="accent" shape={shape} onClick={backspace} aria-label="Backspace">
        ⌫
      </CalcButton>
      <CalcButton variant="equals" shape={shape} onClick={evaluate}>
        =
      </CalcButton>
    </div>
  )
}
