import type {
  WorkflowOverviewMetadataIn,
  WorkflowOverviewMetadataOut
} from '@cf/api/gen/types.gen'
import { WorkflowType } from '@cf/api/gen/types.gen'
import DurationHoursMinutesFields from '@cfComponents/DurationHoursMinutesFields'
import WholeHoursField from '@cfComponents/WholeHoursField'
import Alert from '@mui/material/Alert'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { ChangeEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import * as SC from './styles'

type MetadataKey = keyof WorkflowOverviewMetadataIn

type Props = {
  workflowType: WorkflowType
  metadata: WorkflowOverviewMetadataOut
  canEdit: boolean
  isSaving: boolean
  onSave: (updates: WorkflowOverviewMetadataIn) => Promise<void>
}

const numericValue = (value: string): number | null =>
  value.trim() === '' ? null : Number(value)

const fieldValue = (value: number | null | undefined): string | number =>
  value ?? ''

const MetadataFields = ({
  workflowType,
  metadata,
  canEdit,
  isSaving,
  onSave
}: Props) => {
  const { t } = useTranslation('workflow')
  const [values, setValues] = useState(metadata)

  useEffect(() => setValues(metadata), [metadata])

  const setValue = <K extends keyof WorkflowOverviewMetadataOut>(
    key: K,
    value: WorkflowOverviewMetadataOut[K]
  ) => setValues((current) => ({ ...current, [key]: value }))

  const saveField = (key: MetadataKey) => {
    const value = values[key]
    void onSave({ [key]: value ?? null })
  }

  const toggle =
    (key: MetadataKey) =>
    (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setValue(key, checked)
      void onSave({ [key]: checked })
    }

  const numericField = ({
    label,
    key,
    disabled = false,
    integer = false,
    fullWidth = false
  }: {
    label: string
    key: MetadataKey
    disabled: boolean
    integer: boolean
    fullWidth?: boolean
  }) => (
    <TextField
      label={label}
      type="number"
      size="small"
      fullWidth={fullWidth}
      value={fieldValue(values[key] as number | null | undefined)}
      disabled={!canEdit || disabled || isSaving}
      inputProps={{ min: 0, step: integer ? 1 : 'any' }}
      onChange={(event) => setValue(key, numericValue(event.target.value))}
      onBlur={() => saveField(key)}
    />
  )

  const wholeHoursField = (
    label: string,
    key: MetadataKey,
    disabled = false,
    fullWidth = false
  ) => (
    <WholeHoursField
      label={label}
      value={values[key] as number | null | undefined}
      disabled={!canEdit || disabled || isSaving}
      fullWidth={fullWidth}
      onValueChange={(value) => setValue(key, value)}
      onValueCommit={(value) => void onSave({ [key]: value })}
    />
  )

  const isCourse = workflowType === WorkflowType.COURSE
  const isProgram = workflowType === WorkflowType.PROGRAM
  const isCourseOrProgram = isCourse || isProgram
  const timeAutomatic = Boolean(values.calculateTimeAutomatically)
  const ponderationAutomatic = Boolean(values.calculatePonderationAutomatically)
  const creditsAutomatic = Boolean(values.calculateCreditsAutomatically)
  const classificationAutomatic = Boolean(
    values.calculateClassificationAutomatically
  )
  const ponderationTotal =
    (values.theoryTimeMinutes ?? 0) +
    (values.practicalTimeMinutes ?? 0) +
    (values.individualTimeMinutes ?? 0)
  const classificationTotal =
    (values.generalTimeMinutes ?? 0) + (values.specificTimeMinutes ?? 0)
  const hasPonderationMismatch =
    isCourseOrProgram &&
    ponderationTotal > 0 &&
    ponderationTotal !== (values.timeMinutes ?? 0)
  const hasClassificationMismatch =
    isProgram &&
    classificationTotal > 0 &&
    classificationTotal !== (values.timeMinutes ?? 0)

  return (
    <Grid
      container
      direction="row"
      wrap="wrap"
      columnSpacing={2}
      rowSpacing={3}
      data-test-id="workflow-metadata-section"
    >
      <Grid item xs={6}>
        <SC.InfoBlock data-test-id="workflow-time-section">
          <SC.InfoBlockTitle>{t('metadata.time')}</SC.InfoBlockTitle>
          <SC.InfoBlockContent>
            <Stack direction="row" spacing={2}>
              <DurationHoursMinutesFields
                groupLabel={t('metadata.time')}
                value={values.timeMinutes}
                disabled={!canEdit || timeAutomatic || isSaving}
                width={182}
                testId="workflow-overview-time"
                onValueChange={(value) => setValue('timeMinutes', value)}
                onValueCommit={(value) => void onSave({ timeMinutes: value })}
              />
              <FormControlLabel
                label={t('metadata.calculateTime')}
                control={
                  <Switch
                    checked={timeAutomatic}
                    disabled={!canEdit || isSaving}
                    onChange={toggle('calculateTimeAutomatically')}
                  />
                }
              />
            </Stack>
          </SC.InfoBlockContent>
        </SC.InfoBlock>
      </Grid>

      {isCourseOrProgram && (
        <Grid item xs={6}>
          <SC.InfoBlock data-test-id="workflow-credits-section">
            <SC.InfoBlockTitle>{t('metadata.credits')}</SC.InfoBlockTitle>
            <SC.InfoBlockContent>
              <Stack direction="row" spacing={2}>
                {numericField({
                  label: t('metadata.credits'),
                  key: 'credits',
                  disabled: creditsAutomatic,
                  integer: false
                })}
                {isProgram && (
                  <FormControlLabel
                    label={t('metadata.calculateCredits')}
                    control={
                      <Switch
                        checked={creditsAutomatic}
                        disabled={!canEdit || isSaving}
                        onChange={toggle('calculateCreditsAutomatically')}
                      />
                    }
                  />
                )}
              </Stack>
            </SC.InfoBlockContent>
          </SC.InfoBlock>
        </Grid>
      )}

      {isCourseOrProgram && (
        <Grid item xs={6}>
          <SC.InfoBlock data-test-id="workflow-ponderation-section">
            <SC.InfoBlockTitle>{t('metadata.ponderation')}</SC.InfoBlockTitle>
            <SC.InfoBlockContent>
              {isProgram && (
                <FormControlLabel
                  label={t('metadata.calculatePonderation')}
                  control={
                    <Switch
                      checked={ponderationAutomatic}
                      disabled={!canEdit || isSaving}
                      onChange={toggle('calculatePonderationAutomatically')}
                    />
                  }
                />
              )}
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  {wholeHoursField(
                    t('metadata.theory'),
                    'theoryTimeMinutes',
                    ponderationAutomatic,
                    true
                  )}
                </Grid>
                <Grid item xs={12} md={4}>
                  {wholeHoursField(
                    t('metadata.practical'),
                    'practicalTimeMinutes',
                    ponderationAutomatic,
                    true
                  )}
                </Grid>
                <Grid item xs={12} md={4}>
                  {wholeHoursField(
                    t('metadata.individual'),
                    'individualTimeMinutes',
                    ponderationAutomatic,
                    true
                  )}
                </Grid>
              </Grid>
              {hasPonderationMismatch && (
                <Alert
                  severity="warning"
                  data-test-id="workflow-ponderation-warning"
                >
                  {t('metadata.ponderationMismatch', {
                    workflowType
                  })}
                </Alert>
              )}
            </SC.InfoBlockContent>
          </SC.InfoBlock>
        </Grid>
      )}

      {isProgram && (
        <Grid item xs={6}>
          <SC.InfoBlock data-test-id="workflow-classification-section">
            <SC.InfoBlockTitle>
              {t('metadata.classification')}
            </SC.InfoBlockTitle>
            <SC.InfoBlockContent>
              <FormControlLabel
                label={t('metadata.calculateClassification')}
                control={
                  <Switch
                    checked={classificationAutomatic}
                    disabled={!canEdit || isSaving}
                    onChange={toggle('calculateClassificationAutomatically')}
                  />
                }
              />
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  {wholeHoursField(
                    t('metadata.generalTime'),
                    'generalTimeMinutes',
                    classificationAutomatic,
                    true
                  )}
                </Grid>
                <Grid item xs={12} md={6}>
                  {wholeHoursField(
                    t('metadata.specificTime'),
                    'specificTimeMinutes',
                    classificationAutomatic,
                    true
                  )}
                </Grid>
              </Grid>
              {hasClassificationMismatch && (
                <Alert
                  severity="warning"
                  data-test-id="workflow-classification-warning"
                >
                  {t('metadata.classificationMismatch')}
                </Alert>
              )}
            </SC.InfoBlockContent>
          </SC.InfoBlock>
        </Grid>
      )}

      {isCourse && (
        <Grid item xs={6}>
          <SC.InfoBlock>
            <SC.InfoBlockTitle>{t('metadata.code')}</SC.InfoBlockTitle>
            <SC.InfoBlockContent>
              <TextField
                label={t('metadata.code')}
                size="small"
                value={values.code ?? ''}
                disabled={!canEdit || isSaving}
                onChange={(event) => setValue('code', event.target.value)}
                onBlur={() => saveField('code')}
              />
            </SC.InfoBlockContent>
          </SC.InfoBlock>
        </Grid>
      )}
    </Grid>
  )
}

export default MetadataFields
