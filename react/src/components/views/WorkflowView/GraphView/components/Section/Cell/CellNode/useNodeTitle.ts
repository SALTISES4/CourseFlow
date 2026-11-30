import { nodeTitleFallback } from '@cf/components/pages/Workflow/Sidebar/components/EditTab/components/EditNode/linkedWorkflowUi'
import { NodeEntity } from '@cf/features/graph/state/model/types'
import { displaySystemTitle } from '@cf/i18n/systemTitles'
import { useTranslation } from 'react-i18next'

export const NodeTitle = ({ node }: { node: NodeEntity }) => useNodeTitle(node)

export const useNodeTitle = (node: NodeEntity): string => {
  const { t } = useTranslation('workflow')

  const linkedTitle = node.linkedWorkflowUuid && node.linkedWorkflow?.title
  const fallbackTitle = nodeTitleFallback(t('linked.untitledNode'))

  if (linkedTitle) {
    return linkedTitle || node.title || fallbackTitle
  }

  return displaySystemTitle(t, node, fallbackTitle)
}

export default useNodeTitle
