import AppBar from '@mui/material/AppBar';
import { Box, Button, Container, Menu, Toolbar } from '@mui/material';

function Header() {
  return (
    <AppBar position="static">
      <Container>
        <Toolbar>
          <Box>
            <Menu open>
              <Button>reset</Button>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Header;
