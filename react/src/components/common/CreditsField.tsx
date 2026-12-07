import TextField from '@mui/material/TextField'
import { useTranslation } from 'react-i18next'

const maxCredits = 99_999_999.99

export const parseCredits = (draft: string | number | null | undefined) => {
  if (draft === '' || draft == null) {
    return null
  }
  const value = Number(draft)
  if (
    value < 0 ||
    value > maxCredits ||
    Math.round(value * 100) / 100 !== value
  ) {
    return undefined
  }
  return value
}

type Props = {
  label: string
  value: string | number | null | undefined
  disabled?: boolean
  readOnly?: boolean
  onChange: (draft: string | number) => void
  onBlur: () => void
}

const CreditsField = ({
  label,
  value,
  disabled,
  readOnly,
  onChange,
  onBlur
}: Props) => {
  const { t } = useTranslation('common')
  const invalid = !disabled && !readOnly && parseCredits(value) === undefined

  return (
    <TextField
      label={label}
      type="number"
      size="small"
      value={Number.isNaN(value) ? '' : (value ?? '')}
      disabled={disabled}
      error={invalid}
      helperText={invalid ? t('credits.invalid') : undefined}
      inputProps={{ min: 0, max: maxCredits, step: 0.01, inputMode: 'decimal' }}
      InputProps={{ readOnly }}
      onChange={({ target }) =>
        onChange(target.validity.badInput ? Number.NaN : target.value)
      }
      onBlur={onBlur}
    />
  )
}

export default CreditsField
