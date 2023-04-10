import { Box, Stack, Typography, styled } from '@mui/material';
import icon from '../../../assets/icon.svg';

const Background = styled(Box)(({ theme }) => ({
  background: `linear-gradient(
          200.96deg, 
          ${theme.palette.primary.light} 0%, 
          ${theme.palette.primary.dark} 30%, 
          ${theme.palette.secondary.main} 90%
        )`,
}));

function Home() {
  return (
    <Background
      width="100%"
      height="100%"
      display="flex"
      justifyContent="center"
      alignItems="center"
    >
      <Stack spacing={4} alignItems="center">
        <img width={200} alt="icon" src={icon} />
        <Typography variant="h2" textAlign="center" color="white">
          electron-react-boilerplate
        </Typography>
      </Stack>
    </Background>
  );
}

export default Home;
