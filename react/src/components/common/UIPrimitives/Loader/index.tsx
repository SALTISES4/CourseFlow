import { SxProps } from '@mui/material'
import Box from '@mui/material/Box'

const Loader = ({ sx }: { sx?: SxProps }) => {
  return <Box sx={sx} className="load-screen" />
}

export default Loader
