import './App.css';
import PostsBoard from './PostsBoard';
import { Box, Typography, Container, ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Pagination } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6366f1', // Indigo primary
    },
    secondary: {
      main: '#ec4899', // Pink secondary
    },
    background: {
      default: 'transparent',
      paper: 'rgba(30, 41, 59, 0.7)', // Glassy dark paper
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: {
      fontWeight: 700,
      background: '-webkit-linear-gradient(45deg, #ec4899 30%, #6366f1 90%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '12px',
          }
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(13, 17, 23, 0.8)',
          backdropFilter: 'blur(15px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }
      }
    }
  }
});

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />

      {/* Header */}
      <AppBar position="fixed" elevation={0}>
        <Toolbar sx={{ justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesomeIcon sx={{ color: '#ec4899', fontSize: 32 }} />
            <Typography variant="h5" component="div" sx={{ fontWeight: 800, background: '-webkit-linear-gradient(45deg, #fff 10%, #ec4899 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: 1 }}>
              PRIYAM INNOVATION
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ width: '100%', px: { xs: 2, sm: 4, md: 8 } }}>
        <Box sx={{ pt: { xs: 14, md: 15 }, pb: { xs: 8, md: 8 }, minHeight: 'calc(100vh - 120px)', width: '100%' }}>
          <Typography
            variant="h3"
            component="h1"
            align="center"
            gutterBottom
            sx={{ mb: 2, fontSize: { xs: '1.8rem', sm: '2.3rem', md: '2.8rem' }, fontWeight: 700 }}
          >
            Real-Time Posts Web App
          </Typography>
          <Typography
            variant="subtitle1"
            align="center"
            gutterBottom
            sx={{ color: 'rgba(255,255,255,0.6)', mb: { xs: 10, md: 12 }, fontWeight: 300, letterSpacing: 1, fontSize: { xs: '0.85rem', sm: '1rem' } }}
          >
            Full Stack Application with Live WebSocket Search
          </Typography>

          <PostsBoard />
        </Box>
      </Box>

      {/* Footer */}
      <Box sx={{ width: '100%', py: 4, textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)' }}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          &copy; {new Date().getFullYear()} Priyam Innovation. All rights reserved.
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block', mt: 1, letterSpacing: 1 }}>
          API Endpoint: {import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}
        </Typography>
      </Box>
    </ThemeProvider>
  );
}

export default App;
